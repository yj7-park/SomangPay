import asyncio
import datetime
import base64
import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import time
import uuid
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, Body, Header, Request, WebSocket, WebSocketDisconnect, Query, Response, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

from anyio import to_thread
from fastapi.concurrency import run_in_threadpool

from app import models, schemas, security
from app.cache import stats_cache
from app.database import engine, get_db, init_db, SessionLocal
from app.phone_utils import normalize_phone
from app.services.deposit_matcher import match_new_deposit, park_inactive_deposits
from app.services.history import get_history_page, get_kiosk_payment_history_page
from app.services.push import send_push_to_user, send_push_to_admins
from app.services import sms_outbox, account_activation, deposit_reminder
from app.services import member_age, admin_auth, card_lookup, sms_sender_watch, kiosk_watch, family, dynamic_qr, screensaver
from app.ws_manager import manager, notify_admins, notify_admins_alert, notify_user, notify_kiosk, notify_kiosk_command, notify_all_kiosks, start_ws_bus

app = FastAPI(
    title="SomangPay API Server",
    description="소망페이 (SomangPay) NFC 충전 및 무인 결제 백엔드 API",
    version="1.0.0"
)

# CORS 허용
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CHURCH_BANK_NAME = os.getenv("CHURCH_BANK_NAME", "NH농협")
CHURCH_ACCOUNT_NUMBER = os.getenv("CHURCH_ACCOUNT_NUMBER", "302-1234-5678-01")
CHURCH_ACCOUNT_HOLDER = os.getenv("CHURCH_ACCOUNT_HOLDER", "소망교회")

VAPID_PUBLIC_KEY = os.getenv("VAPID_PUBLIC_KEY")

KST = datetime.timezone(datetime.timedelta(hours=9))


def _kst_period_starts_utc():
    """오늘/이번주/이번달의 KST 자정 경계를 구해 naive UTC로 변환한다 (DB에는
    datetime.utcnow() naive UTC로 저장돼 있어 KST 변환 없이 끊으면 최대 9시간 어긋난다)."""
    now_kst = datetime.datetime.now(KST)
    today_start_kst = now_kst.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start_kst = today_start_kst - datetime.timedelta(days=now_kst.weekday())
    month_start_kst = today_start_kst.replace(day=1)

    def to_naive_utc(dt_kst):
        return dt_kst.astimezone(datetime.timezone.utc).replace(tzinfo=None)

    return {
        "today": to_naive_utc(today_start_kst),
        "this_week": to_naive_utc(week_start_kst),
        "this_month": to_naive_utc(month_start_kst),
    }


def require_admin_auth(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> "models.User":
    """관리자 전용 라우트에 붙이는 의존성. 관리자 로그인(PIN /api/admin/verify-pin, 계정
    /api/admin/login, 키오스크 QR·NFC)에서 발급한 토큰을 'Authorization: Bearer <token>'으로 검증한다.
    인증 방식이 바뀌었거나 관리자 권한을 회수한 계정이면 만료 전이라도 거절한다(services/admin_auth.py)."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="관리자 인증이 필요합니다.")

    admin = admin_auth.resolve_token(db, authorization[len("Bearer "):])
    if not admin:
        raise HTTPException(status_code=401, detail="관리자 세션이 만료되었거나 권한이 없습니다. 다시 로그인해 주세요.")
    return admin


def require_user_auth(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> "models.User":
    """회원 자기 서비스 라우트(잔액 조회, 충전 신청 등)에 붙이는 의존성. 로그인 시 발급한
    회원 토큰을 검증한다. 매 요청마다 status == ACTIVE를 재확인하므로, 관리자가 회원을
    정지시키면 만료 전이라도 즉시 무력화된다."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    token = authorization[len("Bearer "):]
    user_id = security.verify_user_token(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="세션이 만료되었거나 유효하지 않습니다. 다시 로그인해 주세요.")

    user = db.query(models.User).filter(
        models.User.id == user_id,
        models.User.status == "ACTIVE",
    ).first()
    if not user:
        raise HTTPException(status_code=401, detail="유효하지 않은 회원입니다.")
    return user


# FastAPI의 동기(sync def) 엔드포인트와 threadpool-오프로딩된 코드는 anyio의 기본
# 스레드풀(기본 40개 토큰)을 공유한다. 부하 테스트(동시 300명)에서 이 기본값이 지연시간의
# 주 원인 중 하나로 확인되어 늘림 - 1 OCPU 환경이라 DB I/O 대기 중 스레드가 대부분이라
# 늘려도 CPU 경합은 크지 않다.
@app.on_event("startup")
async def raise_threadpool_capacity():
    to_thread.current_default_thread_limiter().total_tokens = 200


# 워커 간 WS 신호 전달(ws_manager.start_ws_bus) - 워커마다 Postgres LISTEN 스레드 하나.
@app.on_event("startup")
async def start_ws_event_bus():
    start_ws_bus()


# 초기 시드 데이터 구축
@app.on_event("startup")
def startup_db_seed():
    init_db()
    db = next(get_db())
    # Admin 계정 생성
    admin = db.query(models.User).filter(models.User.username == "admin").first()
    if not admin:
        admin = models.User(
            username="admin",
            name="시스템 관리자",
            role="ADMIN",
            user_type="GENERAL",
            credit_balance=0
        )
        db.add(admin)

    # 기본 메뉴/상품 등록
    if db.query(models.Product).count() == 0:
        products = [
            models.Product(name="식권", price_general=2000, price_senior=1000),
            models.Product(name="라면", price_general=2000, price_senior=2000),
            models.Product(name="아이스크림", price_general=600, price_senior=600),
            models.Product(name="특별 간식 세트", price_general=3500, price_senior=2500),
        ]
        db.add_all(products)

    # 비활성 회원과 매칭되는 미처리 입금 정리(#inactive) - 다시 돌려도 안전, 대상이 없으면 무동작.
    # 워커 4개가 동시에 돌아도 같은 행을 같은 값으로 바꿀 뿐이라 결과는 같다.
    moved = park_inactive_deposits(db)
    if moved:
        print(f"bank_transactions: {moved}건을 비활성(INACTIVE)으로 분류")

    db.commit()

@app.get("/")
def read_root():
    return {"message": "SomangPay API Server is Running Successfully!"}

# ================= 회원 인증 & 자기 서비스 APIs =================

def _login_block_reason(user: Optional[models.User]) -> Optional[str]:
    """로그인을 아예 못 하는 경우의 안내 문구(없으면 None)."""
    if not user:
        return "등록되지 않은 번호예요. 교회 사무실에 문의해 주세요."
    if user.status == "INACTIVE":
        # 가입 전 비활성 회원은 문자 인증 + 비밀번호 설정으로 직접 가입하면 활성이 된다(2026-12-03).
        # 비밀번호를 정한 뒤 관리자가 비활성으로 바꾼 회원만 막는다.
        if account_activation.can_activate(user):
            return None
        return "이용이 중지된 계정이에요. 교회 사무실에 문의해 주세요."
    if user.status != "ACTIVE":
        return "이용이 정지된 계정이에요. 교회 사무실에 문의해 주세요."
    return None


@app.post("/api/users/login/check", response_model=schemas.LoginCheckResponse)
def user_login_check(req: schemas.LoginCheckRequest, db: Session = Depends(get_db)):
    """로그인 1단계(휴대폰 번호만) - 회원 앱이 다음 화면을 고른다(2026-10-25 사용자 요청 플로우).
    비밀번호를 정한 활성 회원 → 비밀번호 입력, 아직 가입 전(활성 또는 비활성) → 문자 인증,
    그 밖(없는 번호/가입 후 비활성/정지)은 400으로 안내 문구."""
    user = db.query(models.User).filter(models.User.phone == normalize_phone(req.phone)).first()
    reason = _login_block_reason(user)
    if reason:
        raise HTTPException(status_code=400, detail=reason)
    return schemas.LoginCheckResponse(next="verify" if account_activation.needs_activation(user) else "password")


@app.post("/api/users/login", response_model=schemas.UserLoginResponse)
def user_login(req: schemas.UserLoginRequest, db: Session = Depends(get_db)):
    """회원 로그인 API. ID는 전화번호(하이픈 유무 무관)."""
    phone = normalize_phone(req.phone)
    user = db.query(models.User).filter(models.User.phone == phone).first()

    reason = _login_block_reason(user)
    if reason:
        raise HTTPException(status_code=400, detail=reason)

    # 비밀번호를 아직 안 정한 회원(#activation)은 입력한 비밀번호와 상관없이 문자 인증 →
    # 비밀번호 설정을 먼저 거친다. 화면(user.js)은 이 code를 보고 인증번호 단계로 넘어간다.
    if account_activation.needs_activation(user):
        raise HTTPException(status_code=403, detail={
            "code": "activation_required",
            "message": "처음 로그인이라 휴대폰 문자 인증이 필요해요.",
        })
    if not req.password:
        raise HTTPException(status_code=400, detail="비밀번호를 입력해 주세요.")

    # 비밀번호 검증 (기본값 1234 또는 설정한 비밀번호). 레거시 평문 해시는 검증 성공 시
    # 그 자리에서 PBKDF2 해시로 자동 승급시켜 저장한다(migrate-on-login).
    stored_pass = user.password_hash or "1234"
    if not security.verify_password(req.password, stored_pass):
        raise HTTPException(status_code=400, detail="비밀번호가 맞지 않아요.")
    if security.needs_rehash(stored_pass):
        user.password_hash = security.hash_password(req.password)
        db.commit()

    if user.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="비활성화되거나 정지된 회원 계정입니다.")

    token = security.create_user_token(user.id)
    return schemas.UserLoginResponse(
        id=user.id, username=user.username, name=user.name, phone=user.phone,
        role=user.role, user_type=user.user_type, bank_name=user.bank_name,
        account_number=user.account_number, credit_balance=user.wallet_balance,
        status=user.status, password_set=user.password_set, created_at=user.created_at, token=token,
        family_head_id=user.family_head_id, family_head_name=user.family_head_name, wallet_balance=user.wallet_balance,
    )

@app.get("/api/users/me", response_model=schemas.UserResponse)
def get_my_info(user: models.User = Depends(require_user_auth)):
    """로그인한 본인 정보 + 잔액 조회. 가족 구성원이면 credit_balance도 대표자 잔액(함께 쓰는 잔액)으로 준다."""
    res = schemas.UserResponse.model_validate(user)
    res.credit_balance = user.wallet_balance
    return res

@app.get("/api/users/me/qr-card")
def get_my_qr_card(user: models.User = Depends(require_user_auth), db: Session = Depends(get_db)):
    """로그인한 본인이 등록한 QR 카드(있으면)의 카드 값 조회 - 크레딧 카드 화면에 QR로
    표시해주기 위함. NFC 카드는 대상이 아니므로 card_type == QR_CODE만 조회한다."""
    card = db.query(models.NFCCard).filter(
        models.NFCCard.user_id == user.id,
        models.NFCCard.card_type == "QR_CODE",
    ).first()
    return {"card_uid": card.card_uid if card else None}

