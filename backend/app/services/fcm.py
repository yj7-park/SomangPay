"""회원 앱(Google Play) FCM 푸시 발송 - 2026-12-18 추가.

WebView 기반 Play 회원 앱은 Web Push(VAPID)를 받지 못해서, 같은 알림을 FCM(HTTP v1 API)으로도 보낸다.
기존 VAPID 경로(push.py _dispatch)는 그대로 두고, 이 모듈은 그 뒤에 덧붙여 호출된다.

운영 안전장치 - 아래 중 하나라도 해당하면 FCM은 조용히 꺼진 상태로 동작한다(서버 시작·기존 푸시에 영향 없음):
  - 환경변수 FCM_SERVICE_ACCOUNT_FILE이 비었거나, 그 경로에 파일이 없을 때
  - google-auth 패키지가 설치돼 있지 않을 때(이미지 재빌드 전)
  - 키 파일을 읽지 못하거나 토큰 발급에 실패할 때
발송 실패는 로그만 남기고 삼킨다. 토큰이 무효(UNREGISTERED 등)면 그 자리에서 행을 지운다.
"""
import os
import threading

import requests
from sqlalchemy.orm import Session

from app import models

FCM_SERVICE_ACCOUNT_FILE = os.getenv("FCM_SERVICE_ACCOUNT_FILE", "").strip()
_SCOPE = "https://www.googleapis.com/auth/firebase.messaging"
_TIMEOUT_SECONDS = 5

_lock = threading.Lock()
_state = {"loaded": False, "credentials": None, "project_id": None}


def _load():
    """키 파일을 처음 필요할 때 한 번만 읽는다. 실패하면 이 프로세스에서는 FCM을 끈 채로 둔다."""
    with _lock:
        if _state["loaded"]:
            return _state["credentials"], _state["project_id"]
        _state["loaded"] = True
        if not FCM_SERVICE_ACCOUNT_FILE or not os.path.isfile(FCM_SERVICE_ACCOUNT_FILE):
            return None, None
        try:
            from google.oauth2 import service_account  # google-auth
            creds = service_account.Credentials.from_service_account_file(
                FCM_SERVICE_ACCOUNT_FILE, scopes=[_SCOPE]
            )
            _state["credentials"] = creds
            _state["project_id"] = creds.project_id
            print(f"FCM enabled (project={creds.project_id})")
        except Exception as e:
            print(f"FCM disabled - service account load failed: {e}")
            _state["credentials"] = None
            _state["project_id"] = None
        return _state["credentials"], _state["project_id"]


def is_enabled() -> bool:
    creds, project_id = _load()
    return creds is not None and bool(project_id)


def _access_token(creds):
    from google.auth.transport.requests import Request
    with _lock:
        if not creds.valid:
            creds.refresh(Request())
        return creds.token


def send_to_user(db: Session, user_id: int, title: str, body: str, url: str = "/user") -> None:
    """회원의 FCM 토큰(Play 앱 설치 기기)마다 알림을 보낸다. 토큰이 없거나 FCM이 꺼져 있으면 아무것도 안 한다."""
    tokens = db.query(models.FcmToken).filter(models.FcmToken.user_id == user_id).all()
    if not tokens:
        return
    creds, project_id = _load()
    if creds is None or not project_id:
        return
    try:
        access_token = _access_token(creds)
    except Exception as e:
        print(f"FCM token refresh failed: {e}")
        return

    endpoint = f"https://fcm.googleapis.com/v1/projects/{project_id}/messages:send"
    headers = {"Authorization": f"Bearer {access_token}", "Content-Type": "application/json; charset=UTF-8"}
    stale = []
    for row in tokens:
        message = {
            "message": {
                "token": row.token,
                "notification": {"title": title, "body": body},
                "data": {"url": url or "/user"},
                "android": {"priority": "high", "notification": {"channel_id": "somangpay_user_push"}},
            }
        }
        try:
            resp = requests.post(endpoint, json=message, headers=headers, timeout=_TIMEOUT_SECONDS)
            if resp.status_code == 200:
                continue
            text = resp.text or ""
            # 앱 삭제·토큰 만료 등으로 더는 못 받는 토큰 - 정리한다.
            if resp.status_code == 404 or "UNREGISTERED" in text or (
                resp.status_code == 400 and "registration token" in text.lower()
            ):
                stale.append(row)
            else:
                print(f"FCM send failed (token id={row.id}): {resp.status_code} {text[:200]}")
        except Exception as e:
            print(f"FCM send failed (token id={row.id}): {e}")

    if stale:
        try:
            for row in stale:
                db.delete(row)
            db.commit()
        except Exception as e:
            db.rollback()
            print(f"FCM stale token cleanup failed: {e}")
