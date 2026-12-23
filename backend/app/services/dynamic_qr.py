"""매번 바뀌는 결제 QR(2026-12-07, #dynamic-qr).

고정 QR(회원마다 UUID 하나)은 캡처/촬영으로 도용될 수 있어 폐기했다. 회원 앱은 로그인한 기기마다 비밀키
(user_qr_keys)를 한 번 받아 두고, 30초 칸(step = unix초 // 30)마다 HMAC으로 코드를 계산해 QR을 그린다 -
은행 OTP와 같은 원리라 인터넷이 끊겨도 계속 바뀐다. 휴대폰 시계 오차는 앱이 서버 시각과의 차이를 저장해
보정하고, 서버는 지난 2칸 ~ 다음 1칸까지 받아 준다.

QR 내용: "SP1.<키 id>.<step>.<코드 10자>" (코드 = HMAC-SHA256(secret, "<키 id>.<step>")의 base32 앞 10자,
대문자 - 키오스크/리더가 대소문자를 바꿔도 되게 비교는 대문자로).

재사용 방지: 결제/키오스크 관리자 인증에 성공하면 그 키의 last_step을 그 칸으로 올리고, last_step 이하 칸은
다시 받지 않는다(조건부 UPDATE라 동시에 두 키오스크에 비춰도 한 번만). 그래서 결제 직후 앱은 다음 칸
(step+1) 코드를 미리 그린다. 관리자 앱 회원 검색은 읽기만 하므로 소비하지 않는다.

키는 회원당 최대 MAX_KEYS개(새로 받으면 가장 오래 안 쓴 것부터 폐기). 로그아웃·비밀번호 변경·관리자 "QR 초기화"·
정지/비활성 때 폐기한다.
"""
import base64
import datetime
import hashlib
import hmac
import re
import secrets
import time
from typing import Optional, Tuple

from sqlalchemy.orm import Session

from app import models

STEP_SECONDS = 30
PAST_STEPS = 2      # 지난 60초까지(화면에 막 바뀐 직전 코드 + 시계 오차)
FUTURE_STEPS = 1    # 다음 30초(결제 직후 앱이 미리 그리는 다음 칸 + 시계 오차)
CODE_LEN = 10
MAX_KEYS = 3
PREFIX = "SP1"

_PAYLOAD = re.compile(r"^SP1\.(\d{1,10})\.(\d{1,12})\.([A-Z2-7]{%d})$" % CODE_LEN)


class QrError(Exception):
    def __init__(self, message: str, code: str):
        super().__init__(message)
        self.message = message
        self.code = code


def now_step() -> int:
    return int(time.time()) // STEP_SECONDS


def is_dynamic(raw: str) -> bool:
    return (raw or "").strip().upper().startswith(PREFIX + ".")


def make_code(secret: str, key_id: int, step: int) -> str:
    mac = hmac.new(bytes.fromhex(secret), f"{key_id}.{step}".encode(), hashlib.sha256).digest()
    return base64.b32encode(mac).decode()[:CODE_LEN]


def issue_key(db: Session, user: models.User) -> models.UserQrKey:
    """이 기기용 새 키. 회원당 MAX_KEYS개를 넘으면 가장 오래 안 쓴 것(마지막 결제, 없으면 발급 시각)부터 폐기.

    예전엔 발급 순서로 폐기해서, 다른 기기에서 키를 하나 받는 순간 한 번도 안 쓴 키 둘은 남고 휴대폰 NFC(HCE)
    결제에 매일 쓰던 키가 폐기됐다(2026-12-24 식당 키오스크 "QR을 읽을 수 없어요").
    """
    now = datetime.datetime.utcnow()
    active = (
        db.query(models.UserQrKey)
        .filter(models.UserQrKey.user_id == user.id, models.UserQrKey.revoked_at.is_(None))
        .all()
    )
    active.sort(key=lambda k: (k.last_used_at or k.created_at or datetime.datetime.min, k.id), reverse=True)
    for old in active[MAX_KEYS - 1:]:
        old.revoked_at = now
    key = models.UserQrKey(user_id=user.id, secret=secrets.token_hex(32), last_step=0, created_at=now)
    db.add(key)
    db.commit()
    db.refresh(key)
    return key


def key_valid(db: Session, user: models.User, key_id: int) -> bool:
    key = db.get(models.UserQrKey, key_id)
    return bool(key and key.user_id == user.id and key.revoked_at is None)


def revoke_all(db: Session, user_id: int, commit: bool = True) -> int:
    n = (
        db.query(models.UserQrKey)
        .filter(models.UserQrKey.user_id == user_id, models.UserQrKey.revoked_at.is_(None))
        .update({"revoked_at": datetime.datetime.utcnow()}, synchronize_session=False)
    )
    if commit:
        db.commit()
    return n


def revoke_key(db: Session, user_id: int, key_id: int) -> None:
    db.query(models.UserQrKey).filter(
        models.UserQrKey.id == key_id, models.UserQrKey.user_id == user_id, models.UserQrKey.revoked_at.is_(None),
    ).update({"revoked_at": datetime.datetime.utcnow()}, synchronize_session=False)
    db.commit()


def resolve(db: Session, raw: str) -> Tuple[models.UserQrKey, int]:
    """QR 내용을 검증해 (키, step)을 돌려준다. 소비는 하지 않는다(consume 따로)."""
    m = _PAYLOAD.match((raw or "").strip().upper())
    if not m:
        raise QrError("인식할 수 없는 QR이에요. 소망페이 앱의 QR 결제 화면을 비춰 주세요.", "invalid")
    key_id, step, code = int(m.group(1)), int(m.group(2)), m.group(3)
    key = db.get(models.UserQrKey, key_id)
    if not key or key.revoked_at is not None:
        raise QrError("더 이상 쓸 수 없는 QR이에요. 앱을 다시 열어 새 QR을 비춰 주세요.", "revoked")
    if not hmac.compare_digest(make_code(key.secret, key.id, step), code):
        raise QrError("인식할 수 없는 QR이에요. 소망페이 앱의 QR 결제 화면을 비춰 주세요.", "invalid")
    cur = now_step()
    if step < cur - PAST_STEPS or step > cur + FUTURE_STEPS:
        raise QrError("QR 시간이 지났어요. 화면의 새 QR을 비춰 주세요.", "expired")
    # 같은 칸 QR을 여러 번 써도 된다(2026-12-12 사용자 결정) - 시간 칸만 맞으면 받는다. 30초 안 같은 회원 반복 결제는
    # 결제 쪽 "추가 결제?" 확인(UC-08)이 따로 막는다.
    return key, step


def consume(db: Session, key: models.UserQrKey, step: int) -> None:
    """성공한 결제/인증에 쓴 칸과 시각을 기록만 한다(커밋은 호출하는 쪽 트랜잭션과 함께). 재사용은 막지 않는다
    (2026-12-12 사용자 결정 - 예전엔 last_step 이하 칸을 "이미 사용한 QR"로 거절했다)."""
    db.query(models.UserQrKey).filter(models.UserQrKey.id == key.id).update(
        {
            "last_step": max(key.last_step or 0, step),
            "last_used_at": datetime.datetime.utcnow(),
        },
        synchronize_session=False,
    )