@app.put("/api/users/me/password")
def change_my_password(
    req: schemas.UserPasswordChange,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """회원 본인이 로그인 후 비밀번호를 변경."""
    user.password_hash = security.hash_password(req.new_password)
    user.password_set = True
    dynamic_qr.revoke_all(db, user.id, commit=False)  # 결제 QR 키도 새로(앱이 QR 화면을 열 때 다시 받음)
    db.commit()
    return {"success": True, "message": "비밀번호가 변경되었습니다."}


# ================= 매번 바뀌는 결제 QR (services/dynamic_qr.py, 2026-12-07) =================

def _server_time_ms() -> int:
    return int(time.time() * 1000)


@app.post("/api/users/me/qr-key")
def issue_my_qr_key(db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """이 기기에서 쓸 결제 QR 비밀키. 앱은 이걸로 30초마다 코드를 계산한다(오프라인 가능)."""
    key = dynamic_qr.issue_key(db, user)
    return {"key_id": key.id, "secret": key.secret, "step_seconds": dynamic_qr.STEP_SECONDS,
            "last_step": key.last_step, "server_time": _server_time_ms()}


@app.get("/api/users/me/qr-key/{key_id}")
def check_my_qr_key(key_id: int, db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """QR 화면을 열 때(온라인이면) 키가 아직 살아 있는지 + 서버 시각(시계 보정) + 마지막 사용 칸."""
    key = db.get(models.UserQrKey, key_id)
    valid = bool(key and key.user_id == user.id and key.revoked_at is None)
    return {"valid": valid, "last_step": key.last_step if valid else 0, "server_time": _server_time_ms()}


@app.delete("/api/users/me/qr-key/{key_id}")
def revoke_my_qr_key(key_id: int, db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """로그아웃할 때 이 기기 키를 버린다."""
    dynamic_qr.revoke_key(db, user.id, key_id)
    return {"success": True}

# ================= 앱 계정 활성화 (#activation) =================
# 비밀번호를 아직 안 정한 회원의 첫 로그인: 문자 인증번호(1분) → 비밀번호 설정(재확인) → 활성.
# 로직은 services/account_activation.py, 인증 문자 발송은 문자 대기열(관리자 APK)을 탄다.

def _activation_user(db: Session, phone: str) -> models.User:
    user = db.query(models.User).filter(models.User.phone == normalize_phone(phone)).first()
    if not user:
        raise HTTPException(status_code=400, detail="존재하지 않는 전화번호입니다.")
    return user


def _activation_call(fn, *args):
    try:
        return fn(*args)
    except account_activation.ActivationError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@app.post("/api/users/activation/request", response_model=schemas.ActivationRequestResponse)
async def request_activation_code(req: schemas.ActivationRequest, db: Session = Depends(get_db)):
    user = _activation_user(db, req.phone)
    row = _activation_call(account_activation.request_code, db, user, req.reset)
    await notify_admins(["sms"])  # 발송 기기(APK)가 다음 폴링을 기다리지 않고 바로 가져가게
    return schemas.ActivationRequestResponse(request_id=row.id, phone_masked=account_activation.mask_phone(user.phone))


@app.post("/api/users/activation/status", response_model=schemas.ActivationStatusResponse)
def activation_code_status(req: schemas.ActivationStatusRequest, db: Session = Depends(get_db)):
    user = _activation_user(db, req.phone)
    return _activation_call(account_activation.code_status, db, user, req.request_id)


@app.post("/api/users/activation/verify", response_model=schemas.ActivationVerifyResponse)
def verify_activation_code(req: schemas.ActivationVerifyRequest, db: Session = Depends(get_db)):
    user = _activation_user(db, req.phone)
    token = _activation_call(account_activation.verify_code, db, user, req.request_id, req.code)
    return schemas.ActivationVerifyResponse(activation_token=token)


@app.post("/api/users/activation/complete", response_model=schemas.UserLoginResponse)
async def complete_activation(req: schemas.ActivationCompleteRequest, db: Session = Depends(get_db)):
    user = await run_in_threadpool(_activation_call, account_activation.complete, db, req.activation_token, req.new_password)
    await notify_admins(["users"])  # 비활성 → 활성으로 바뀌었을 수 있어 회원 목록 갱신
    return schemas.UserLoginResponse(
        id=user.id, username=user.username, name=user.name, phone=user.phone,
        role=user.role, user_type=user.user_type, bank_name=user.bank_name,
        account_number=user.account_number, credit_balance=user.wallet_balance,
        status=user.status, password_set=user.password_set, created_at=user.created_at,
        family_head_id=user.family_head_id, family_head_name=user.family_head_name, wallet_balance=user.wallet_balance,
        token=security.create_user_token(user.id),
    )

# ================= 가족(services/family.py) =================
# 대표자 한 명의 잔액을 가족이 함께 쓴다. 회원 앱: 이름 + 생년월일로 초대 → 번호 있으면 인증번호(대상에게 문자,
# 대표자가 입력), 없으면 관리자 요청. 관리자는 인증 없이 직권으로 묶기/빼기/대표자 바꾸기/요청 승인·거절.

def _family_call(fn, *args):
    try:
        return fn(*args)
    except family.FamilyError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


async def _family_changed(*user_ids):
    await notify_admins(["users", "family"])
    for uid in {u for u in user_ids if u}:
        await notify_user(uid, ["me", "family"])
        stats_cache.bust(_user_stats_cache_key(uid))


@app.get("/api/family/me")
def get_my_family(db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    return family.summary(db, user)


@app.post("/api/family/invites")
async def create_family_invite(req: schemas.FamilyInviteRequest, db: Session = Depends(get_db),
                               user: models.User = Depends(require_user_auth)):
    inv, kind = _family_call(family.create_invite, db, user, req.name, req.birth_date)
    if kind == "admin":
        await notify_admins(["family"])
        msg = f"{user.name}님이 가족 {inv.name}님 등록을 요청했어요 ({inv.memo or '확인 필요'})"
        await run_in_threadpool(lambda: send_push_to_admins(db, "가족 등록 요청", msg, category="family", entity_id=inv.id))
        await notify_admins_alert("가족 등록 요청", msg, category="family", entity_id=inv.id)
        await notify_admins(["sms"])
    else:
        await notify_admins(["sms"])  # 인증번호 문자를 발송 기기가 바로 가져가게
    target = db.get(models.User, inv.target_user_id) if inv.target_user_id else None
    return {
        "invite_id": inv.id,
        "kind": kind,
        "target_name": target.name if target else inv.name,
        "phone_masked": family._mask(target.phone) if kind == "code" and target else None,
        "code_ttl_seconds": family.CODE_TTL_SECONDS,
    }


@app.post("/api/family/invites/{invite_id}/verify")
async def verify_family_invite(invite_id: int, req: schemas.FamilyVerifyRequest, db: Session = Depends(get_db),
                               user: models.User = Depends(require_user_auth)):
    member = _family_call(family.verify_invite, db, user, invite_id, req.code)
    await _family_changed(user.id, member.id)
    return family.summary(db, db.get(models.User, user.id))


@app.delete("/api/family/invites/{invite_id}")
def cancel_family_invite(invite_id: int, db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    _family_call(family.cancel_invite, db, user, invite_id)
    return family.summary(db, user)


@app.delete("/api/family/members/{member_id}")
async def remove_family_member(member_id: int, db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """대표자가 구성원을 뺀다(돈은 대표자에게 남는다)."""
    member = db.get(models.User, member_id)
    if not member:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없어요.")
    _family_call(family.unlink, db, member, user.id)
    await _family_changed(user.id, member_id)
    return family.summary(db, db.get(models.User, user.id))


@app.get("/api/admin/family/requests")
def admin_family_requests(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    return family.pending_admin_requests(db)


@app.post("/api/admin/family/requests/{invite_id}/approve")
async def admin_approve_family_request(invite_id: int, req: schemas.FamilyApproveRequest, db: Session = Depends(get_db),
                                       admin: models.User = Depends(require_admin_auth)):
    member = _family_call(family.admin_approve, db, invite_id, req.target_user_id, admin.id)
    await _family_changed(member.family_head_id, member.id)
    await run_in_threadpool(send_push_to_user, db, member.family_head_id, "가족 등록 완료", f"{member.name}님이 가족으로 등록됐어요.")
    return {"success": True, "message": f"{member.name}님을 가족으로 등록했어요."}


@app.post("/api/admin/family/requests/{invite_id}/reject")
async def admin_reject_family_request(invite_id: int, req: schemas.FamilyRejectRequest, db: Session = Depends(get_db),
                                      admin: models.User = Depends(require_admin_auth)):
    inv = db.get(models.FamilyInvite, invite_id)
    _family_call(family.admin_reject, db, invite_id, admin.id, req.memo)
    if inv:
        await _family_changed(inv.head_id)
    return {"success": True, "message": "요청을 거절했어요."}


@app.get("/api/admin/users/{user_id}/family")
def admin_user_family(user_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    user = db.get(models.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    return family.summary(db, user)


@app.post("/api/admin/family/link")
async def admin_family_link(req: schemas.FamilyLinkRequest, db: Session = Depends(get_db),
                            admin: models.User = Depends(require_admin_auth)):
    head = db.get(models.User, req.head_id)
    member = db.get(models.User, req.member_id)
    if not head or not member:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    member = _family_call(family.link, db, head, member, admin.id)
    await _family_changed(head.id, member.id)
    return {"success": True, "message": f"{member.name}님을 {head.name}님 가족으로 등록했어요."}


@app.delete("/api/admin/family/members/{member_id}")
async def admin_family_unlink(member_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    member = db.get(models.User, member_id)
    if not member:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    head_id = member.family_head_id
    _family_call(family.unlink, db, member)
    await _family_changed(head_id, member_id)
    return {"success": True, "message": f"{member.name}님을 가족에서 뺐어요."}


@app.post("/api/admin/family/members/{member_id}/make-head")
async def admin_family_make_head(member_id: int, db: Session = Depends(get_db), admin: models.User = Depends(require_admin_auth)):
    member = db.get(models.User, member_id)
    if not member:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    old_head = member.family_head_id
    member = _family_call(family.make_head, db, member, admin.id)
    await _family_changed(old_head, member.id, *[m.id for m in family.members_of(db, member.id)])
    return {"success": True, "message": f"{member.name}님이 가족 대표자가 됐어요."}


# ================= 미완료 충전 안내 문자 - "본인 입금 아님" 링크 (#deposit-reminder) =================
# 문자 속 링크(/user?deny=<토큰>)를 누르면 회원 앱이 이 API로 내용을 보여주고 확인을 받는다.
# 로그인 없이 동작한다 - 토큰이 서명돼 있고, 그 회원에게 매칭된 대기 입금일 때만 처리한다.

DEPOSIT_DENY_MEMO_PREFIX = "회원이 본인 입금 아님으로 알림"


def _deny_target(db: Session, token: str):
    txn, user_id = deposit_reminder.resolve_deny_token(db, token)
    if not txn:
        raise HTTPException(status_code=404, detail="링크가 올바르지 않아요.")
    return txn, user_id


def _deny_state(txn: models.BankTransaction, user_id: int) -> str:
    if txn.status == "PENDING" and txn.matched_user_id == user_id:
        return "pending"
    if txn.status == "ERROR" and (txn.resolution_memo or "").startswith(DEPOSIT_DENY_MEMO_PREFIX):
        return "denied"
    return "done"



@app.get("/api/deposits/deny/{token}", response_model=schemas.DepositDenyInfo)
def get_deposit_deny_info(token: str, db: Session = Depends(get_db)):
    txn, user_id = _deny_target(db, token)
    return schemas.DepositDenyInfo(amount=txn.amount, transaction_at=txn.transaction_at, state=_deny_state(txn, user_id))


@app.post("/api/deposits/deny/{token}", response_model=schemas.DepositDenyInfo)
async def deny_deposit(token: str, db: Session = Depends(get_db)):
    txn, user_id = _deny_target(db, token)
    state = _deny_state(txn, user_id)
    if state != "pending":
        return schemas.DepositDenyInfo(amount=txn.amount, transaction_at=txn.transaction_at, state=state)

    user = db.get(models.User, user_id)
    await _report_deposit_not_mine(db, txn, user_id, user.name if user else str(user_id))
    return schemas.DepositDenyInfo(amount=txn.amount, transaction_at=txn.transaction_at, state="denied")


async def _report_deposit_not_mine(db: Session, txn: models.BankTransaction, user_id: int, user_name: str):
    """회원이 "내가 보낸 입금이 아니에요"라고 알림(문자 링크·회원 앱 제외 버튼 공통). 매칭을 풀고 오류로 돌려
    관리자가 충전함 "신고"에서 진짜 주인을 찾아 처리하게 한다. 이름 없는 오류와는 member_report로 구분한다."""
    txn.status = "ERROR"
    txn.matched_user_id = None
    txn.member_report = "NOT_MINE"
    txn.reported_by_user_id = user_id
    txn.resolution_memo = f"{DEPOSIT_DENY_MEMO_PREFIX}({user_name})"
    db.commit()

    title = "본인 입금 아님 신고"
    body = f"{user_name}님이 입금자명 '{txn.depositor_name}' {txn.amount:,}원은 본인 입금이 아니라고 알렸습니다"
    await notify_admins(["deposit_queue", "stats", "deposits"])
    await notify_user(user_id, ["me", "deposits"])
    send_push_to_admins(db, title, body, category="deposit_error", entity_id=txn.id)
    await notify_admins_alert(title, body, category="deposit_error", entity_id=txn.id)


def _run_deposit_reminders() -> int:
    db = SessionLocal()
    try:
        # 같은 주기에 시니어 재판정도 한다 - 생일이 지나 만 70세가 된 회원을 SENIOR로(member_age.py).
        changed = member_age.recompute_all(db)
        if changed:
            print(f"senior recompute: {changed} members changed")
        return deposit_reminder.send_due_reminders(db)
    finally:
        db.close()


# 미완료 충전 안내 루프 - 워커마다 하나씩 돌지만 send_due_reminders가 건별 조건부 UPDATE로
# 한 워커만 보내게 한다. 기동 직후 마이그레이션과 겹치지 않게 조금 기다렸다 시작.
@app.on_event("startup")
async def start_deposit_reminder_loop():
    async def _loop():
        await asyncio.sleep(60)
        while True:
            try:
                sent = await run_in_threadpool(_run_deposit_reminders)
                if sent:
                    print(f"deposit reminder: queued {sent} sms")
                    await notify_admins(["sms"])
            except Exception as e:
                print(f"deposit reminder loop error: {e}")
            await asyncio.sleep(deposit_reminder.CHECK_INTERVAL_SECONDS)
    asyncio.create_task(_loop())

def _run_sms_sender_watch() -> list:
    db = SessionLocal()
    try:
        events = sms_sender_watch.check(db)
        for title, body in events:
            send_push_to_admins(db, title, body, category="sms_sender")
        return events
    finally:
        db.close()


def _run_kiosk_watch() -> list:
    db = SessionLocal()
    try:
        events = kiosk_watch.check(db, _kiosk_is_online_at)
        for title, body, kiosk_id in events:
            send_push_to_admins(db, title, body, category="kiosk", entity_id=kiosk_id)
        return events
    finally:
        db.close()


# 문자 발송 기기 + 키오스크 끊김/복구 알림 루프(services/sms_sender_watch.py, kiosk_watch.py) - 워커마다 돌지만 조건부 UPDATE로
# 한 워커만 알린다.
@app.on_event("startup")
async def start_sms_sender_watch_loop():
    async def _loop():
        await asyncio.sleep(90)
        while True:
            try:
                events = await run_in_threadpool(_run_sms_sender_watch)
                for title, body in events:
                    await notify_admins_alert(title, body, category="sms_sender")
                if events:
                    await notify_admins(["sms"])
            except Exception as e:
                print(f"sms sender watch error: {e}")
            try:
                kevents = await run_in_threadpool(_run_kiosk_watch)
                for title, body, kiosk_id in kevents:
                    await notify_admins_alert(title, body, category="kiosk", entity_id=kiosk_id)
            except Exception as e:
                print(f"kiosk watch error: {e}")
            await asyncio.sleep(sms_sender_watch.CHECK_INTERVAL_SECONDS)
    asyncio.create_task(_loop())

# ================= Web Push 구독 =================

@app.get("/api/push/vapid-public-key")
def get_vapid_public_key():
    """구독 생성 시 브라우저에 넘겨줄 VAPID 공개키 - 공개키라 인증 불필요."""
    return {"publicKey": VAPID_PUBLIC_KEY}

@app.post("/api/push/subscribe")
def subscribe_push(
    req: schemas.PushSubscriptionCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """기기의 Web Push 구독을 등록/갱신한다(endpoint 기준 upsert - 같은 기기에서 재구독해도
    행이 늘어나지 않고, 다른 계정으로 로그인해 재구독하면 소유자만 갱신된다)."""
    existing = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint
    ).first()
    if existing:
        existing.user_id = user.id
        existing.p256dh = req.keys.p256dh
        existing.auth = req.keys.auth
        existing.audience = "user"
    else:
        db.add(models.PushSubscription(
            user_id=user.id,
            endpoint=req.endpoint,
            p256dh=req.keys.p256dh,
            auth=req.keys.auth,
            audience="user",
        ))
    db.commit()
    return {"success": True}

@app.delete("/api/push/subscribe")
def unsubscribe_push(
    req: schemas.PushSubscriptionDelete,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """본인 기기의 Web Push 구독을 해지한다."""
    db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint,
        models.PushSubscription.user_id == user.id,
    ).delete()
    db.commit()
    return {"success": True}

@app.post("/api/push/resubscribe")
def resubscribe_push(req: schemas.PushResubscribe, db: Session = Depends(get_db)):
    """서비스워커가 pushsubscriptionchange 이벤트나 주기적(Periodic Background Sync) 자체
    갱신에서 호출하는 전용 API - 이 시점엔 앱이 꺼져있을 수 있어 로그인 세션(Bearer 토큰)이
    없다. 대신 옛 endpoint(추측 불가능한 긴 문자열)를 아는 것 자체를 본인 소유 증명으로
    삼아 인증 없이 endpoint/키만 갱신한다 - user/admin 구분 없이 동일하게 동작(회원/관리자
    행 모두 이 테이블 하나를 같이 쓰므로)."""
    old_sub = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.old_endpoint
    ).first()
    if not old_sub:
        raise HTTPException(status_code=404, detail="구독 정보를 찾을 수 없습니다.")

    # 이미 새 endpoint로 등록된 행이 있다면(재시도로 두 번 불렸거나 하는 경우) 중복 방지 -
    # 옛 행은 지우고 이미 있는 새 행의 키만 최신화한다.
    conflicting = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint,
        models.PushSubscription.id != old_sub.id,
    ).first()
    if conflicting:
        conflicting.p256dh = req.keys.p256dh
        conflicting.auth = req.keys.auth
        db.delete(old_sub)
    else:
        old_sub.endpoint = req.endpoint
        old_sub.p256dh = req.keys.p256dh
        old_sub.auth = req.keys.auth
    db.commit()
    return {"success": True}

@app.post("/api/push/fcm-token")
def register_fcm_token(
    req: schemas.FcmTokenRegister,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """Play 회원 앱(WebView라 Web Push 불가)이 로그인 상태에서 FCM 등록 토큰을 올린다(2026-12-18).
    토큰(기기)별 1행 - 이미 있으면 지금 로그인한 회원으로 옮긴다. 웹/PWA 회원은 이 API를 쓰지 않는다."""
    now = datetime.datetime.utcnow()
    platform = (req.platform or "android")[:20]
    existing = db.query(models.FcmToken).filter(models.FcmToken.token == req.token).first()
    if existing:
        existing.user_id = user.id
        existing.platform = platform
        existing.updated_at = now
    else:
        db.add(models.FcmToken(user_id=user.id, token=req.token, platform=platform, created_at=now, updated_at=now))
    try:
        db.commit()
    except IntegrityError:
        # 같은 토큰이 동시에 두 번 들어온 경우 - 이미 다른 요청이 넣었으니 회원만 맞춰 준다.
        db.rollback()
        row = db.query(models.FcmToken).filter(models.FcmToken.token == req.token).first()
        if row:
            row.user_id = user.id
            row.updated_at = now
            db.commit()
    return {"success": True}

@app.delete("/api/push/fcm-token")
def delete_fcm_token(req: schemas.FcmTokenDelete, db: Session = Depends(get_db)):
    """로그아웃한 Play 회원 앱이 자기 기기 토큰을 지운다. 세션이 이미 없어 인증 대신 토큰(추측 불가능한
    긴 문자열)을 아는 것을 소유 증명으로 삼는다(/api/push/resubscribe와 같은 방식). 없으면 그냥 성공."""
    db.query(models.FcmToken).filter(models.FcmToken.token == req.token).delete()
    db.commit()
    return {"success": True}

@app.post("/api/admin/push/subscribe")
def subscribe_admin_push(
    req: schemas.PushSubscriptionCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자 기기의 Web Push 구독을 등록/갱신한다(endpoint 기준 upsert). 요청에 담긴
    항목별 on/off 값도 함께 저장한다."""
    existing = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint
    ).first()
    if existing:
        existing.user_id = admin.id
        existing.p256dh = req.keys.p256dh
        existing.auth = req.keys.auth
        existing.audience = "admin"
        # None으로 온 항목은 건드리지 않는다 - 만료된 구독을 자동으로 조용히 갱신할 때(재구독)
        # 항목별 on/off까지 같이 보내지 않아도 기존 설정이 기본값(전체 on)으로 되돌아가지 않게.
        if req.notify_deposit_error is not None:
            existing.notify_deposit_error = req.notify_deposit_error
        if req.notify_deposit_credited is not None:
            existing.notify_deposit_credited = req.notify_deposit_credited
        if req.notify_payment is not None:
            existing.notify_payment = req.notify_payment
    else:
        db.add(models.PushSubscription(
            user_id=admin.id,
            endpoint=req.endpoint,
            p256dh=req.keys.p256dh,
            auth=req.keys.auth,
            notify_deposit_error=req.notify_deposit_error if req.notify_deposit_error is not None else True,
            notify_deposit_credited=req.notify_deposit_credited if req.notify_deposit_credited is not None else True,
            notify_payment=req.notify_payment if req.notify_payment is not None else True,
            audience="admin",
        ))
    db.commit()
    return {"success": True}

@app.delete("/api/admin/push/subscribe")
def unsubscribe_admin_push(
    req: schemas.PushSubscriptionDelete,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """본인(관리자) 기기의 Web Push 구독을 해지한다."""
    db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint,
        models.PushSubscription.user_id == admin.id,
    ).delete()
    db.commit()
    return {"success": True}

@app.get("/api/admin/push/subscribe/categories")
def get_admin_push_categories(
    endpoint: str,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """설정 화면이 열릴 때 체크박스를 서버에 저장된 실제 값으로 맞추기 위한 조회용
    (지금까지는 체크박스가 항상 HTML 기본값(전체 체크)으로만 그려져 새로고침하면 이전에
    꺼둔 항목이 켜진 것처럼 보이는 문제가 있었다)."""
    sub = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == endpoint,
        models.PushSubscription.user_id == admin.id,
    ).first()
    if not sub:
        raise HTTPException(status_code=404, detail="구독 정보를 찾을 수 없습니다.")
    return {
        "notify_deposit_error": sub.notify_deposit_error,
        "notify_deposit_credited": sub.notify_deposit_credited,
        "notify_payment": sub.notify_payment,
    }

@app.put("/api/admin/push/subscribe/categories")
def update_admin_push_categories(
    req: schemas.PushCategoriesUpdate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """이미 구독 중인 관리자 기기의 항목별 on/off만 갱신한다(재구독 불필요)."""
    sub = db.query(models.PushSubscription).filter(
        models.PushSubscription.endpoint == req.endpoint,
        models.PushSubscription.user_id == admin.id,
    ).first()
    if not sub:
        raise HTTPException(status_code=404, detail="구독 정보를 찾을 수 없습니다. 먼저 푸시 알림을 켜주세요.")
    sub.notify_deposit_error = req.notify_deposit_error
    sub.notify_deposit_credited = req.notify_deposit_credited
    sub.notify_payment = req.notify_payment
    db.commit()
    return {"success": True}

# ================= 관리자 - 회원 CRUD =================

@app.get("/api/users", response_model=List[schemas.UserResponse])
def get_users(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """전체 회원 목록(전화번호/계좌번호/잔액 등 PII 포함) - 관리자 전용."""
    return db.query(models.User).all()

@app.get("/api/admin/users/{user_id}", response_model=schemas.UserResponse)
def admin_get_user_detail(user_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.post("/api/admin/register-user", response_model=schemas.UserResponse)
async def admin_register_user(
    req: schemas.UserProxyCreate,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자 대리 회원 등록 API. 이름은 유일해야 하며, 동명이인이면 관리자가 구분되는
    이름(예: 홍길동B)을 직접 입력해야 한다. 전화번호가 로그인 ID가 된다."""
    if db.query(models.User).filter(models.User.name == req.name).first():
        raise HTTPException(status_code=400, detail="이미 사용 중인 이름입니다. 동명이인이라면 구분되는 이름(예: 홍길동B)을 입력해주세요.")

    phone = normalize_phone(req.phone)
    if not phone:
        raise HTTPException(status_code=400, detail="전화번호를 입력해주세요.")
    if db.query(models.User).filter(models.User.phone == phone).first():
        raise HTTPException(status_code=400, detail="이미 등록된 전화번호입니다.")

    new_user = models.User(
        username=phone,
        name=req.name,
        phone=phone,
        user_type=req.user_type,
        birth_date=req.birth_date,
        bank_name=req.bank_name,
        account_number=req.account_number,
        credit_balance=req.initial_credit,
        password_hash=security.hash_password("1234"),
    )
    member_age.apply(new_user)  # 생년월일이 있으면 만 70세 이상 시니어 / 아니면 일반으로 자동
    db.add(new_user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="이미 사용 중인 이름 또는 전화번호입니다.")
    db.refresh(new_user)

    # QR 코드는 더 이상 실물 스티커를 스캔해 등록하지 않고, 가입 시 서버가 임의 UUID를
    # 발급해 그 값을 그대로 QR 이미지로 그려 쓴다(user.js loadUserQrCard).
    db.add(models.NFCCard(
        card_uid=str(uuid.uuid4()),
        card_name=f"{new_user.name}의 교인증 QR 코드",
        card_type="QR_CODE",
        user_id=new_user.id,
    ))
    db.commit()

    if req.initial_credit > 0:
        db.add(models.DepositHistory(
            user_id=new_user.id,
            amount=req.initial_credit,
            deposit_type="ADMIN_MANUAL",
            memo="신규 등록 관리자 직권 초기 충전",
            admin_id=admin.id,
            balance_after=new_user.credit_balance,
        ))
        db.commit()

    await notify_admins(["users", "stats", "cards"])
    return new_user

@app.put("/api/admin/users/{user_id}", response_model=schemas.UserResponse)
async def admin_update_user(
    user_id: int,
    req: schemas.UserAdminUpdateInfo,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자가 회원 정보(이름/전화번호/구분/계좌/비밀번호 초기화)를 수정."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")

    if req.name is not None and req.name != user.name:
        if db.query(models.User).filter(models.User.name == req.name, models.User.id != user_id).first():
            raise HTTPException(status_code=400, detail="이미 사용 중인 이름입니다. 동명이인이라면 구분되는 이름(예: 홍길동B)을 입력해주세요.")
        user.name = req.name
    if req.phone is not None:
        # 빈칸이면 ""가 아니라 NULL로 둔다 - phone은 유일 인덱스라 번호 없는 회원 둘이 ""를
        # 저장하면 두 번째부터 수정이 막힌다(#inactive, 번호 없이 등록된 교적 명단 회원).
        phone = normalize_phone(req.phone) or None
        if phone and db.query(models.User).filter(models.User.phone == phone, models.User.id != user_id).first():
            raise HTTPException(status_code=400, detail="이미 등록된 전화번호입니다.")
        user.phone = phone
    if req.user_type is not None:
        user.user_type = req.user_type
    # birth_date는 다른 필드와 달리 "생략하면 안 바꿈"이 아니라 항상 그대로 반영한다 -
    # 선택 항목이라 비워서 지우는 것 자체가 유효한 수정이라, None을 "생략됨"으로 취급하면
    # 한 번 입력한 생년월일을 다시 지울 방법이 없어진다.
    user.birth_date = req.birth_date
    member_age.apply(user)  # 생년월일이 있으면 회원 유형 선택보다 만 나이 판정이 우선
    if req.bank_name is not None:
        user.bank_name = req.bank_name
    if req.account_number is not None:
        user.account_number = req.account_number
    if req.new_password:
        # 관리자가 정해서 알려준 비밀번호 - 회원이 그걸로 바로 로그인할 수 있게 활성으로 본다.
        user.password_hash = security.hash_password(req.new_password)
        user.password_set = True

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="이미 사용 중인 이름 또는 전화번호입니다.")
    db.refresh(user)
    await notify_admins(["users"])
    await notify_user(user.id, ["me"])
    return user

def _require_active_for_deposit(user: models.User) -> None:
    """비활성/정지 회원에게는 입금(충전)을 반영하지 않는다(#inactive)."""
    if user.status != "ACTIVE":
        state = "비활성" if user.status == "INACTIVE" else "정지"
        raise HTTPException(status_code=400, detail=f"{user.name}님은 {state} 회원이라 충전할 수 없습니다. 먼저 활성화해 주세요.")


@app.get("/api/admin/users/{user_id}/photo")
def admin_get_user_photo(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """회원 프로필 사진(관리자 회원 상세용). 관리자 토큰이 헤더로 필요해 <img src>로 직접은
    못 쓰고, admin.js가 fetch → blob URL로 띄운다."""
    photo = db.get(models.UserPhoto, user_id)
    if not photo:
        raise HTTPException(status_code=404, detail="사진이 없습니다.")
    return Response(content=photo.image, media_type=photo.content_type,
                    headers={"Cache-Control": "private, max-age=86400"})


@app.post("/api/admin/recharge-credit")
async def admin_recharge_credit(
    req: schemas.AdminRechargeRequest,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자 수동 직권 크레딧 충전 API (현금 직접 충전 등, 계좌이체 매칭과 무관). amount는
    스키마에서 0 초과만 허용(직권 충전으로 위장한 잔액 차감/무한 충전을 막기 위함)."""
    # credit_balance는 read-modify-write라 동시 요청 시 lost update가 날 수 있어 FOR UPDATE로 잠근다.
    user = db.query(models.User).filter(models.User.id == req.user_id).with_for_update().first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    _require_active_for_deposit(user)
    # 가족 구성원이면 대표자 잔액에 충전한다(services/family.py).
    wallet = family.lock_wallet(db, user) if user.family_head_id else user
    memo = req.memo or "관리자 직권 충전"
    if wallet.id != user.id:
        memo = f"[가족 {user.name}] {memo}"[:200]

    wallet.credit_balance += req.amount
    db.add(models.DepositHistory(
        user_id=wallet.id,
        amount=req.amount,
        deposit_type="ADMIN_MANUAL",
        memo=memo,
        admin_id=admin.id,
        balance_after=wallet.credit_balance,
    ))
    db.commit()
    db.refresh(wallet)
    stats_cache.bust(ADMIN_STATS_CACHE_KEY, _user_stats_cache_key(user.id), _user_stats_cache_key(wallet.id))

    await notify_admins(["users", "stats", "deposits"])
    await notify_user(user.id, ["me"])
    if wallet.id != user.id:
        await notify_user(wallet.id, ["me"])
    await run_in_threadpool(send_push_to_user, db, wallet.id, "충전 완료", f"{req.amount:,}원이 충전되었습니다 (잔액 {wallet.credit_balance:,}원)")
    return {
        "success": True,
        "message": f"{user.name}님에게 {req.amount:,}원이 충전되었습니다."
                   + (f" (가족 대표 {wallet.name}님 잔액)" if wallet.id != user.id else ""),
        "new_balance": wallet.credit_balance
    }

@app.post("/api/admin/deduct-credit")
async def admin_deduct_credit(
    req: schemas.AdminDeductRequest,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자 수동 직권 크레딧 차감 API (오충전 정정, 환불 등). 잔액 부족 시 거부한다."""
    # credit_balance는 read-modify-write라 동시 요청 시 lost update가 날 수 있어 FOR UPDATE로 잠근다.
    user = db.query(models.User).filter(models.User.id == req.user_id).with_for_update().first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    wallet = family.lock_wallet(db, user) if user.family_head_id else user
    if wallet.credit_balance < req.amount:
        raise HTTPException(status_code=400, detail=f"잔액이 부족합니다. (현재 잔액 {wallet.credit_balance:,}원)")
    memo = req.memo or "관리자 직권 차감"
    if wallet.id != user.id:
        memo = f"[가족 {user.name}] {memo}"[:200]

    wallet.credit_balance -= req.amount
    db.add(models.DepositHistory(
        user_id=wallet.id,
        amount=-req.amount,
        deposit_type="ADMIN_MANUAL_DEDUCT",
        memo=memo,
        admin_id=admin.id,
        balance_after=wallet.credit_balance,
    ))
    db.commit()
    db.refresh(wallet)
    stats_cache.bust(ADMIN_STATS_CACHE_KEY, _user_stats_cache_key(user.id), _user_stats_cache_key(wallet.id))

    await notify_admins(["users", "stats", "deposits"])
    await notify_user(user.id, ["me"])
    if wallet.id != user.id:
        await notify_user(wallet.id, ["me"])
    return {
        "success": True,
        "message": f"{user.name}님의 잔액에서 {req.amount:,}원이 차감되었습니다."
                   + (f" (가족 대표 {wallet.name}님 잔액)" if wallet.id != user.id else ""),
        "new_balance": wallet.credit_balance
    }

@app.post("/api/admin/users/{user_id}/status")
async def update_user_status(
    user_id: int,
    req: schemas.UserStatusUpdate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """회원 활성/비활성/정지 전환. INACTIVE(비활성)는 아직 서비스를 열어주지 않은 회원(회원
    상세 이름 옆 스위치), SUSPENDED(정지)는 카드/휴대폰 분실 등으로 결제를 즉시 막아야 할 때.
    둘 다 로그인/결제/입금 처리/문자 발송이 막힌다(models.User.status 참고)."""
    if req.status not in ("ACTIVE", "INACTIVE", "SUSPENDED"):
        raise HTTPException(status_code=400, detail="status는 ACTIVE, INACTIVE, SUSPENDED만 가능합니다.")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    if req.status != "ACTIVE" and user.role == "ADMIN":
        raise HTTPException(status_code=400, detail="관리자 계정은 비활성/정지할 수 없습니다.")
    user.status = req.status
    parked = park_inactive_deposits(db, user) if req.status == "INACTIVE" else 0
    db.commit()
    await notify_admins(["users", "deposit_queue", "stats"] if parked else ["users"])
    await notify_user(user.id, ["me"])
    return {"success": True, "message": f"{user.name}님의 상태가 {req.status}로 변경되었습니다.", "status": user.status}

@app.delete("/api/admin/users/{user_id}")
async def admin_delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """회원 삭제 - 잔액이 남아있으면 삭제할 수 없다(자금 손실 방지). 또한 결제/입금/충전
    이력이 하나라도 있으면 그 기록들이 삭제된 회원을 참조하는 FK(NOT NULL)라 하드 삭제 시
    DB 제약 위반이 나므로 여기서는 막고 "정지"를 대신 안내한다."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")

    if user.credit_balance != 0:
        raise HTTPException(status_code=400, detail=f"잔액이 남아있는 회원은 삭제할 수 없습니다. (현재 잔액 {user.credit_balance:,}원)")

    has_history = (
        db.query(models.PaymentTransaction).filter(models.PaymentTransaction.user_id == user_id).first() is not None
        or db.query(models.DepositHistory).filter(models.DepositHistory.user_id == user_id).first() is not None
        or db.query(models.BankTransaction).filter(models.BankTransaction.matched_user_id == user_id).first() is not None
    )
    if has_history:
        raise HTTPException(status_code=400, detail="결제/입금/충전 이력이 있는 회원은 삭제할 수 없습니다. 대신 '정지' 처리를 이용하세요.")
    if family.is_head(db, user):
        raise HTTPException(status_code=400, detail="가족 구성원이 있는 대표자는 삭제할 수 없습니다. 먼저 가족을 정리해 주세요.")

    user_name = user.name
    db.query(models.FamilyInvite).filter(
        (models.FamilyInvite.head_id == user_id) | (models.FamilyInvite.target_user_id == user_id)
    ).delete(synchronize_session=False)
    db.query(models.NFCCard).filter(models.NFCCard.user_id == user_id).delete()
    db.delete(user)
    db.commit()

    await notify_admins(["users", "stats"])
    return {"success": True, "message": f"{user_name}님을 삭제했습니다."}

# ================= NFC/QR 카드 APIs (관리자 전용) =================

@app.get("/api/admin/cards", response_model=List[schemas.NFCCardResponse])
def get_nfc_cards(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    cards = db.query(models.NFCCard).all()
    result = []
    for c in cards:
        res = schemas.NFCCardResponse.from_orm(c)
        owner = db.query(models.User).filter(models.User.id == c.user_id).first()
        res.user_name = owner.name if owner else "Unknown"
        result.append(res)
    return result

@app.get("/api/cards/user/{user_id}", response_model=List[schemas.NFCCardResponse])
def get_user_cards(user_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """특정 회원에게 등록된 NFC/QR 카드 목록 조회 (최대 2개: NFC 1 + QR 1)."""
    return db.query(models.NFCCard).filter(models.NFCCard.user_id == user_id).all()

@app.put("/api/admin/cards", response_model=schemas.NFCCardResponse)
async def upsert_nfc_card(
    req: schemas.NFCCardUpsert,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """NFC 카드 등록·교체(실물 카드 태그 전용). 회원당 최대 1개 - 이미 있으면 UID를
    교체하고, 없으면 새로 발급한다. 태그된 UID가 이미 다른 회원 소유였다면 이 회원에게
    재할당한다. QR 코드는 실물 스캔으로 등록하지 않고 회원가입 시 자동 발급되며, 재발급은
    /api/admin/cards/qr-reissue/{user_id}를 사용한다."""
    user = db.query(models.User).filter(models.User.id == req.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="존재하지 않는 회원입니다.")
    if req.card_type != "NFC":
        raise HTTPException(status_code=400, detail="이 API는 NFC 카드만 등록할 수 있습니다. QR은 자동 발급/재발급 전용 API를 사용하세요.")

    default_name = f"{user.name}의 실물 NFC 카드"

    # 이 UID를 다른 회원/다른 타입으로 이미 쓰고 있었다면 그 행은 제거(재할당).
    # 그 카드를 참조하던 결제 이력은 카드 참조만 해제하고 보존한다.
    existing_by_uid = db.query(models.NFCCard).filter(func.upper(models.NFCCard.card_uid) == req.card_uid.strip().upper()).first()
    if existing_by_uid and not (existing_by_uid.user_id == req.user_id and existing_by_uid.card_type == req.card_type):
        db.query(models.PaymentTransaction).filter(models.PaymentTransaction.card_id == existing_by_uid.id).update({"card_id": None})
        db.delete(existing_by_uid)
        db.flush()

    target = db.query(models.NFCCard).filter(
        models.NFCCard.user_id == req.user_id,
        models.NFCCard.card_type == req.card_type,
    ).first()

    if target:
        target.card_uid = req.card_uid.strip().upper()
        target.card_name = req.card_name or default_name
        target.issued_at = datetime.datetime.utcnow()
    else:
        target = models.NFCCard(
            card_uid=req.card_uid.strip().upper(),
            card_name=req.card_name or default_name,
            card_type=req.card_type,
            user_id=req.user_id,
        )
        db.add(target)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="이미 사용 중인 카드 코드입니다.")
    db.refresh(target)

    res = schemas.NFCCardResponse.from_orm(target)
    res.user_name = user.name
    await notify_admins(["cards"])
    return res

@app.delete("/api/admin/cards/{card_id}")
async def delete_nfc_card(
    card_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """카드 삭제. 결제 이력(PaymentTransaction)은 보존하되 카드 참조만 해제한다."""
    card = db.query(models.NFCCard).filter(models.NFCCard.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="카드를 찾을 수 없습니다.")

    db.query(models.PaymentTransaction).filter(models.PaymentTransaction.card_id == card_id).update({"card_id": None})
    db.delete(card)
    db.commit()
    await notify_admins(["cards"])
    return {"success": True, "message": "카드가 삭제되었습니다."}

@app.post("/api/admin/cards/qr-reissue/{user_id}", response_model=schemas.NFCCardResponse)
async def reissue_qr_card(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """회원의 QR 코드를 새 UUID로 재발급(없으면 최초 발급)한다. 유출 등으로 기존 QR을
    무효화해야 할 때 쓰는 용도 - 기존 값은 즉시 결제에 쓸 수 없게 되고, 결제 이력은
    카드 참조만 해제되어 보존된다."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="존재하지 않는 회원입니다.")

    existing = db.query(models.NFCCard).filter(
        models.NFCCard.user_id == user_id,
        models.NFCCard.card_type == "QR_CODE",
    ).first()
    if existing:
        db.query(models.PaymentTransaction).filter(models.PaymentTransaction.card_id == existing.id).update({"card_id": None})
        db.delete(existing)
        db.flush()

    card = models.NFCCard(
        card_uid=str(uuid.uuid4()),
        card_name=f"{user.name}의 교인증 QR 코드",
        card_type="QR_CODE",
        user_id=user_id,
    )
    db.add(card)
    db.commit()
    db.refresh(card)

    res = schemas.NFCCardResponse.from_orm(card)
    res.user_name = user.name
    await notify_admins(["cards"])
    return res

# ================= PRODUCTS (MENU) APIs =================


# 매번 바뀌는 결제 QR(services/dynamic_qr.py) - 관리자 쪽
class AdminQrResolveRequest(schemas.BaseModel):
    payload: str


@app.get("/api/admin/users/{user_id}/qr-keys")
def admin_user_qr_keys(user_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """회원 상세 "결제 QR" 칸 - QR을 쓰는 기기 수와 마지막 사용 시각."""
    keys = db.query(models.UserQrKey).filter(
        models.UserQrKey.user_id == user_id, models.UserQrKey.revoked_at.is_(None)).all()
    used = [k.last_used_at for k in keys if k.last_used_at]
    return {"device_count": len(keys),
            "last_used_at": max(used).isoformat() + "Z" if used else None}


@app.post("/api/admin/users/{user_id}/qr-reset")
async def admin_reset_user_qr(user_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """QR 초기화 - 그 회원의 모든 기기 키를 폐기한다(휴대폰 분실 등). 회원 앱은 다음에 QR 화면을 열 때 새 키를 받는다."""
    user = db.get(models.User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="존재하지 않는 회원입니다.")
    n = dynamic_qr.revoke_all(db, user_id)
    await notify_user(user_id, ["qr"])
    return {"success": True, "revoked": n, "message": f"{user.name}님의 결제 QR을 초기화했어요."}


@app.post("/api/admin/qr/resolve")
def admin_resolve_qr(req: AdminQrResolveRequest, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """관리자 앱 "NFC/QR 검색" - 회원 앱 QR로 회원을 찾는다(읽기만, 소비 안 함)."""
    try:
        key, _step = dynamic_qr.resolve(db, req.payload)
    except dynamic_qr.QrError as e:
        raise HTTPException(status_code=400, detail=e.message)
    user = db.get(models.User, key.user_id)
    return {"user_id": key.user_id, "name": user.name if user else None}

@app.get("/api/products", response_model=List[schemas.ProductResponse])
def get_products(device_uuid: Optional[str] = None, db: Session = Depends(get_db)):
    """전체 메뉴 카탈로그. device_uuid를 주면 그 키오스크에 배정된 메뉴만 반환하고,
    배정된 메뉴가 없거나(assigned_products 미설정) 단말기를 못 찾으면 하위호환을 위해
    전체 메뉴를 반환한다."""
    query = db.query(models.Product).filter(models.Product.is_active == True)
    if device_uuid:
        device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()
        assigned_ids = json.loads(device.assigned_products) if device and device.assigned_products else []
        if assigned_ids:
            query = query.filter(models.Product.id.in_(assigned_ids))
    # 관리자 앱 메뉴 관리에서 드래그로 정한 순서(같으면 id 순) - 키오스크 메뉴 목록도 이 순서.
    return query.order_by(models.Product.sort_order.is_(None), models.Product.sort_order, models.Product.id).all()


def _clean_menu_extras(description, max_quantity):
    desc = (description or "").strip() or None
    if desc and len(desc) > 200:
        raise HTTPException(status_code=400, detail="설명은 200자까지 입력할 수 있습니다.")
    if max_quantity is not None and max_quantity < 0:
        raise HTTPException(status_code=400, detail="최대 주문 수량은 0 이상이어야 합니다.")
    return desc, (max_quantity or None)


@app.put("/api/products/order")
async def reorder_products(req: schemas.ProductOrderRequest, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """관리자 앱 메뉴 관리에서 드래그한 순서대로 sort_order를 1부터 다시 매긴다(목록에 없는 메뉴는 그 뒤)."""
    order = {pid: i + 1 for i, pid in enumerate(req.product_ids)}
    rest = len(order) + 1
    for p in db.query(models.Product).filter(models.Product.is_active == True).order_by(models.Product.sort_order, models.Product.id).all():
        if p.id in order:
            p.sort_order = order[p.id]
        else:
            p.sort_order = rest
            rest += 1
    db.commit()
    await notify_admins(["stats"])
    await notify_all_kiosks(["menu"])
    return {"success": True}

@app.post("/api/products", response_model=schemas.ProductResponse)
async def create_product(req: schemas.ProductCreate, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    desc, max_qty = _clean_menu_extras(req.description, req.max_quantity)
    last = db.query(func.max(models.Product.sort_order)).filter(models.Product.is_active == True).scalar() or 0
    product = models.Product(
        name=req.name,
        price_general=req.price_general,
        price_senior=req.price_senior,
        merchant_id=req.merchant_id,
        description=desc,
        max_quantity=max_qty,
        sort_order=last + 1,  # 새 메뉴는 맨 뒤
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    await notify_admins(["stats"])
    await notify_all_kiosks(["menu"])
    return product

@app.put("/api/products/{product_id}", response_model=schemas.ProductResponse)
async def update_product(product_id: int, req: schemas.ProductUpdate, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    product = db.query(models.Product).filter(models.Product.id == product_id, models.Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    # 메뉴 id는 그대로 두고 값만 바꾼다 - 키오스크 배정(assigned_products)/기본 결제 메뉴
    # (default_product_id)가 유지되고, 지난 결제는 payment_transaction_items의 이름/단가 스냅샷이라 안 바뀐다.
    if req.name is not None:
        name = req.name.strip()
        if not name:
            raise HTTPException(status_code=400, detail="메뉴 이름을 입력하세요.")
        product.name = name
    for price in (req.price_general, req.price_senior):
        if price is not None and price < 0:
            raise HTTPException(status_code=400, detail="가격은 0원 이상이어야 합니다.")
    if req.price_general is not None:
        product.price_general = req.price_general
    if req.price_senior is not None:
        product.price_senior = req.price_senior
    if "description" in req.model_fields_set or "max_quantity" in req.model_fields_set:
        desc, max_qty = _clean_menu_extras(
            req.description if "description" in req.model_fields_set else product.description,
            req.max_quantity if "max_quantity" in req.model_fields_set else product.max_quantity,
        )
        product.description = desc
        product.max_quantity = max_qty
    db.commit()
    db.refresh(product)
    await notify_admins(["stats"])
    await notify_all_kiosks(["menu"])
    return product

@app.delete("/api/products/{product_id}")
async def delete_product(product_id: int, db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_active = False
    db.commit()
    await notify_admins(["stats"])
    await notify_all_kiosks(["menu"])
    return {"success": True, "message": "Product soft deleted successfully"}

class AdminAuthVerifyRequest(schemas.BaseModel):
    pin: Optional[str] = None
    card_uid: Optional[str] = None
    # 어느 화면의 인증인지(services/admin_auth.SURFACES) - 화면마다 PIN/계정 방식을 따로 고른다.
    surface: str = "admin_app"
    # 키오스크 인증일 때 어느 키오스크인지 - 설정 진입 방식이 키오스크마다 다르다(2026-11-21).
    device_uuid: Optional[str] = None

@app.post("/api/admin/verify-pin")
@app.post("/api/admin/verify-auth")
def verify_admin_auth(req: AdminAuthVerifyRequest, request: Request, db: Session = Depends(get_db)):
    """UC-07: 관리자 보안 인증 API (PIN 코드 또는 관리자 NFC/QR 식별자 다중 매체 인증).
    성공 시 서명된 세션 토큰을 발급한다 - 이 토큰 없이는 관리자 전용 API를 호출할 수 없다
    (require_admin_auth 참고). PIN은 IP당 5분에 5회로 시도 횟수를 제한해 브루트포스를 억제한다.
    surface(관리자 앱/키오스크)별로 지금 설정된 방식(services/admin_auth.py)이 아니면 400."""
    client_ip = request.client.host if request.client else "unknown"
    surface = req.surface if req.surface in admin_auth.SURFACES else "admin_app"
    kiosk = admin_auth.find_kiosk(db, req.device_uuid) if surface == "kiosk" else None
    mode = admin_auth.kiosk_effective_mode(db, kiosk) if surface == "kiosk" else admin_auth.effective_mode(db, surface)

    if req.pin:
        if mode != "pin":
            raise HTTPException(status_code=400, detail="관리자 앱은 관리자 계정(휴대폰 번호 + 비밀번호)으로 로그인해요." if surface == "admin_app"
                                else "지금은 PIN이 아니라 관리자 카드로 들어가도록 설정돼 있어요.")
        # 시도 제한은 PIN에만 - QR/NFC는 추측할 수 있는 값이 아니고, 서버가 프록시 뒤라 모든 요청 IP가
        # 같게 보여서 키오스크에 엉뚱한 QR을 몇 번 비춘 것만으로 PIN까지 막히면 안 된다.
        if not security.register_pin_attempt(client_ip):
            raise HTTPException(status_code=429, detail="PIN 시도 횟수를 초과했습니다. 5분 후 다시 시도해 주세요.")
        if hmac.compare_digest(req.pin, security.ADMIN_PIN):
            security.clear_pin_attempts(client_ip)
            admin_user = db.query(models.User).filter(
                models.User.role == "ADMIN",
                models.User.status == "ACTIVE",
            ).first()
            if not admin_user:
                raise HTTPException(status_code=401, detail="관리자 계정이 정지되어 있어 인증할 수 없습니다.")
            token = admin_auth.create_token(admin_user.id, "pin", surface, kiosk)
            return {"success": True, "message": "관리자 PIN 인증이 승인되었습니다.", "auth_type": "PIN", "token": token}

    # 키오스크 설정 계정 방식 - 관리자 권한 회원의 QR 코드(회원 앱 QR 결제 화면)나 NFC 카드.
    if req.card_uid:
        if surface != "kiosk" or mode != "account":
            raise HTTPException(status_code=400, detail="지금은 관리자 카드로 들어가도록 설정돼 있지 않아요.")
        user = None
        qr_key = qr_step = None
        if dynamic_qr.is_dynamic(req.card_uid):
            try:
                qr_key, qr_step = dynamic_qr.resolve(db, req.card_uid)
            except dynamic_qr.QrError as e:
                raise HTTPException(status_code=401, detail=e.message)
            user = db.get(models.User, qr_key.user_id)
        else:
            card = card_lookup.find_card_by_uid(db, req.card_uid)
            if card and card.card_type == "QR_CODE":
                raise HTTPException(status_code=401, detail="예전 QR이에요. 소망페이 앱을 새로 열어 바뀐 QR을 비춰 주세요.")
            user = db.get(models.User, card.user_id) if card else None
        if user and user.is_admin and user.status == "ACTIVE":
            if qr_key is not None:
                try:
                    dynamic_qr.consume(db, qr_key, qr_step)
                    db.commit()
                except dynamic_qr.QrError as e:
                    db.rollback()
                    raise HTTPException(status_code=401, detail=e.message)
            security.clear_pin_attempts(client_ip)
            token = admin_auth.create_token(user.id, "account", surface, kiosk)
            return {
                "success": True,
                "message": f"관리자({user.name}) 인증이 완료되었습니다.",
                "admin_name": user.name,
                "auth_type": "CARD_QR",
                "token": token
            }
        raise HTTPException(status_code=401, detail="관리자 카드가 아니에요.")

    raise HTTPException(status_code=401, detail="인증 실패: 관리자 PIN이 올바르지 않거나 권한이 없는 식별자입니다.")


@app.post("/api/admin/login")
def admin_account_login(req: schemas.AdminAccountLoginRequest, db: Session = Depends(get_db)):
    """관리자 앱 계정 로그인(services/admin_auth.py) - 관리자 권한 회원이 휴대폰 번호 + 회원 앱과 같은
    비밀번호로 들어온다. 시도 제한은 번호별(서버가 프록시 뒤라 IP가 모두 같게 보여서 IP별로 막으면
    한 사람이 틀린 걸로 모든 관리자가 막힌다)."""
    phone = normalize_phone(req.phone)
    if not security.register_pin_attempt(f"admin-login:{phone}"):
        raise HTTPException(status_code=429, detail="여러 번 틀렸어요. 5분 뒤에 다시 시도해 주세요.")
    user = db.query(models.User).filter(models.User.phone == phone).first() if phone else None
    reason = _login_block_reason(user)
    if reason:
        raise HTTPException(status_code=400, detail=reason)
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="관리자 권한이 없는 계정이에요. 교회 사무실에 문의해 주세요.")
    if account_activation.needs_activation(user):
        raise HTTPException(status_code=400, detail="아직 비밀번호를 정하지 않았어요. 아래 '비밀번호를 잊어버렸어요'를 눌러 문자 인증 후 정해 주세요.")
    stored_pass = user.password_hash or ""
    if not req.password or not security.verify_password(req.password, stored_pass):
        raise HTTPException(status_code=400, detail="비밀번호가 맞지 않아요.")
    if security.needs_rehash(stored_pass):
        user.password_hash = security.hash_password(req.password)
        db.commit()
    security.clear_pin_attempts(f"admin-login:{phone}")
    return {"success": True, "token": admin_auth.create_token(user.id, "account", "admin_app"),
            "admin_name": user.name, "auth_type": "ACCOUNT"}


@app.get("/api/admin/me")
def get_admin_me(admin: models.User = Depends(require_admin_auth)):
    """설정 탭 "관리자 인증"에 지금 누구로 들어와 있는지 보여주기 위한 조회."""
    return {"id": admin.id, "name": admin.name, "is_member": admin.role != "ADMIN"}


@app.get("/api/auth-config")
def get_auth_config(device_uuid: Optional[str] = None, db: Session = Depends(get_db)):
    """로그인 화면이 PIN 키패드와 계정 로그인 중 무엇을 띄울지 고르는 공개 조회(지금 실제로 적용되는 방식).
    kiosk 값은 device_uuid로 넘긴 키오스크 기준(키오스크마다 다름, 없으면 기본값)."""
    return {
        "admin_app": admin_auth.effective_mode(db, "admin_app"),
        "kiosk": admin_auth.kiosk_effective_mode(db, admin_auth.find_kiosk(db, device_uuid)),
    }


def _admin_auth_settings_payload(db: Session):
    admins = db.query(models.User).filter(models.User.is_admin == True).order_by(models.User.name).all()  # noqa: E712
    return {
        "modes": admin_auth.modes(db),
        "admins": [{"id": u.id, "name": u.name, "phone": u.phone, "status": u.status,
                    "password_set": u.password_set} for u in admins],
    }


@app.get("/api/admin/auth-settings")
def get_admin_auth_settings(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    return _admin_auth_settings_payload(db)


@app.put("/api/admin/auth-settings")
async def update_admin_auth_settings(req: schemas.AdminAuthSettingsUpdate, db: Session = Depends(get_db),
                                     _admin: models.User = Depends(require_admin_auth)):
    """방식 변경. 계정 방식으로 바꿔도 들어갈 수 있는 관리자 회원이 없으면 PIN으로 동작한다(effective)."""
    # 키오스크 방식은 키오스크마다 고른다(PUT /api/admin/kiosks/{id}) - req.kiosk는 무시.
    for surface, mode in (("admin_app", req.admin_app),):
        if mode is None:
            continue
        if mode not in admin_auth.METHODS:
            raise HTTPException(status_code=400, detail="방식은 pin 또는 account만 가능합니다.")
        try:
            admin_auth.set_mode(db, surface, mode)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
    db.commit()
    await notify_admins(["settings"])
    return _admin_auth_settings_payload(db)


@app.put("/api/admin/users/{user_id}/admin-privilege")
async def update_admin_privilege(user_id: int, req: schemas.AdminPrivilegeUpdate, db: Session = Depends(get_db),
                                 _admin: models.User = Depends(require_admin_auth)):
    """회원에게 관리자 권한을 주거나 회수한다. 회수하면 그 회원의 관리자 세션은 바로 끊긴다."""
    user = db.get(models.User, user_id)
    if not user or user.role == "ADMIN":
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    # 관리자 앱은 계정으로만 들어오므로(2026-12-08) 들어갈 수 있는 관리자가 0명이 되면 아무도 못 들어온다.
    if user.is_admin and not req.is_admin:
        others = admin_auth.eligible_admins_query(db, "admin_app").filter(models.User.id != user.id).first()
        if others is None:
            raise HTTPException(status_code=400, detail="관리자 앱에 들어올 수 있는 마지막 관리자라 권한을 회수할 수 없어요. 다른 회원에게 먼저 관리자 권한을 주세요.")
    user.is_admin = req.is_admin
    db.commit()
    await notify_admins(["users", "settings"])
    return {"success": True, "is_admin": user.is_admin,
            "message": f"{user.name}님에게 관리자 권한을 {'주었습니다' if user.is_admin else '회수했습니다'}."}

@app.post("/api/admin/users/{user_id}/password-reset")
async def admin_reset_user_password(user_id: int, db: Session = Depends(get_db),
                                    _admin: models.User = Depends(require_admin_auth)):
    """회원 상세 "비밀번호 초기화"(2026-12-13): 비밀번호만 지워 가입 전 상태(password_set False)로 돌린다 -
    다음 로그인 때 문자 인증 → 새 비밀번호 설정. 잔액·상태·관리자 권한·결제 QR·로그인된 기기는 그대로."""
    user = db.get(models.User, user_id)
    if not user or user.role == "ADMIN":
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    if not user.password_set:
        return {"success": True, "message": f"{user.name}님은 아직 비밀번호를 정하지 않았어요. 다음 로그인 때 문자 인증으로 정하게 돼요."}
    # 관리자 앱은 계정으로만 들어오므로(2026-12-08) 들어갈 수 있는 마지막 관리자의 비밀번호는 못 지운다.
    if user.is_admin:
        others = admin_auth.eligible_admins_query(db, "admin_app").filter(models.User.id != user.id).first()
        if others is None:
            raise HTTPException(status_code=400, detail="관리자 앱에 들어올 수 있는 마지막 관리자라 비밀번호를 초기화할 수 없어요.")
    user.password_hash = None
    user.password_set = False
    db.commit()
    await notify_admins(["users", "settings"])
    return {"success": True, "message": f"{user.name}님 비밀번호를 초기화했어요. 다음 로그인 때 문자 인증 후 새 비밀번호를 정해요."}

# ================= UNMANNED KIOSK PAYMENT API =================

def _resolve_payer(db: Session, card_uid: str):
    """카드 UID/동적 QR로 결제할 회원을 찾는다 - 결제와 키오스크 카드 확인(check-card)이 같이 쓴다.
    동적 QR은 여기서 소비하지 않는다(결제 성공 때만 last_step을 올림)."""
    card = None
    qr_key = qr_step = None
    if dynamic_qr.is_dynamic(card_uid):
        try:
            qr_key, qr_step = dynamic_qr.resolve(db, card_uid)
        except dynamic_qr.QrError as e:
            raise HTTPException(status_code=400, detail=e.message)
        payer_id = qr_key.user_id
    else:
        card = card_lookup.find_card_by_uid(db, card_uid)
        if card and card.card_type == "QR_CODE":
            raise HTTPException(status_code=400, detail="예전 QR이에요. 소망페이 앱을 새로 열어 바뀐 QR을 비춰 주세요.")
        if not card:
            raise HTTPException(
                status_code=400,
                detail=f"등록되지 않은 식별자입니다. (Code: {card_uid})"
            )
        payer_id = card.user_id

    user = db.query(models.User).filter(models.User.id == payer_id).first()
    if user and user.status == "INACTIVE":
        raise HTTPException(status_code=400, detail="아직 이용이 열리지 않은 회원입니다. 교회 사무실에 문의해 주세요.")
    if not user or user.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="유효하지 않은 회원입니다.")
    return user, card, qr_key, qr_step


def _process_nfc_payment_sync(db: Session, req: schemas.PaymentRequest):
    """process_nfc_payment의 DB 바운드 로직 전체. run_in_threadpool로 실행되어
    (동기 SQLAlchemy 호출이 이벤트루프를 막지 않도록) 별도 스레드에서 돈다 - 부하
    테스트(동시 300명)에서 이 함수의 동기 DB 호출이 이벤트루프를 통째로 막아 다른
    요청(결제 아닌 것 포함)까지 초 단위로 지연되는 게 확인되어 분리함."""
    # 1. NFC 카드/교인증 QR 고유 식별자로 회원 계정 조회
    # 대소문자 무관 비교 - 물리 NFC UID는 읽는 경로(내장 NFC/외장 CCID·HID 리더/Web NFC)마다
    # 헥스 문자열의 대소문자 표기가 갈릴 수 있어(예: 등록은 admin.js Web NFC 경로가 강제
    # 대문자화하는데 결제 스캔 쪽 경로 하나는 원본 그대로 소문자로 내려보냄) 값은 같은 카드인데
    # 문자열이 달라 "등록되지 않은 식별자"로 오판되는 문제가 있었다. QR 코드는 이 앱이 발급한
    # 값을 그대로 다시 인코딩/디코딩할 뿐이라 대소문자가 갈릴 일이 없어 안전하게 함께 적용 가능.
    # 7바이트 UID 카드를 키오스크 리더가 앞 4바이트만 보내는 경우도 여기서 맞춘다(services/card_lookup.py).
    # 회원 앱 QR은 매번 바뀌는 코드(services/dynamic_qr.py, 2026-12-07) - 고정 QR(QR_CODE 카드)은 더 안 받는다.
    user, card, qr_key, qr_step = _resolve_payer(db, req.card_uid)
    payer_id = user.id

    # 2. 동적 가맹점(Merchant) 및 기본 결제 설정(Default Quick Pay) 맵핑
    merchant_id = req.merchant_id
    kiosk_dev = None
    if req.device_uuid:
        kiosk_dev = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == req.device_uuid).first()
        if kiosk_dev and kiosk_dev.merchant_id:
            merchant_id = kiosk_dev.merchant_id

    # 메뉴 미선택(req.items가 비어있음) 시 기본 결제 설정 적용
    effective_items = req.items or []

    if not effective_items:
        if kiosk_dev and kiosk_dev.default_product_id:
            effective_items = [schemas.PaymentItem(
                product_id=kiosk_dev.default_product_id,
                quantity=kiosk_dev.default_quantity or 1
            )]
        else:
            raise HTTPException(status_code=400, detail="메뉴를 먼저 선택해 주세요. 이 단말기에는 기본 결제 설정이 없습니다.")

    # UC-08: 30초 이내 동일 회원 중복 결제 방지 체크.
    # 프론트엔드(kiosk.js)가 화면 로드 시 기본 메뉴를 장바구니에 미리 채워두기 때문에
    # req.items가 비어서 오는 경우가 사실상 없다 - "기본 결제 적용 여부"로 이 체크를
    # 게이트하면 메뉴를 직접 선택한 일반적인 태깅에서는 절대 트리거되지 않는다.
    # 메뉴 선택 여부와 무관하게, 짧은 시간 내 반복 태깅 자체를 감지해야 한다.
    if not req.force_confirm:
        # 최근 30초 이내에 동일 회원의 SUCCESS 결제 트랜잭션 검사
        thirty_seconds_ago = datetime.datetime.utcnow() - datetime.timedelta(seconds=30)
        recent_tx = db.query(models.PaymentTransaction).filter(
            models.PaymentTransaction.user_id == user.id,
            models.PaymentTransaction.status == "SUCCESS",
            models.PaymentTransaction.created_at >= thirty_seconds_ago
        ).first()

        if recent_tx:
            # 30초 이내 재결제 감지 ➔ 추가 결제 하시겠습니까? 모달 요구 응답
            return "confirm_required", schemas.PaymentResponse(
                user_name=user.name,
                status="CONFIRM_REQUIRED",
                message="추가 결제 하시겠습니까?",
                total_amount=0,
                balance_after=user.wallet_balance
            )

    merchant = None
    if merchant_id:
        merchant = db.query(models.Merchant).filter(models.Merchant.id == merchant_id).first()
    if not merchant:
        merchant = db.query(models.Merchant).first()
    if not merchant:
        merchant = models.Merchant(
            merchant_name="소망 복지 결제 무인 가맹점",
            biz_number="123-45-67890"
        )
        db.add(merchant)
        db.commit()
        db.refresh(merchant)

    merchant_id = merchant.id

    # 잔액 차감 직전에 회원 row를 FOR UPDATE로 잠근다. 이 락이 없으면 같은 회원 결제가
    # 동시에 들어올 때 둘 다 같은 credit_balance를 읽고 각자 빼서 커밋 -> 한쪽 차감이
    # 사라진다(부하 테스트 2026-09에서 700건 중 2건 lost update 확인). populate_existing()
    # 으로 락 획득 후의 최신 잔액을 다시 읽어와야 함(identity map의 오래된 값 방지).
    user = (
        db.query(models.User)
        .filter(models.User.id == payer_id)
        .populate_existing()
        .with_for_update()
        .first()
    )
    if user and user.status == "INACTIVE":
        raise HTTPException(status_code=400, detail="아직 이용이 열리지 않은 회원입니다. 교회 사무실에 문의해 주세요.")
    if not user or user.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="유효하지 않은 회원입니다.")
    # 가족 구성원이면 대표자 잔액에서 뺀다(services/family.py). 가격은 결제한 사람 본인 회원 유형으로.
    wallet = family.lock_wallet(db, user) if user.family_head_id else user
    if wallet.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="가족 대표자 계정을 쓸 수 없는 상태예요. 교회 사무실에 문의해 주세요.")

    # 2. 선택한 메뉴 및 수량 계산 (시니어/일반 자동 할인가 적용)
    total_amount = 0
    item_summaries = []
    line_items = []  # 메뉴별 매출 집계를 위한 구조화된 라인아이템 (product_details는 사람이 읽는 요약용으로 계속 유지)

    for item in effective_items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product or not product.is_active:
            continue

        if product.max_quantity and item.quantity > product.max_quantity:
            raise HTTPException(status_code=400, detail=f"{product.name}은(는) 한 번에 {product.max_quantity}개까지 주문할 수 있어요.")

        # 회원 유형에 따라 가격 결정 (SENIOR vs GENERAL)
        unit_price = product.price_senior if user.user_type in member_age.DISCOUNT_TYPES else product.price_general
        item_total = unit_price * item.quantity
        total_amount += item_total
        item_summaries.append(f"{product.name} x{item.quantity} ({unit_price:,}원)")
        line_items.append({
            "product_id": product.id,
            "product_name": product.name,
            "quantity": item.quantity,
            "unit_price": unit_price,
            "subtotal": item_total,
        })

    if total_amount <= 0:
        raise HTTPException(status_code=400, detail="메뉴를 먼저 선택해 주세요.")

    # 3. 잔액 검증
    if wallet.credit_balance < total_amount:
        # 실패 트랜잭션 기록
        tx_failed = models.PaymentTransaction(
            user_id=user.id,
            wallet_user_id=wallet.id if wallet.id != user.id else None,
            card_id=card.id if card else None,
            merchant_id=merchant_id,
            product_details=", ".join(item_summaries),
            amount=total_amount,
            balance_after=wallet.credit_balance,
            status="FAILED",
            failure_reason="잔액 부족"
        )
        db.add(tx_failed)
        db.commit()
        raise HTTPException(status_code=400, detail=f"잔액이 부족합니다. (필요: {total_amount:,}원, 잔액: {wallet.credit_balance:,}원)")

    # 4. 크레딧 차감
    wallet.credit_balance -= total_amount

    # 5. 성공 트랜잭션 기록
    tx_success = models.PaymentTransaction(
        user_id=user.id,
        wallet_user_id=wallet.id if wallet.id != user.id else None,
        card_id=card.id if card else None,
        merchant_id=merchant_id,
        kiosk_device_id=kiosk_dev.id if kiosk_dev else None,
        product_details=", ".join(item_summaries),
        amount=total_amount,
        balance_after=wallet.credit_balance,
        status="SUCCESS"
    )
    db.add(tx_success)
    if qr_key is not None:
        # 쓴 칸/시각 기록만(재사용 허용, 2026-12-12) - 예외가 나면 차감까지 통째로 되돌린다.
        try:
            dynamic_qr.consume(db, qr_key, qr_step)
        except dynamic_qr.QrError as e:
            db.rollback()
            raise HTTPException(status_code=400, detail=e.message)
    db.commit()
    db.refresh(tx_success)

    # 메뉴별 매출 집계용 라인아이템 (관리자 키오스크 탭에서 사용)
    for li in line_items:
        db.add(models.PaymentLineItem(
            payment_transaction_id=tx_success.id,
            product_id=li["product_id"],
            product_name=li["product_name"],
            quantity=li["quantity"],
            unit_price=li["unit_price"],
            subtotal=li["subtotal"],
        ))
    db.commit()

    return "success", tx_success, user, total_amount, item_summaries, wallet


@app.post("/api/payments/check-card")
def check_payment_card(req: schemas.PaymentRequest, db: Session = Depends(get_db)):
    """키오스크가 메뉴 없이 카드/QR을 읽었을 때 "메뉴를 선택하세요"보다 "등록되지 않은 카드" 판정을 먼저
    하려고 카드만 확인한다(결제 안 함, 동적 QR 소비 안 함). 실패는 /payments/pay와 같은 400 detail."""
    _resolve_payer(db, req.card_uid)
    return {"ok": True}

@app.post("/api/payments/pay", response_model=schemas.PaymentResponse)
async def process_nfc_payment(req: schemas.PaymentRequest, db: Session = Depends(get_db)):
    """UC-01 & UC-08: 무인 단말기 듀얼 결제 승인 및 기본 결제 30초 중복 결제 방지 API"""
    outcome = await run_in_threadpool(_process_nfc_payment_sync, db, req)
    if outcome[0] == "confirm_required":
        return outcome[1]

    _, tx_success, user, total_amount, item_summaries, wallet = outcome
    stats_cache.bust(ADMIN_STATS_CACHE_KEY, _user_stats_cache_key(user.id))
    if wallet.id != user.id:
        stats_cache.bust(_user_stats_cache_key(wallet.id))

    # 결제로 잔액이 바뀌었으므로 관리자 대시보드와 결제한 회원 본인 화면을 갱신
    await notify_admins(["users", "stats"])
    await notify_user(user.id, ["me", "qr"])  # qr: 회원 앱이 바로 다음 QR로 넘어간다
    if wallet.id != user.id:
        await notify_user(wallet.id, ["me"])
    # 관리자에게는 "결제 발생", 결제한 회원 본인에게는 결제 확인 푸시를 같은 스레드에서 순차 발송
    # (동기 네트워크 호출이라 이벤트 루프를 막지 않도록 threadpool로 - 둘 다 같은 db 세션을 쓰므로
    # 병렬이 아니라 순차로 돌린다).
    def _send_payment_pushes():
        send_push_to_admins(
            db, "결제 발생",
            f"{user.name}님 {total_amount:,}원 결제 ({', '.join(item_summaries)})", category="payment", entity_id=user.id
        )
        send_push_to_user(
            db, user.id, "결제 완료",
            f"{total_amount:,}원이 결제되었습니다 ({', '.join(item_summaries)}) - 잔액 {wallet.credit_balance:,}원"
        )
        if wallet.id != user.id:
            send_push_to_user(
                db, wallet.id, "가족 결제",
                f"{user.name}님이 {total_amount:,}원 결제했어요 ({', '.join(item_summaries)}) - 잔액 {wallet.credit_balance:,}원"
            )
    await run_in_threadpool(_send_payment_pushes)
    await notify_admins_alert(
        "결제 발생", f"{user.name}님 {total_amount:,}원 결제 ({', '.join(item_summaries)})",
        category="payment", entity_id=user.id
    )

    user_type_label = member_age.type_label(user.user_type)

    return schemas.PaymentResponse(
        transaction_code=tx_success.transaction_code,
        user_name=user.name,
        user_type=user_type_label,
        total_amount=total_amount,
        balance_after=wallet.credit_balance,
        status="SUCCESS",
        message="결제되었습니다.",
        created_at=tx_success.created_at
    )

# ================= 이용내역 (계좌이체/결제/관리자충전 통합, 커서 페이지네이션) =================
# 세 소스를 병합해서 시간순으로 보여줘야 하는데, admin/user가 각자 따로 병합·정렬하다가
# 정렬 기준이 어긋나 두 화면에 다른 이력이 보이는 버그가 있었다(#history) - 이제 양쪽 다
# get_history_page() 하나만 호출해서 항상 같은 결과를 보게 한다.

def _parse_history_cursor(before: Optional[str]) -> Optional[datetime.datetime]:
    if not before:
        return None
    try:
        return datetime.datetime.fromisoformat(before)
    except ValueError:
        raise HTTPException(status_code=400, detail="잘못된 cursor 형식입니다.")

@app.get("/api/history/me", response_model=schemas.HistoryPageResponse)
def get_my_history(
    before: Optional[str] = None,
    limit: int = 20,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """본인 이용내역(계좌이체 충전/결제/관리자 직권충전·차감 통합) - 커서 기반 페이지네이션."""
    return get_history_page(db, user.id, _parse_history_cursor(before), min(limit, 100))

@app.get("/api/admin/history", response_model=schemas.HistoryPageResponse)
def get_admin_history(
    user_id: int,
    before: Optional[str] = None,
    limit: int = 20,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 회원상세 화면의 이용내역 - get_my_history와 동일 로직(user_id만 다름)."""
    return get_history_page(db, user_id, _parse_history_cursor(before), min(limit, 100))

# ================= 계좌이체 충전 (회원) =================

def _bank_txn_response(db: Session, txn: "models.BankTransaction") -> schemas.BankTransactionResponse:
    """BankTransaction을 응답 스키마로 변환하며 매칭 회원명/처리 관리자명을 조인해 채운다."""
    res = schemas.BankTransactionResponse.from_orm(txn)
    if txn.matched_user_id:
        u = db.query(models.User).filter(models.User.id == txn.matched_user_id).first()
        res.matched_user_name = u.name if u else None
    if txn.resolved_by_admin_id:
        a = db.query(models.User).filter(models.User.id == txn.resolved_by_admin_id).first()
        res.resolved_by_admin_name = a.name if a else None
    if txn.reported_by_user_id:
        r = db.get(models.User, txn.reported_by_user_id)
        res.reported_by_user_name = r.name if r else None
    return res

@app.get("/api/settings/charge-guide", response_model=schemas.ChargeGuideResponse)
def get_charge_guide(user: models.User = Depends(require_user_auth)):
    """충전 안내: 교회 수신계좌 + 본인이 입금 시 입력해야 할 고유 입금자명(= 본인 이름)."""
    return schemas.ChargeGuideResponse(
        bank_name=CHURCH_BANK_NAME,
        account_number=CHURCH_ACCOUNT_NUMBER,
        account_holder=CHURCH_ACCOUNT_HOLDER,
        depositor_name=user.name,
    )

@app.get("/api/bank-transactions/me", response_model=List[schemas.BankTransactionResponse])
def get_my_bank_transactions(db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """본인 이름으로 확인된 입금 내역(대기 중인 것 + 과거 처리된 것 모두 포함). 가족이면 가족 모두의 입금 -
    잔액을 함께 쓰므로 누구 이름으로 들어온 입금이든 가족 누구나 충전할 수 있다."""
    ids = family.family_user_ids(db, user) if (user.family_head_id or family.is_head(db, user)) else [user.id]
    txns = db.query(models.BankTransaction).filter(
        models.BankTransaction.matched_user_id.in_(ids)
    ).order_by(models.BankTransaction.id.desc()).all()
    return [_bank_txn_response(db, t) for t in txns]

@app.post("/api/bank-transactions/{txn_id}/claim", response_model=schemas.DepositClaimResult)
async def claim_bank_transaction(
    txn_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """회원이 본인 앞으로 매칭된 대기 중인 입금 건을 선택해 직접 충전을 완료한다."""
    # 같은 입금을 두 번 누르거나 가족 둘이 동시에 눌러도 한 번만 충전되게 입금 row를 잠근다.
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).with_for_update().first()
    allowed = family.family_user_ids(db, user) if (user.family_head_id or family.is_head(db, user)) else [user.id]
    if not txn or txn.matched_user_id not in allowed:
        raise HTTPException(status_code=404, detail="입금 건을 찾을 수 없습니다.")
    if txn.status != "PENDING":
        raise HTTPException(status_code=400, detail="이미 처리되었거나 처리할 수 없는 입금 건입니다.")

    txn.status = "CREDITED"
    txn.resolved_at = datetime.datetime.utcnow()

    # 동시 처리 시 lost update 방지 - 잔액 갱신 직전에 회원 row를 FOR UPDATE로 잠그고
    # 락 획득 후의 최신 잔액을 다시 읽는다(auth 의존성이 먼저 로드한 값이 오래됐을 수 있음).
    # 가족이면 대표자 잔액(services/family.py).
    wallet = family.lock_wallet(db, user)
    if wallet.id != txn.matched_user_id:
        txn.wallet_user_id = wallet.id

    wallet.credit_balance += txn.amount
    txn.balance_after = wallet.credit_balance
    db.add(models.DepositHistory(
        user_id=wallet.id,
        amount=txn.amount,
        deposit_type="BANK_TRANSFER",
        memo="회원 본인 확인 후 충전",
        balance_after=wallet.credit_balance,
    ))
    db.commit()
    db.refresh(wallet)

    await notify_admins(["deposit_queue", "stats", "deposits", "users"])
    await notify_user(user.id, ["me"])
    if wallet.id != user.id:
        await notify_user(wallet.id, ["me"])
    send_push_to_admins(
        db, "충전 완료(셀프)", f"{user.name}님이 {txn.amount:,}원 입금건을 셀프 충전 완료했습니다",
        category="deposit_credited", entity_id=txn.id
    )
    await notify_admins_alert(
        "충전 완료(셀프)", f"{user.name}님이 {txn.amount:,}원 입금건을 셀프 충전 완료했습니다",
        category="deposit_credited", entity_id=txn.id
    )
    return schemas.DepositClaimResult(
        success=True,
        message=f"{txn.amount:,}원이 충전되었습니다.",
        new_balance=wallet.credit_balance,
    )

NOT_CHARGE_MEMO = "회원이 충전 건 아님으로 표시"


@app.post("/api/bank-transactions/{txn_id}/exclude", response_model=schemas.DepositClaimResult)
async def exclude_bank_transaction(
    txn_id: int,
    req: schemas.BankTransactionExclude,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_user_auth),
):
    """회원이 충전 대기 입금을 제외한다(2026-12-10). 그 입금이 매칭된 본인만 할 수 있다(가족이 대신 못 함).
    NOT_MINE: 내가 보낸 돈이 아님 → 오류 + 관리자 신고 알림. NOT_CHARGE: 내가 보냈지만 충전 건 아님 → 기타(알림 없음)."""
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).with_for_update().first()
    if not txn or txn.matched_user_id != user.id:
        raise HTTPException(status_code=404, detail="입금 건을 찾을 수 없습니다.")
    if txn.status != "PENDING":
        raise HTTPException(status_code=400, detail="이미 처리되었거나 처리할 수 없는 입금 건입니다.")

    if req.kind == "NOT_MINE":
        await _report_deposit_not_mine(db, txn, user.id, user.name)
        return schemas.DepositClaimResult(success=True, message="관리자에게 알렸어요. 확인 후 처리할게요.", new_balance=None)

    txn.status = "OTHER"
    txn.member_report = "NOT_CHARGE"
    txn.reported_by_user_id = user.id
    txn.resolution_memo = NOT_CHARGE_MEMO
    txn.resolved_at = datetime.datetime.utcnow()
    db.commit()
    await notify_admins(["deposit_queue", "stats"])
    await notify_user(user.id, ["me", "deposits"])
    return schemas.DepositClaimResult(success=True, message="충전 대기에서 뺐어요.", new_balance=None)

# ================= 관리자 - 계좌 입금 (충전함) =================

# 입금 감지는 문자(SMS_…)만 쓴다(2026-12-06 사용자 결정): 감지 기기가 같은 입금을 문자와 은행 앱 알림(PUSH_…)
# 두 경로로 거의 동시에 받는데, 기기 안 중복 검사(DepositAutoDetector.isDuplicate)는 두 경로가 동시에 돌면
# 둘 다 통과해서 같은 입금이 두 건 등록됐고 회원이 둘 다 충전해 두 번 충전됐다. 앱 알림 경로 등록은 서버가 거절한다
# (기기 로그엔 "등록 실패 (HTTP 409)"로 남는다). 관리자 직접 입력·시뮬레이션(SIM_)은 그대로.
def _is_push_detected(external_txn_id: str) -> bool:
    return (external_txn_id or "").upper().startswith("PUSH")


@app.post("/api/admin/bank-transactions", response_model=schemas.BankTransactionResponse)
async def admin_add_bank_transaction(
    req: schemas.BankTransactionCreate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """은행 계좌조회로 확인된(지금은 관리자가 직접 입력하거나 SMS/RCS 자동감지로 등록하는)
    입금 건을 등록한다. 등록 즉시 입금자명으로 등록 회원과 자동 매칭을 시도한다."""
    if db.query(models.BankTransaction).filter(models.BankTransaction.external_txn_id == req.external_txn_id).first():
        raise HTTPException(status_code=400, detail="이미 등록된 거래번호입니다.")

    if _is_push_detected(req.external_txn_id):
        raise HTTPException(status_code=409, detail="앱 알림으로 감지한 입금은 등록하지 않아요(문자 감지만 사용).")

    txn = models.BankTransaction(
        external_txn_id=req.external_txn_id,
        amount=req.amount,
        depositor_name=req.depositor_name,
        transaction_at=req.transaction_at or datetime.datetime.utcnow(),
    )
    db.add(txn)
    match_new_deposit(db, txn)
    db.commit()
    db.refresh(txn)

    await notify_admins(["deposit_queue", "stats"])
    if txn.status == "PENDING":
        await notify_user(txn.matched_user_id, ["me", "deposits"])
        await run_in_threadpool(send_push_to_user, db, txn.matched_user_id, "입금이 확인됐어요", f"{txn.amount:,}원 입금 확인 - 앱에서 충전을 완료해주세요")
    elif txn.status == "ERROR":
        send_push_to_admins(
            db, "미매칭 입금 발생", f"입금자명 '{txn.depositor_name}' {txn.amount:,}원 - 매칭되는 회원이 없어 확인이 필요합니다",
            category="deposit_error", entity_id=txn.id
        )
        await notify_admins_alert(
            "미매칭 입금 발생", f"입금자명 '{txn.depositor_name}' {txn.amount:,}원 - 매칭되는 회원이 없어 확인이 필요합니다",
            category="deposit_error", entity_id=txn.id
        )
    return _bank_txn_response(db, txn)

@app.get("/api/admin/bank-transactions", response_model=List[schemas.BankTransactionResponse])
def admin_list_bank_transactions(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    query = db.query(models.BankTransaction)
    if status:
        query = query.filter(models.BankTransaction.status == status)
    txns = query.order_by(models.BankTransaction.id.desc()).all()
    return [_bank_txn_response(db, t) for t in txns]

@app.delete("/api/admin/bank-transactions/{txn_id}")
async def admin_delete_bank_transaction(
    txn_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """미처리(PENDING/ERROR) 은행거래 삭제 - 테스트/오입력 건을 정리하는 용도.
    이미 충전까지 반영되었거나 기타 처리로 종결된 건은 이력과 얽혀 있어 삭제를 막는다."""
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="은행거래를 찾을 수 없습니다.")
    if txn.status not in ("PENDING", "ERROR"):
        raise HTTPException(status_code=400, detail="이미 처리된 거래는 삭제할 수 없습니다.")

    db.delete(txn)
    db.commit()
    await notify_admins(["stats", "deposit_queue"])
    return {"success": True, "message": "은행거래를 삭제했습니다."}

@app.post("/api/admin/bank-transactions/{txn_id}/resolve", response_model=schemas.BankTransactionResponse)
async def admin_resolve_bank_transaction(
    txn_id: int,
    req: schemas.BankTransactionAdminResolve,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자가 대기(PENDING)/오류(ERROR) 상태 입금 건에 회원을 지정해 대신 충전을 완료
    처리한다(완료-예외). 자동 매칭된 회원과 다른 회원을 골라 오매칭을 바로잡을 수도 있다."""
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="은행거래를 찾을 수 없습니다.")
    if txn.status not in ("PENDING", "ERROR"):
        raise HTTPException(status_code=400, detail="이미 처리된 거래입니다.")

    # 동시 처리 시 lost update 방지 - 잔액을 바꾸므로 회원 row를 FOR UPDATE로 잠근다.
    user = db.query(models.User).filter(models.User.id == req.user_id).with_for_update().first()
    if not user:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
    _require_active_for_deposit(user)

    txn.matched_user_id = user.id
    txn.status = "CREDITED_MANUAL"
    txn.resolved_by_admin_id = admin.id
    txn.resolution_memo = req.memo
    txn.resolved_at = datetime.datetime.utcnow()

    # 가족 구성원이면 대표자 잔액에 충전(services/family.py)
    wallet = family.lock_wallet(db, user) if user.family_head_id else user
    if wallet.id != user.id:
        txn.wallet_user_id = wallet.id
    wallet.credit_balance += txn.amount
    txn.balance_after = wallet.credit_balance
    db.add(models.DepositHistory(
        user_id=wallet.id,
        amount=txn.amount,
        deposit_type="BANK_TRANSFER",
        memo=req.memo or "관리자가 회원을 지정해 대신 충전 처리",
        admin_id=admin.id,
        balance_after=wallet.credit_balance,
    ))
    db.commit()
    db.refresh(txn)
    db.refresh(wallet)

    await notify_admins(["deposit_queue", "stats", "deposits", "users"])
    await notify_user(user.id, ["me"])
    if wallet.id != user.id:
        await notify_user(wallet.id, ["me"])
    await run_in_threadpool(send_push_to_user, db, wallet.id, "충전 완료", f"{txn.amount:,}원이 충전되었습니다 (잔액 {wallet.credit_balance:,}원)")
    return _bank_txn_response(db, txn)

@app.post("/api/admin/bank-transactions/{txn_id}/mark-other", response_model=schemas.BankTransactionResponse)
async def admin_mark_bank_transaction_other(
    txn_id: int,
    req: schemas.BankTransactionAdminOther,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """관리자가 대기(PENDING)/오류(ERROR) 상태 입금 건을 충전 대상이 아닌 것으로 사유와
    함께 종결한다(크레딧 미반영)."""
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="은행거래를 찾을 수 없습니다.")
    if txn.status not in ("PENDING", "ERROR"):
        raise HTTPException(status_code=400, detail="이미 처리된 거래입니다.")

    txn.status = "OTHER"
    txn.resolved_by_admin_id = admin.id
    txn.resolution_memo = req.reason
    txn.resolved_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(txn)

    await notify_admins(["deposit_queue", "stats"])
    return _bank_txn_response(db, txn)


@app.post("/api/admin/bank-transactions/{txn_id}/reopen", response_model=schemas.BankTransactionResponse)
async def admin_reopen_bank_transaction(
    txn_id: int,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    """기타(OTHER) 처리된 입금을 되돌린다(2026-12-10) - 회원이 "충전 건 아님"을 잘못 눌렀거나 관리자가 잘못 기타 처리한 경우.
    매칭된 활성 회원이 있으면 그 회원의 충전 대기로, 없으면 오류로 돌아가 다시 처리한다."""
    txn = db.query(models.BankTransaction).filter(models.BankTransaction.id == txn_id).with_for_update().first()
    if not txn:
        raise HTTPException(status_code=404, detail="은행거래를 찾을 수 없습니다.")
    if txn.status != "OTHER":
        raise HTTPException(status_code=400, detail="기타 처리된 입금만 되돌릴 수 있어요.")

    owner = db.get(models.User, txn.matched_user_id) if txn.matched_user_id else None
    txn.status = "PENDING" if owner and owner.status == "ACTIVE" else "ERROR"
    txn.member_report = None
    txn.reported_by_user_id = None
    txn.resolved_by_admin_id = None
    txn.resolved_at = None
    txn.resolution_memo = None if txn.status == "PENDING" else "관리자가 기타 처리를 되돌림"
    db.commit()
    db.refresh(txn)

    await notify_admins(["deposit_queue", "stats"])
    if txn.status == "PENDING":
        await notify_user(txn.matched_user_id, ["me", "deposits"])
    return _bank_txn_response(db, txn)

@app.get("/api/histories/deposits", response_model=List[schemas.DepositHistoryResponse])
def get_deposit_histories(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """실제로 크레딧이 반영된 충전 이력 (통합 원장)."""
    histories = db.query(models.DepositHistory).order_by(models.DepositHistory.id.desc()).all()
    result = []
    for h in histories:
        user = db.query(models.User).filter(models.User.id == h.user_id).first()
        res = schemas.DepositHistoryResponse.from_orm(h)
        res.user_name = user.name if user else "Unknown"
        result.append(res)
    return result

# ================= 관리자 - 통계 요약 =================

def _stats_period_for(db: Session, start_utc, user_id: Optional[int] = None):
    """기간 시작 시각(start_utc) 이후의 충전액/결제액 집계. user_id를 주면 해당 회원 한
    명으로 좁힌다 - /api/admin/stats/summary(전체)와 /api/users/me/stats/summary(본인)가
    같은 쿼리 모양을 공유한다."""
    from sqlalchemy import func

    deposit_query = db.query(func.coalesce(func.sum(models.DepositHistory.amount), 0)).filter(
        models.DepositHistory.created_at >= start_utc,
        models.DepositHistory.deposit_type != "FAMILY_TRANSFER",  # 가족 잔액 이동은 충전이 아님
    )
    payment_query = db.query(
        func.coalesce(func.sum(models.PaymentTransaction.amount), 0),
        func.count(models.PaymentTransaction.id),
    ).filter(
        models.PaymentTransaction.status == "SUCCESS",
        models.PaymentTransaction.created_at >= start_utc,
    )
    if user_id is not None:
        deposit_query = deposit_query.filter(models.DepositHistory.user_id == user_id)
        payment_query = payment_query.filter(
            func.coalesce(models.PaymentTransaction.wallet_user_id, models.PaymentTransaction.user_id) == user_id)

    deposit_amount = deposit_query.scalar()
    payment_amount, payment_count = payment_query.first()
    return schemas.StatsPeriod(deposit_amount=deposit_amount, payment_amount=payment_amount, payment_count=payment_count)

ADMIN_STATS_CACHE_KEY = "admin_stats"


def _user_stats_cache_key(user_id: int) -> str:
    return f"user_stats:{user_id}"


# ============ 문자(SMS) 발송 대기열 ============
# 웹/PWA 관리자 화면(또는 백엔드 코드)은 대기열에 넣기만 하고, 실제 발송은 "이 기기에서 문자
# 발송"을 켠 관리자 APK가 /api/admin/sms/claim으로 가져가 보낸다(services/sms_outbox.py).

def _sms_response(db: Session, row: models.SmsOutbox) -> schemas.SmsOutboxResponse:
    resp = schemas.SmsOutboxResponse.model_validate(row)
    # 인증번호 문자는 관리자 화면에서도 번호를 가린다 - 관리자가 남의 계정을 대신 활성화할 수 없게.
    if row.source == "activation":
        import re
        resp.body = re.sub(r"\d{6}", "******", row.body)
    if row.user_id:
        user = db.get(models.User, row.user_id)
        resp.user_name = user.name if user else None
    return resp


async def _sms_changed():
    # "sms" 갱신 신호 - 관리자 웹은 발송 목록을 다시 불러오고, APK(AdminAlertService)는 다음
    # 폴링을 기다리지 않고 바로 claim한다. 워커 로컬 WS라 못 받는 쪽은 주기 폴링이 메운다.
    await notify_admins(["sms"])


@app.post("/api/admin/sms", response_model=schemas.SmsOutboxResponse)
async def admin_enqueue_sms(
    req: schemas.SmsSendRequest,
    db: Session = Depends(get_db),
    admin: models.User = Depends(require_admin_auth),
):
    to_phone = req.to_phone
    if req.user_id is not None:
        user = db.get(models.User, req.user_id)
        if not user:
            raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")
        if not user.phone:
            raise HTTPException(status_code=400, detail="이 회원은 연락처가 없습니다.")
        to_phone = user.phone
    try:
        row = sms_outbox.enqueue_sms(db, to_phone, req.body, source="admin", user_id=req.user_id, admin_id=admin.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    await _sms_changed()
    return _sms_response(db, row)


@app.get("/api/admin/sms", response_model=List[schemas.SmsOutboxResponse])
def admin_list_sms(
    limit: int = Query(50, ge=1, le=200),
    user_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    query = db.query(models.SmsOutbox)
    if user_id is not None:
        query = query.filter(models.SmsOutbox.user_id == user_id)
    rows = query.order_by(models.SmsOutbox.id.desc()).limit(limit).all()
    return [_sms_response(db, r) for r in rows]


@app.get("/api/admin/sms/senders", response_model=List[schemas.SmsSenderStatus])
def admin_list_sms_senders(
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    devices = db.query(models.SmsSenderDevice).order_by(models.SmsSenderDevice.last_seen_at.desc()).all()
    return [
        schemas.SmsSenderStatus(
            device_id=d.device_id, device_name=d.device_name, last_seen_at=d.last_seen_at,
            online=sms_outbox.sender_is_online(d),
        )
        for d in devices
    ]


@app.delete("/api/admin/sms/senders/{device_id}")
async def admin_delete_sms_sender(
    device_id: str,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """발송 기기를 목록에서 뺀다 - 그 기기에서 "이 기기에서 문자 발송"을 끄면 admin.js가 부르고, 더는 안 쓰는
    기기를 관리자가 직접 지울 때도 쓴다. 끊김 알림(sms_sender_watch) 대상에서도 빠진다. 다시 켜면 첫 폴링에서
    다시 생긴다."""
    dev = db.get(models.SmsSenderDevice, device_id)
    if dev:
        db.delete(dev)
        db.commit()
    await notify_admins(["sms"])
    return {"success": True}


@app.post("/api/admin/sms/{sms_id}/cancel", response_model=schemas.SmsOutboxResponse)
async def admin_cancel_sms(
    sms_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    row = db.get(models.SmsOutbox, sms_id)
    if not row:
        raise HTTPException(status_code=404, detail="문자를 찾을 수 없습니다.")
    if row.status != "QUEUED":
        raise HTTPException(status_code=400, detail="대기 중인 문자만 취소할 수 있습니다.")
    row.status = "CANCELED"
    db.commit()
    db.refresh(row)
    await _sms_changed()
    return _sms_response(db, row)


@app.post("/api/admin/sms/{sms_id}/retry", response_model=schemas.SmsOutboxResponse)
async def admin_retry_sms(
    sms_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    row = db.get(models.SmsOutbox, sms_id)
    if not row:
        raise HTTPException(status_code=404, detail="문자를 찾을 수 없습니다.")
    if row.status not in ("FAILED", "CANCELED"):
        raise HTTPException(status_code=400, detail="실패하거나 취소된 문자만 다시 보낼 수 있습니다.")
    if row.source == "activation":
        raise HTTPException(status_code=400, detail="인증번호 문자는 다시 보낼 수 없습니다. 회원이 앱에서 다시 받아야 합니다.")
    # 새 행으로 다시 넣는다 - 원래 건의 실패 기록은 그대로 남긴다.
    new_row = sms_outbox.enqueue_sms(db, row.to_phone, row.body, source=row.source, user_id=row.user_id, admin_id=_admin.id)
    await _sms_changed()
    return _sms_response(db, new_row)


@app.post("/api/admin/sms/claim", response_model=List[schemas.SmsClaimItem])
def admin_claim_sms(
    req: schemas.SmsClaimRequest,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 APK 전용 - 보낼 문자를 가져간다(QUEUED → SENDING). 빈 목록이어도 발송 기기
    하트비트(last_seen_at)는 갱신된다."""
    if not req.device_id.strip():
        raise HTTPException(status_code=400, detail="device_id가 필요합니다.")
    rows = sms_outbox.claim_messages(db, req.device_id.strip(), req.device_name, req.limit)
    return [schemas.SmsClaimItem(id=r.id, to_phone=r.to_phone, body=r.body) for r in rows]


@app.post("/api/admin/sms/{sms_id}/result", response_model=schemas.SmsOutboxResponse)
async def admin_report_sms_result(
    sms_id: int,
    req: schemas.SmsResultRequest,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 APK 전용 - 발송 결과 보고(SENDING → SENT/FAILED)."""
    try:
        row = sms_outbox.report_result(db, sms_id, req.device_id.strip(), req.success, req.error)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    await _sms_changed()
    return _sms_response(db, row)


@app.get("/api/admin/stats/summary", response_model=schemas.StatsSummaryResponse)
def get_stats_summary(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """관리자 대시보드 통계 요약 - 회원수/집계 카운트 5개 + 기간별(오늘/이번주/이번달)
    집계 6개, 요청당 쿼리 11개짜리 무거운 엔드포인트인데 어떤 관리자가 봐도 같은 값이라
    20초 TTL로 캐시한다(#부하테스트). 결제/충전/차감 시 bust()로 즉시 무효화."""
    cached = stats_cache.get(ADMIN_STATS_CACHE_KEY)
    if cached is not None:
        return cached

    from sqlalchemy import func

    total_users = db.query(models.User).filter(models.User.role == "USER").count()
    total_balance = db.query(func.coalesce(func.sum(models.User.credit_balance), 0)).filter(models.User.role == "USER").scalar()
    users_with_balance = db.query(models.User).filter(
        models.User.role == "USER", models.User.credit_balance > 0
    ).count()
    active_users = db.query(models.User).filter(
        models.User.role == "USER", models.User.status == "ACTIVE"
    ).count()
    pending_deposit_count = db.query(models.BankTransaction).filter(models.BankTransaction.status == "PENDING").count()
    error_deposit_count = db.query(models.BankTransaction).filter(models.BankTransaction.status == "ERROR").count()

    period_starts = _kst_period_starts_utc()

    result = schemas.StatsSummaryResponse(
        total_users=total_users,
        total_balance=total_balance,
        users_with_balance=users_with_balance,
        active_users=active_users,
        pending_deposit_count=pending_deposit_count,
        error_deposit_count=error_deposit_count,
        today=_stats_period_for(db, period_starts["today"]),
        this_week=_stats_period_for(db, period_starts["this_week"]),
        this_month=_stats_period_for(db, period_starts["this_month"]),
    )
    stats_cache.set(ADMIN_STATS_CACHE_KEY, result)
    return result

@app.get("/api/users/me/stats/summary", response_model=schemas.UserStatsSummaryResponse)
def get_my_stats_summary(db: Session = Depends(get_db), user: models.User = Depends(require_user_auth)):
    """로그인한 본인의 오늘/이번달 충전액·결제액 - 유저 앱 홈 화면 기간 통계 블록
    (admin.js의 selectHomeStatsPeriod와 동일한 UX를 유저 쪽에 이식, #redesign).
    요청당 집계 쿼리 4개라 20초 TTL로 캐시(#부하테스트) - 본인이 결제/충전하면 즉시 bust()."""
    cache_key = _user_stats_cache_key(user.id)
    cached = stats_cache.get(cache_key)
    if cached is not None:
        return cached

    period_starts = _kst_period_starts_utc()
    result = schemas.UserStatsSummaryResponse(
        # 가족이면 함께 쓰는 잔액(대표자) 기준 - 가족 모두의 충전·결제
        today=_stats_period_for(db, period_starts["today"], user_id=family.wallet_id(user)),
        this_month=_stats_period_for(db, period_starts["this_month"], user_id=family.wallet_id(user)),
    )
    stats_cache.set(cache_key, result)
    return result

# ================= 실시간 알림 (WebSocket) =================
# 브라우저 WebSocket API는 커스텀 헤더를 못 보내므로, 기존 Bearer 토큰을 쿼리 파라미터로
# 받아 기존 verify_admin_token/verify_user_token으로 그대로 검증한다.

WS_PING_INTERVAL = 20  # seconds
# 키오스크 "온라인" 판정 TTL - 마지막 하트비트(last_seen_at)가 이 시간 안쪽이면 온라인으로
# 본다. 하트비트 주기(WS_PING_INTERVAL)의 3배라 ping 2회 연속 유실까지는 견딘다.
KIOSK_ONLINE_TTL_SECONDS = WS_PING_INTERVAL * 3

async def _ws_keepalive_loop(websocket: WebSocket, on_tick=None, on_message=None):
    """클라이언트는 먼저 말을 걸어오지 않으므로 receive_text()만 기다리면 이동통신망/공유기의
    유휴 NAT 타임아웃에 걸려 연결이 양쪽 모르게 끊길 수 있다(특히 휴대폰으로 접속하는 사용자
    앱에서 "실시간 반영이 안 된다"로 나타남, #18). 일정 주기로 ping을 보내 트래픽을 유지하고,
    전송 실패 시 예외를 던져 죽은 연결을 즉시 정리한다.

    on_tick(선택, async): 루프가 한 바퀴 돌 때마다(대략 WS_PING_INTERVAL 주기) 호출된다.
    on_message(선택, async): 클라이언트가 텍스트 프레임을 보내오면 그 원문(str)으로 호출된다.
    키오스크가 이 둘로 포그라운드 여부를 알리고 last_seen_at 하트비트를 남긴다
    (admin_list_kiosks의 _kiosk_is_online 참고)."""
    while True:
        try:
            raw = await asyncio.wait_for(websocket.receive_text(), timeout=WS_PING_INTERVAL)
        except asyncio.TimeoutError:
            await websocket.send_json({"type": "ping"})
        else:
            if on_message is not None:
                await on_message(raw)
        if on_tick is not None:
            await on_tick()

@app.websocket("/ws/admin")
async def ws_admin(websocket: WebSocket, token: str = Query(...), db: Session = Depends(get_db)):
    admin = admin_auth.resolve_token(db, token)
    # 인증 조회만 하고 세션을 바로 돌려준다 - 소켓이 살아 있는 내내 "idle in transaction"으로
    # users 읽기 잠금을 쥐고 있으면, 다음 기동 워커의 마이그레이션 ALTER TABLE users가 그 뒤에서
    # 기다리고 그 뒤로 모든 users 조회가 줄줄이 막힌다(2026-10-23 운영 장애).
    db.close()
    if not admin:
        await websocket.close(code=1008)
        return

    await manager.connect_admin(websocket)
    try:
        await _ws_keepalive_loop(websocket)
    except Exception:
        manager.disconnect_admin(websocket)

@app.websocket("/ws/user")
async def ws_user(websocket: WebSocket, token: str = Query(...), db: Session = Depends(get_db)):
    user_id = security.verify_user_token(token)
    user = db.query(models.User).filter(
        models.User.id == user_id, models.User.status == "ACTIVE",
    ).first() if user_id else None
    db.close()  # ws_admin과 같은 이유 - 소켓 수명 동안 users 잠금을 쥐지 않게
    if not user:
        await websocket.close(code=1008)
        return

    await manager.connect_user(user.id, websocket)
    try:
        await _ws_keepalive_loop(websocket)
    except Exception:
        manager.disconnect_user(user.id, websocket)

@app.websocket("/ws/kiosk")
async def ws_kiosk(websocket: WebSocket, device_uuid: str = Query(...), db: Session = Depends(get_db)):
    # 키오스크 메인 화면은 로그인이 없는 공개 화면이므로(GET /api/kiosk/device/{device_uuid}와
    # 동일한 신뢰 모델) 토큰 검증 없이 device_uuid로만 그룹을 식별한다.
    await manager.connect_kiosk(device_uuid, websocket)
    # 관리자 키오스크 화면의 "온라인 상태/마지막 접속"(#redesign). uvicorn 워커가 4개라
    # manager.kiosk_sockets(프로세스 로컬)로는 그 소켓을 가진 워커가 admin 요청을 처리할
    # 때만 online으로 보인다 - 그래서 온라인 판정을 워커에 무관한 last_seen_at 신선도로
    # 옮겼다(admin_list_kiosks의 _kiosk_is_online). 접속 즉시 한 번 찍어 바로 온라인으로
    # 뜨게 하고, 이후로는 _ws_keepalive_loop가 WS_PING_INTERVAL마다 on_tick으로 갱신한다.
    #
    # 단, "키오스크 화면이 실제로 떠 있을 때"만 온라인이다. 모바일 PWA가 백그라운드로 가면
    # (화면 꺼짐/다른 앱 전환) 소켓은 한동안 살아 있어 하트비트만으로는 계속 온라인처럼
    # 보이므로, 클라이언트(kiosk.js)가 {"type":"visibility","hidden":true/false}를 보내오면
    # 그때 하트비트를 멈추거나(백그라운드) 되살린다(포그라운드). 백그라운드 전환 시엔
    # last_seen_at을 TTL 밖으로 밀어 즉시 오프라인으로 표기되게 한다.
    foreground = {"v": True}
    _touch_kiosk_last_seen(db, device_uuid)
    await notify_admins(["stats"])

    async def _on_tick():
        if foreground["v"]:
            _touch_kiosk_last_seen(db, device_uuid)

    async def _on_message(raw: str):
        try:
            data = json.loads(raw)
        except (ValueError, TypeError):
            return
        if not isinstance(data, dict):
            return
        if data.get("type") == "state":
            _save_kiosk_remote_state(db, device_uuid, data)
            return
        if data.get("type") == "battery":
            changed, alert = _save_kiosk_battery(db, device_uuid, data.get("level"), data.get("charging"))
            if changed:
                await notify_admins(["stats"])  # 충전기 연결/해제·10% 단위 변화만 바로 알림(나머지는 30초 폴링)
            if alert:
                title, body, kid = alert
                try:
                    await run_in_threadpool(lambda: send_push_to_admins(db, title, body, category="kiosk", entity_id=kid))
                except Exception as e:
                    print(f"kiosk battery push error: {e}")
                await notify_admins_alert(title, body, category="kiosk", entity_id=kid)
            return
        if data.get("type") != "visibility":
            return
        new_fg = not bool(data.get("hidden"))
        if new_fg == foreground["v"]:
            return
        foreground["v"] = new_fg
        if new_fg:
            _touch_kiosk_last_seen(db, device_uuid)
        else:
            _expire_kiosk_last_seen(db, device_uuid)
        await notify_admins(["stats"])

    try:
        await _ws_keepalive_loop(websocket, on_tick=_on_tick, on_message=_on_message)
    except Exception:
        manager.disconnect_kiosk(device_uuid, websocket)
        # 연결이 끊긴 시점은 굳이 다시 찍지 않는다 - 마지막 하트비트(최대 WS_PING_INTERVAL
        # 이전)가 곧 "마지막 접속"이고, _kiosk_is_online의 TTL이 지나면 자동으로 offline이 된다.
        await notify_admins(["stats"])

# ================= KIOSK DEVICE PERSISTENCE APIS =================

def _touch_kiosk_last_seen(db: Session, device_uuid: str):
    """ws_kiosk 연결/해제 시점마다 KioskDevice.last_seen_at을 갱신한다. WS 실패로 이 커밋
    자체가 죽어도 소켓 정리(manager.disconnect_kiosk)는 이미 끝난 뒤라 온라인 판정에는
    영향이 없다 - 실패해도 조용히 넘어간다(#redesign, 관리자 키오스크 화면 마지막 접속)."""
    try:
        db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).update(
            {"last_seen_at": datetime.datetime.utcnow()}
        )
        db.commit()
    except Exception:
        db.rollback()

KIOSK_BATTERY_ALERT_LEVELS = (50, 25)  # 이 값 이하로 떨어질 때 관리자 알림(2026-12-14 사용자 요청)
KIOSK_BATTERY_ALERT_RESET_MARGIN = 5  # 기준 + 5%p 넘게 올라가야 그 기준을 다시 알린다(49↔51 왔다갔다 핑퐁 방지)


def _kiosk_battery_alert_text(name: str, threshold: int, level: int, charging: bool):
    if threshold <= 25:
        title = "키오스크 배터리 부족"
        tail = "충전기를 연결했는데도 줄고 있어요. 충전기·케이블을 확인해 주세요." if charging \
            else "곧 꺼질 수 있으니 충전기를 연결해 주세요."
    else:
        title = "키오스크 배터리 50% 이하"
        tail = "충전기를 연결했는데도 줄고 있어요. 충전기·케이블을 확인해 주세요." if charging \
            else "충전기를 연결해 주세요."
    return title, f"{name} 배터리가 {level}%예요. {tail}"


def _save_kiosk_battery(db: Session, device_uuid: str, level, charging):
    """키오스크가 보낸 배터리 상태 저장(2026-12-14). (changed, alert)를 돌려준다.
    changed: 충전기 연결 상태나 10% 단위 구간이 바뀜(관리자 화면에 바로 갱신 신호).
    alert: 50%/25% 이하로 새로 떨어졌으면 (제목, 내용, 키오스크 id), 아니면 None.
    알림 상태는 battery_alert_level(이미 알린 가장 낮은 기준)로 한 번씩만 - 기준 + 5%p 넘게 오르면 풀린다.
    처음 받은 값(이전 값 없음)은 알리지 않고 상태만 맞춘다(배포 직후 이미 낮던 키오스크가 한꺼번에 울리지 않게)."""
    try:
        level = int(level)
    except (TypeError, ValueError):
        return False, None
    if not 0 <= level <= 100:
        return False, None
    charging = bool(charging)
    try:
        device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()
        if not device:
            return False, None
        prev_level, prev_charging = device.battery_level, device.battery_charging
        alerted = device.battery_alert_level
        # 다시 충분히 오른 기준은 풀어 준다.
        while alerted is not None and level > alerted + KIOSK_BATTERY_ALERT_RESET_MARGIN:
            higher = [t for t in KIOSK_BATTERY_ALERT_LEVELS if t > alerted]
            alerted = min(higher) if higher else None
        crossed = [t for t in KIOSK_BATTERY_ALERT_LEVELS if level <= t and (alerted is None or t < alerted)]
        alert = None
        if crossed:
            threshold = min(crossed)
            alerted = threshold
            if prev_level is not None:
                alert = (*_kiosk_battery_alert_text(device.device_name or f"키오스크 {device.id}",
                                                    threshold, level, charging), device.id)
        device.battery_level = level
        device.battery_charging = charging
        device.battery_updated_at = datetime.datetime.utcnow()
        device.battery_alert_level = alerted
        db.commit()
        changed = prev_charging != charging or prev_level is None or prev_level // 10 != level // 10
        return changed, alert
    except Exception:
        db.rollback()
        return False, None

def _save_kiosk_remote_state(db: Session, device_uuid: str, data: dict):
    """원격 조작 화면 버튼 모양용 키오스크 상태(2026-12-15) - 정해진 불리언 필드만 저장."""
    state = {k: (None if data.get(k) is None else bool(data.get(k)))
             for k in ("nfc", "qr", "pin_supported", "pinned", "screen_off")}
    try:
        db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).update(
            {"remote_state": json.dumps(state), "remote_state_at": datetime.datetime.utcnow()})
        db.commit()
    except Exception:
        db.rollback()


def _expire_kiosk_last_seen(db: Session, device_uuid: str):
    """키오스크 화면이 백그라운드로 갔을 때 호출 - last_seen_at을 온라인 TTL 밖으로 밀어
    _kiosk_is_online이 곧바로 False가 되게 한다(하트비트만 멈추면 최대 TTL(60초)만큼
    온라인으로 남아버림). 값 자체는 대략 "방금 전"이라 "마지막 접속" 표시도 크게 안 틀어진다."""
    try:
        stale = datetime.datetime.utcnow() - datetime.timedelta(seconds=KIOSK_ONLINE_TTL_SECONDS + 5)
        db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).update(
            {"last_seen_at": stale}
        )
        db.commit()
    except Exception:
        db.rollback()

def _kiosk_is_online_at(last_seen_at) -> bool:
    """last_seen_at(naive UTC) 신선도로 온라인 여부를 판단한다. uvicorn 워커가 4개(Dockerfile)라
    manager.kiosk_sockets(프로세스 로컬)로는 그 소켓을 가진 워커에 요청이 걸릴 때만 online으로
    보여서(4에 1꼴), 워커에 무관한 DB 타임스탬프로 옮겼다. 키오스크 WS는 _ws_keepalive_loop의
    on_tick이 포그라운드일 때 WS_PING_INTERVAL마다 갱신하므로 KIOSK_ONLINE_TTL_SECONDS
    안쪽이면 살아있다고 본다."""
    if not last_seen_at:
        return False
    return (datetime.datetime.utcnow() - last_seen_at).total_seconds() < KIOSK_ONLINE_TTL_SECONDS

def _kiosk_is_online(device: models.KioskDevice) -> bool:
    return _kiosk_is_online_at(device.last_seen_at)

def _next_kiosk_name(db: Session) -> str:
    """이름을 정하지 않고 등록되는 단말기에 "키오스크 1", "키오스크 2"... 처럼 겹치지 않는
    이름을 순서대로 붙여준다. 기존 이름 중 빈 번호를 찾아 채운다(중간 번호가 삭제로
    비어도 그 번호부터 다시 채움)."""
    existing_names = {name for (name,) in db.query(models.KioskDevice.device_name).all() if name}
    n = 1
    while f"키오스크 {n}" in existing_names:
        n += 1
    return f"키오스크 {n}"

@app.post("/api/kiosk/device/sync")
def sync_kiosk_device(req: dict = Body(...), db: Session = Depends(get_db)):
    """단말기 접속 시 UUID 자동 프로비저닝 및 가맹점/기본결제 설정 동기화 API"""
    device_uuid = req.get("device_uuid")
    device_name = req.get("device_name")
    merchant_id_val = req.get("merchant_id")
    assigned_products = req.get("assigned_products")
    def_prod_id = req.get("default_product_id")
    def_qty = req.get("default_quantity", 1) or 1
    allow_camera_concurrent = req.get("allow_camera_reader_concurrent", False)

    device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()

    # 기본 가맹점 획득
    default_merchant = db.query(models.Merchant).first()
    if not default_merchant:
        default_merchant = models.Merchant(
            merchant_name="소망 복지 결제 무인 가맹점",
            biz_number="123-45-67890"
        )
        db.add(default_merchant)
        db.commit()
        db.refresh(default_merchant)

    m_id = merchant_id_val or default_merchant.id
    assigned_json = json.dumps(assigned_products) if assigned_products is not None else None

    if not device:
        # 신규 키오스크 단말기 자동 등록 (Auto Provisioning)
        device = models.KioskDevice(
            device_uuid=device_uuid,
            device_name=device_name or _next_kiosk_name(db),
            merchant_id=m_id,
            assigned_products=assigned_json,
            default_product_id=def_prod_id,
            default_quantity=def_qty,
            allow_camera_reader_concurrent=allow_camera_concurrent
        )
        db.add(device)
    else:
        # 기존 단말기 설정 갱신
        device.merchant_id = m_id
        if device_name:
            device.device_name = device_name
        if assigned_json is not None:
            device.assigned_products = assigned_json
        if def_prod_id is not None:
            device.default_product_id = def_prod_id
        if def_qty is not None:
            device.default_quantity = def_qty
        device.allow_camera_reader_concurrent = allow_camera_concurrent

    db.commit()
    db.refresh(device)

    assigned_list = json.loads(device.assigned_products) if device.assigned_products else []
    return {
        "id": device.id,
        "device_uuid": device.device_uuid,
        "device_name": device.device_name,
        "merchant_id": device.merchant_id,
        "assigned_products": assigned_list,
        "default_product_id": device.default_product_id,
        "default_quantity": device.default_quantity,
        "allow_camera_reader_concurrent": device.allow_camera_reader_concurrent,
        "is_active": device.is_active,
        "updated_at": device.updated_at
    }

@app.get("/api/kiosk/device/{device_uuid}")
def get_kiosk_device(device_uuid: str, db: Session = Depends(get_db)):
    """단말기 고유 UUID로 이전 설정 복원 API"""
    device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()
    if not device:
        return {
            "device_uuid": device_uuid,
            "device_name": "무인 결제 단말기",
            "assigned_products": [],
            "default_product_id": None,
            "default_quantity": 1,
            "allow_camera_reader_concurrent": False,
            "is_active": False,
            "screensaver_enabled": False,
            "screensaver_idle_sec": 180,
            "screensaver_slide_sec": 10,
            "screensaver_item_ids": None,
            "night_off_enabled": False,
            "night_off_start": "22:00",
            "night_off_end": "07:00",
        }

    assigned_list = json.loads(device.assigned_products) if device.assigned_products else []
    return {
        "device_uuid": device.device_uuid,
        "device_name": device.device_name,
        "assigned_products": assigned_list,
        "default_product_id": device.default_product_id,
        "default_quantity": device.default_quantity,
        "allow_camera_reader_concurrent": device.allow_camera_reader_concurrent,
        "is_active": device.is_active,
        "screensaver_enabled": bool(device.screensaver_enabled),
        "screensaver_idle_sec": device.screensaver_idle_sec,
        "screensaver_slide_sec": device.screensaver_slide_sec,
        "screensaver_item_ids": screensaver.parse_item_ids(device.screensaver_item_ids),
        "night_off_enabled": bool(device.night_off_enabled),
        "night_off_start": device.night_off_start or "22:00",
        "night_off_end": device.night_off_end or "07:00",
        "updated_at": device.updated_at
    }

@app.get("/api/kiosk/history", response_model=schemas.KioskPaymentHistoryPage)
def get_kiosk_history(
    device_uuid: str,
    before: Optional[str] = None,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    """단말기 화면 '최근 결제 내역' 패널용 - 새로고침/앱 재시작으로 화면이 초기화돼도
    (기존엔 kiosk.js의 메모리 배열이라 휘발성이었음) 서버에 남아있는 이력을 다시 불러온다.
    get_kiosk_device와 동일한 신뢰 모델(device_uuid만으로 조회, 별도 인증 없음)."""
    device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()
    if not device:
        return schemas.KioskPaymentHistoryPage(items=[], next_cursor=None)
    return get_kiosk_payment_history_page(db, device.id, _parse_history_cursor(before), min(limit, 100))

class KioskRegisterRequest(schemas.BaseModel):
    device_uuid: str
    device_name: Optional[str] = None
    pin: str

@app.post("/api/kiosk/device/register")
def register_kiosk_device(req: KioskRegisterRequest, request: Request, db: Session = Depends(get_db)):
    """미등록 키오스크 단말기를 관리자 PIN으로 활성화한다. 등록 전에는 결제를 포함한 모든
    키오스크 기능이 프론트엔드(kiosk.js)에서 차단되고 이 화면만 노출된다 - PIN 인증 로직은
    verify_admin_auth와 동일한 시도횟수 제한을 공유한다."""
    client_ip = request.client.host if request.client else "unknown"
    if not security.register_pin_attempt(client_ip):
        raise HTTPException(status_code=429, detail="PIN 시도 횟수를 초과했습니다. 5분 후 다시 시도해 주세요.")

    if not hmac.compare_digest(req.pin, security.ADMIN_PIN):
        raise HTTPException(status_code=401, detail="PIN 번호가 올바르지 않습니다.")

    security.clear_pin_attempts(client_ip)

    device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == req.device_uuid).first()
    if not device:
        default_merchant = db.query(models.Merchant).first()
        if not default_merchant:
            default_merchant = models.Merchant(
                merchant_name="소망 복지 결제 무인 가맹점",
                biz_number="123-45-67890"
            )
            db.add(default_merchant)
            db.commit()
            db.refresh(default_merchant)

        device = models.KioskDevice(
            device_uuid=req.device_uuid,
            device_name=req.device_name or _next_kiosk_name(db),
            merchant_id=default_merchant.id,
            is_active=True,
        )
        db.add(device)
    else:
        device.is_active = True
        if req.device_name:
            device.device_name = req.device_name

    db.commit()
    db.refresh(device)

    return {"success": True, "device_name": device.device_name}

# ================= 관리자 - 키오스크 관리 =================
# 메뉴별 매출 집계는 PaymentLineItem(이 기능 도입 이후의 결제 건)만 대상으로 한다 -
# product_details는 자유 텍스트라 소급 집계가 불가능하다.

def _kiosk_sales_for(db: Session, device_id: int, start_utc: Optional[datetime.datetime] = None):
    from sqlalchemy import func

    query = db.query(
        models.PaymentLineItem.product_id,
        models.PaymentLineItem.product_name,
        func.sum(models.PaymentLineItem.quantity),
        func.sum(models.PaymentLineItem.subtotal),
    ).join(
        models.PaymentTransaction, models.PaymentTransaction.id == models.PaymentLineItem.payment_transaction_id
    ).filter(
        models.PaymentTransaction.kiosk_device_id == device_id,
        models.PaymentTransaction.status == "SUCCESS",
    )
    if start_utc:
        query = query.filter(models.PaymentTransaction.created_at >= start_utc)
    rows = query.group_by(models.PaymentLineItem.product_id, models.PaymentLineItem.product_name).all()
    return [
        schemas.KioskProductSales(product_id=pid, product_name=name, quantity=int(qty), amount=int(amount))
        for pid, name, qty, amount in rows
    ]

@app.get("/api/admin/kiosks", response_model=List[schemas.AdminKioskResponse])
def admin_list_kiosks(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    devices = db.query(models.KioskDevice).order_by(models.KioskDevice.id.asc()).all()
    period_starts = _kst_period_starts_utc()

    result = []
    for device in devices:
        merchant = db.query(models.Merchant).filter(models.Merchant.id == device.merchant_id).first() if device.merchant_id else None
        assigned_list = json.loads(device.assigned_products) if device.assigned_products else []
        result.append(schemas.AdminKioskResponse(
            id=device.id,
            device_uuid=device.device_uuid,
            device_name=device.device_name,
            merchant_id=device.merchant_id,
            merchant_name=merchant.merchant_name if merchant else None,
            assigned_products=assigned_list,
            default_product_id=device.default_product_id,
            default_quantity=device.default_quantity,
            updated_at=device.updated_at,
            is_online=_kiosk_is_online(device),
            last_seen_at=device.last_seen_at,
            admin_auth_mode=admin_auth.kiosk_configured_mode(device),
            admin_auth_effective=admin_auth.kiosk_effective_mode(db, device),
            battery_level=device.battery_level,
            battery_charging=device.battery_charging,
            battery_updated_at=device.battery_updated_at,
            remote_host=device.remote_host,
            screensaver_enabled=bool(device.screensaver_enabled),
            screensaver_idle_sec=device.screensaver_idle_sec,
            screensaver_slide_sec=device.screensaver_slide_sec,
            screensaver_item_ids=screensaver.parse_item_ids(device.screensaver_item_ids),
            night_off_enabled=bool(device.night_off_enabled),
            night_off_start=device.night_off_start or "22:00",
            night_off_end=device.night_off_end or "07:00",
            sales=schemas.KioskSalesSummary(
                today=_kiosk_sales_for(db, device.id, period_starts["today"]),
                this_week=_kiosk_sales_for(db, device.id, period_starts["this_week"]),
                this_month=_kiosk_sales_for(db, device.id, period_starts["this_month"]),
                all_time=_kiosk_sales_for(db, device.id),
            ),
        ))
    return result

@app.get("/api/admin/kiosks/status", response_model=List[schemas.AdminKioskStatus])
def admin_list_kiosk_statuses(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """온라인 점만 빠르게 갱신하는 경량 목록. admin_list_kiosks는 단말기당 매출 집계 쿼리가
    4개씩 붙어 무거워서(#부하), admin.js의 30초 폴링과 "stats" 실시간 갱신은 이 엔드포인트만
    쓴다 - kiosk_devices 한 테이블만 훑는다."""
    rows = db.query(
        models.KioskDevice.id,
        models.KioskDevice.device_uuid,
        models.KioskDevice.last_seen_at,
        models.KioskDevice.battery_level,
        models.KioskDevice.battery_charging,
        models.KioskDevice.battery_updated_at,
    ).order_by(models.KioskDevice.id.asc()).all()
    return [
        schemas.AdminKioskStatus(
            id=row.id,
            device_uuid=row.device_uuid,
            is_online=_kiosk_is_online_at(row.last_seen_at),
            last_seen_at=row.last_seen_at,
            battery_level=row.battery_level,
            battery_charging=row.battery_charging,
            battery_updated_at=row.battery_updated_at,
        )
        for row in rows
    ]

@app.get("/api/admin/payments/recent", response_model=schemas.KioskPaymentHistoryPage)
def admin_recent_payments(
    limit: int = 3,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 홈 "최근 결제" - 모든 키오스크의 성공 결제 최신순(키오스크 상세 이력과 같은 소스)."""
    return get_kiosk_payment_history_page(db, None, None, max(1, min(limit, 20)))

@app.get("/api/admin/kiosks/{device_id}/history", response_model=schemas.KioskPaymentHistoryPage)
def admin_get_kiosk_history(
    device_id: int,
    before: Optional[str] = None,
    limit: int = 20,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 키오스크 상세 화면의 결제 이력 탭 - 키오스크 화면과 동일한 소스(get_kiosk_payment_history_page)를
    공유해 양쪽이 항상 같은 결과를 보게 한다."""
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")
    return get_kiosk_payment_history_page(db, device_id, _parse_history_cursor(before), min(limit, 100))

@app.put("/api/admin/kiosks/{device_id}")
async def admin_update_kiosk(
    device_id: int,
    req: schemas.KioskUpdateRequest,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """관리자 화면에서 키오스크에 노출할 메뉴(assigned_products) 및 기본 결제 설정을 변경한다."""
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")

    if req.device_name is not None:
        device.device_name = req.device_name
    if req.assigned_products is not None:
        device.assigned_products = json.dumps(req.assigned_products)
    # default_product_id는 매번 admin.js가 현재 선택값을 통째로 보내는 필드라("기본 결제
    # 없음"을 고르면 null로 보냄) is not None으로 걸러내면 null을 못 받아 기존 값을 못 지웠다.
    if "default_product_id" in req.model_fields_set:
        device.default_product_id = req.default_product_id
    if req.default_quantity is not None:
        device.default_quantity = req.default_quantity
    if req.admin_auth_mode is not None:
        if req.admin_auth_mode not in admin_auth.METHODS:
            raise HTTPException(status_code=400, detail="방식은 pin 또는 account만 가능합니다.")
        device.admin_auth_mode = req.admin_auth_mode
    if req.remote_host is not None:
        host = req.remote_host.strip()
        if host:
            try:
                ok = ipaddress.ip_address(host) in ipaddress.ip_network("100.64.0.0/10")
            except ValueError:
                ok = False
            if not ok:
                raise HTTPException(status_code=400, detail="원격 조작 주소는 Tailscale IP(100.x.x.x)만 넣을 수 있어요.")
        device.remote_host = host or None

    screensaver_changed = False
    if req.screensaver_enabled is not None:
        device.screensaver_enabled = bool(req.screensaver_enabled)
        screensaver_changed = True
    if req.screensaver_idle_sec is not None:
        if req.screensaver_idle_sec < 15 or req.screensaver_idle_sec > 3600:
            raise HTTPException(status_code=400, detail="대기 시간은 15초~3600초 사이여야 합니다.")
        device.screensaver_idle_sec = req.screensaver_idle_sec
        screensaver_changed = True
    if req.screensaver_slide_sec is not None:
        if req.screensaver_slide_sec < 3 or req.screensaver_slide_sec > 120:
            raise HTTPException(status_code=400, detail="슬라이드 전환 간격은 3초~120초 사이여야 합니다.")
        device.screensaver_slide_sec = req.screensaver_slide_sec
        screensaver_changed = True
    if "screensaver_item_ids" in req.model_fields_set:
        if req.screensaver_item_ids is None:
            device.screensaver_item_ids = None
        else:
            seen_ids = []
            for raw_id in req.screensaver_item_ids:
                if raw_id not in seen_ids:
                    seen_ids.append(int(raw_id))
            device.screensaver_item_ids = json.dumps(seen_ids)
        screensaver_changed = True
    if req.night_off_enabled is not None:
        device.night_off_enabled = bool(req.night_off_enabled)
        screensaver_changed = True
    if req.night_off_start is not None:
        device.night_off_start = screensaver.validate_hhmm(req.night_off_start, "야간 화면 끄기 시작 시각")
        screensaver_changed = True
    if req.night_off_end is not None:
        device.night_off_end = screensaver.validate_hhmm(req.night_off_end, "야간 화면 끄기 종료 시각")
        screensaver_changed = True

    db.commit()
    db.refresh(device)
    await notify_admins(["stats"])
    await notify_kiosk(device.device_uuid, ["menu", "screensaver"] if screensaver_changed else ["menu"])
    return {"success": True, "message": "키오스크 설정을 저장했습니다."}

KIOSK_REMOTE_URL = os.getenv("KIOSK_REMOTE_URL", "").strip()
KIOSK_REMOTE_SECRET = os.getenv("KIOSK_REMOTE_SECRET", "").strip()


@app.post("/api/admin/kiosks/{device_id}/remote-session")
def admin_kiosk_remote_session(
    device_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """키오스크 원격 조작(2026-12-15) - dev 인스턴스 중계(tools/kiosk-remote/relay.py)에 붙을 1분짜리 1회용 접속권.
    중계는 같은 비밀키(KIOSK_REMOTE_SECRET)로 서명을 확인하고 remote_host(Tailscale IP)로만 붙는다."""
    if not KIOSK_REMOTE_URL or not KIOSK_REMOTE_SECRET:
        raise HTTPException(status_code=503, detail="원격 조작이 설정되지 않았어요(서버 설정 필요).")
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")
    if not device.remote_host:
        raise HTTPException(status_code=400, detail="이 키오스크에 원격 조작 주소(Tailscale IP)를 먼저 넣어 주세요.")
    payload = json.dumps({
        "k": device.id, "h": device.remote_host, "exp": int(time.time()) + 60,
        "n": secrets.token_hex(12), "u": getattr(_admin, "name", None) or "admin",
    }, separators=(",", ":")).encode()
    sig = hmac.new(KIOSK_REMOTE_SECRET.encode(), payload, hashlib.sha256).digest()
    b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
    print(f"kiosk remote session: kiosk={device.id} host={device.remote_host} by={getattr(_admin, 'id', None)}")
    return {"url": KIOSK_REMOTE_URL, "ticket": f"{b64(payload)}.{b64(sig)}", "kiosk_name": device.device_name}


KIOSK_REMOTE_COMMANDS = {"nfc", "qr", "reload", "pin", "settings", "screen_off", "screen_on", "screensaver_on", "screensaver_off"}


@app.post("/api/admin/kiosks/{device_id}/command")
async def admin_kiosk_command(
    device_id: int,
    body: dict = Body(...),
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """원격 조작 화면 아래 키오스크 버튼(2026-12-15) - 앱바 버튼과 같은 동작을 그 키오스크에서 실행."""
    cmd = str(body.get("cmd", ""))
    if cmd not in KIOSK_REMOTE_COMMANDS:
        raise HTTPException(status_code=400, detail="알 수 없는 명령이에요.")
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")
    await notify_kiosk_command(device.device_uuid, cmd)
    return {"success": True}


@app.get("/api/admin/kiosks/{device_id}/remote-state")
def admin_kiosk_remote_state(
    device_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")
    try:
        state = json.loads(device.remote_state) if device.remote_state else None
    except ValueError:
        state = None
    return {"state": state, "is_online": _kiosk_is_online(device)}


@app.delete("/api/admin/kiosks/{device_id}")
async def admin_delete_kiosk(
    device_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """등록된 키오스크 단말기를 삭제한다. 과거 결제 이력(payment_transactions)은 device_id 참조만
    끊어질 뿐 그대로 남는다 - kiosk_devices를 참조하는 FK 제약이 없어 안전하게 지울 수 있다."""
    device = db.query(models.KioskDevice).filter(models.KioskDevice.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="키오스크를 찾을 수 없습니다.")

    device_uuid_to_notify = device.device_uuid
    db.delete(device)
    db.commit()
    await notify_admins(["stats"])
    await notify_kiosk(device_uuid_to_notify, ["menu"])
    return {"success": True, "message": "키오스크를 삭제했습니다."}


# ============ 월페이퍼 (사진/영상 슬라이드쇼 & 야간 절전) ============

@app.get("/api/kiosk/screensaver", response_model=schemas.KioskScreensaverConfigResponse)
def get_kiosk_screensaver_config(device_uuid: Optional[str] = None, db: Session = Depends(get_db)):
    """키오스크가 대기 후 재생할 월페이퍼 설정과 오늘(KST) 기준 유효한 콘텐츠 목록을 반환한다."""
    device = None
    if device_uuid:
        device = db.query(models.KioskDevice).filter(models.KioskDevice.device_uuid == device_uuid).first()
    items = screensaver.list_active_kiosk_items(db, device)
    return schemas.KioskScreensaverConfigResponse(
        enabled=bool(device.screensaver_enabled) if device else False,
        idle_sec=device.screensaver_idle_sec if device else 180,
        slide_sec=device.screensaver_slide_sec if device else 10,
        night_off_enabled=bool(device.night_off_enabled) if device else False,
        night_off_start=(device.night_off_start or "22:00") if device else "22:00",
        night_off_end=(device.night_off_end or "07:00") if device else "07:00",
        items=[schemas.ScreensaverItemResponse(**screensaver.serialize_item(it)) for it in items],
    )


@app.get("/api/screensaver/media/{filename}")
def stream_screensaver_media(filename: str, request: Request, db: Session = Depends(get_db)):
    """월페이퍼 사진/영상/썸네일 파일 스트리밍 (RFC 7233 HTTP 206 Range 지원)."""
    path = screensaver.safe_media_path(filename)
    item = (
        db.query(models.ScreensaverItem)
        .filter((models.ScreensaverItem.file_name == filename) | (models.ScreensaverItem.thumb_name == filename))
        .first()
    )
    if item and item.thumb_name == filename:
        media_type = screensaver._guess_mime_from_path(path)
    elif item:
        media_type = item.mime_type
    else:
        media_type = screensaver._guess_mime_from_path(path)
    return screensaver.build_media_response(path, media_type, request.headers.get("range"))


@app.get("/api/admin/screensaver/items", response_model=List[schemas.ScreensaverItemResponse])
def admin_list_screensaver_items(db: Session = Depends(get_db), _admin: models.User = Depends(require_admin_auth)):
    """관리자 공용 월페이퍼 콘텐츠 목록 (정렬 순서대로)."""
    items = (
        db.query(models.ScreensaverItem)
        .order_by(models.ScreensaverItem.sort_order.is_(None), models.ScreensaverItem.sort_order, models.ScreensaverItem.id)
        .all()
    )
    return [schemas.ScreensaverItemResponse(**screensaver.serialize_item(it)) for it in items]


@app.post("/api/admin/screensaver/items", response_model=schemas.ScreensaverItemResponse)
async def admin_upload_screensaver_item(
    file: UploadFile = File(...),
    thumb: Optional[UploadFile] = File(None),
    title: Optional[str] = Form(None),
    duration_sec: Optional[int] = Form(None),
    starts_at: Optional[str] = Form(None),
    ends_at: Optional[str] = Form(None),
    is_active: bool = Form(True),
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """월페이퍼 사진/영상 업로드 (파일은 backend/data/screensaver/에 스트리밍 저장)."""
    media_type, mime_type, ext, max_bytes = screensaver.detect_media_upload(file)
    clean_starts = screensaver.validate_date_str(starts_at)
    clean_ends = screensaver.validate_date_str(ends_at)
    screensaver.validate_date_range(clean_starts, clean_ends)

    if duration_sec is not None and (duration_sec < 3 or duration_sec > 600):
        raise HTTPException(status_code=400, detail="표시 시간은 3초~600초 사이여야 합니다.")

    raw_stem = os.path.splitext(os.path.basename(file.filename or ""))[0].strip()
    clean_title = ((title or "").strip() or raw_stem or "월페이퍼")[:120]

    file_name = screensaver.new_unique_filename(ext)
    file_dest = screensaver.ensure_storage_dir() / file_name
    too_large_msg = (
        "이미지 파일은 20MB 이하만 올릴 수 있습니다."
        if media_type == "image"
        else "영상 파일은 100MB 이하만 올릴 수 있습니다."
    )
    file_size = await screensaver.save_upload_to_disk(file, file_dest, max_bytes, too_large_msg)

    thumb_name = None
    if thumb is not None and (thumb.filename or "").strip():
        try:
            thumb_ext = screensaver.detect_thumb_ext(thumb)
            thumb_name = screensaver.new_unique_filename(thumb_ext, prefix="thumb_")
            thumb_dest = screensaver.ensure_storage_dir() / thumb_name
            await screensaver.save_upload_to_disk(
                thumb, thumb_dest, screensaver.MAX_THUMB_BYTES, "썸네일은 2MB 이하만 가능합니다."
            )
        except Exception:
            screensaver.delete_item_files(file_name, thumb_name)
            raise

    try:
        last = db.query(func.max(models.ScreensaverItem.sort_order)).scalar() or 0
        item = models.ScreensaverItem(
            title=clean_title,
            media_type=media_type,
            file_name=file_name,
            thumb_name=thumb_name,
            mime_type=mime_type,
            file_size=file_size,
            duration_sec=duration_sec,
            sort_order=last + 1,
            is_active=bool(is_active),
            starts_at=clean_starts,
            ends_at=clean_ends,
        )
        db.add(item)
        db.commit()
        db.refresh(item)
    except Exception:
        db.rollback()
        screensaver.delete_item_files(file_name, thumb_name)
        raise

    await notify_admins(["screensaver"])
    await notify_all_kiosks(["screensaver"])
    return schemas.ScreensaverItemResponse(**screensaver.serialize_item(item))


@app.put("/api/admin/screensaver/items/order")
async def admin_reorder_screensaver_items(
    req: schemas.ScreensaverOrderRequest,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    """드래그 순서대로 sort_order를 1부터 다시 매긴다 (/{item_id}보다 먼저 등록)."""
    order = {iid: idx + 1 for idx, iid in enumerate(req.item_ids)}
    rest = len(order) + 1
    rows = (
        db.query(models.ScreensaverItem)
        .order_by(models.ScreensaverItem.sort_order.is_(None), models.ScreensaverItem.sort_order, models.ScreensaverItem.id)
        .all()
    )
    for row in rows:
        if row.id in order:
            row.sort_order = order[row.id]
        else:
            row.sort_order = rest
            rest += 1
    db.commit()
    await notify_admins(["screensaver"])
    await notify_all_kiosks(["screensaver"])
    return {"success": True}


@app.put("/api/admin/screensaver/items/{item_id}", response_model=schemas.ScreensaverItemResponse)
async def admin_update_screensaver_item(
    item_id: int,
    req: schemas.ScreensaverItemUpdate,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    item = db.query(models.ScreensaverItem).filter(models.ScreensaverItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="월페이퍼 항목을 찾을 수 없습니다.")

    if req.title is not None:
        cleaned = req.title.strip()
        if not cleaned:
            raise HTTPException(status_code=400, detail="제목을 입력하세요.")
        item.title = cleaned[:120]
    if "duration_sec" in req.model_fields_set:
        if req.duration_sec is None:
            item.duration_sec = None
        else:
            if req.duration_sec < 3 or req.duration_sec > 600:
                raise HTTPException(status_code=400, detail="표시 시간은 3초~600초 사이여야 합니다.")
            item.duration_sec = req.duration_sec
    if req.is_active is not None:
        item.is_active = bool(req.is_active)
    if "starts_at" in req.model_fields_set:
        item.starts_at = screensaver.validate_date_str(req.starts_at)
    if "ends_at" in req.model_fields_set:
        item.ends_at = screensaver.validate_date_str(req.ends_at)
    screensaver.validate_date_range(item.starts_at, item.ends_at)

    db.commit()
    db.refresh(item)
    await notify_admins(["screensaver"])
    await notify_all_kiosks(["screensaver"])
    return schemas.ScreensaverItemResponse(**screensaver.serialize_item(item))


@app.delete("/api/admin/screensaver/items/{item_id}")
async def admin_delete_screensaver_item(
    item_id: int,
    db: Session = Depends(get_db),
    _admin: models.User = Depends(require_admin_auth),
):
    item = db.query(models.ScreensaverItem).filter(models.ScreensaverItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="월페이퍼 항목을 찾을 수 없습니다.")

    file_name = item.file_name
    thumb_name = item.thumb_name
    db.delete(item)
    screensaver.scrub_deleted_item_from_kiosks(db, item_id)
    db.commit()
    screensaver.delete_item_files(file_name, thumb_name)

    await notify_admins(["screensaver", "stats"])
    await notify_all_kiosks(["screensaver"])
    return {"success": True, "message": "월페이퍼 콘텐츠를 삭제했습니다."}
