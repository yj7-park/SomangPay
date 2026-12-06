"""가족(2026-12-06) - 대표자 한 명의 잔액을 가족 구성원이 함께 쓴다.

- users.family_head_id: 구성원이면 대표자 id. 대표자는 NULL. 한 사람은 한 가족에만, 구성원은 다른 사람을
  초대할 수 없고(대표자만), 대표자는 다른 가족의 구성원이 될 수 없다.
- 돈은 대표자 credit_balance 하나에만 있다. 구성원의 결제·충전·관리자 직권 충전/차감은 전부 대표자 잔액에서
  오가고(lock_wallet), 기록에는 wallet_user_id(결제/입금)나 대표자 user_id(DepositHistory)로 남는다.
  구성원 가격은 구성원 본인 회원 유형(시니어/어린이/일반)으로 매긴다.
- 합류할 때 구성원 잔액이 있으면 대표자에게 옮기고(FAMILY_TRANSFER 기록 두 줄), 빠질 때 돈은 대표자에게 남는다.
- 합류하면 비활성(INACTIVE) 구성원도 활성이 된다 - 휴대폰 없는 아이도 카드/QR로 결제할 수 있게.

초대: 대표자가 이름 + 생년월일을 적으면 명단에서 한 명을 찾는다(이름은 동명이인 꼬리 A~Z 허용).
- 찾았고 휴대폰 번호가 있으면 그 번호로 인증번호 문자 → 대표자가 입력하면 등록(PENDING_CODE).
- 번호가 없거나, 못 찾거나 여러 명이면 관리자 요청(PENDING_ADMIN) → 관리자가 대상을 골라 승인/거절.
관리자는 인증 없이 직권으로 묶기/빼기/대표자 바꾸기를 할 수 있다(main.py /api/admin/family/*).
"""
import datetime
import hashlib
import hmac
import re
import secrets
from typing import List, Optional, Tuple

from sqlalchemy.orm import Session

from app import models, security
from app.services import sms_outbox

CODE_TTL_SECONDS = 10 * 60  # 문자가 늦게 갈 수 있고 대표자에게 전달할 시간도 필요해 넉넉히
MAX_VERIFY_ATTEMPTS = 5
MAX_INVITES_PER_DAY = 10
MAX_MEMBERS = 20


class FamilyError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _now() -> datetime.datetime:
    return datetime.datetime.utcnow()


def _code_hash(invite_id: int, code: str) -> str:
    return hmac.new(security.ADMIN_SECRET_KEY, f"family:{invite_id}:{code}".encode(), hashlib.sha256).hexdigest()


# ---------------- 잔액 ----------------

def wallet_id(user: models.User) -> int:
    return user.family_head_id or user.id


def lock_wallet(db: Session, user: models.User) -> models.User:
    """잔액을 바꿀 회원 row(가족이면 대표자)를 FOR UPDATE로 잠가 최신 값으로 돌려준다."""
    w = (
        db.query(models.User)
        .filter(models.User.id == wallet_id(user))
        .populate_existing()
        .with_for_update()
        .first()
    )
    return w or user


def members_of(db: Session, head_id: int) -> List[models.User]:
    # 연장자가 위로(2026-12-07 사용자 요청) - 생년월일 없는 사람은 맨 아래, 같으면 이름순
    return db.query(models.User).filter(models.User.family_head_id == head_id).order_by(
        models.User.birth_date.is_(None), models.User.birth_date, models.User.name).all()


def family_user_ids(db: Session, user: models.User) -> List[int]:
    wid = wallet_id(user)
    return [wid] + [m.id for m in members_of(db, wid)]


def is_head(db: Session, user: models.User) -> bool:
    return user.family_head_id is None and db.query(models.User.id).filter(models.User.family_head_id == user.id).first() is not None


def _person(u: models.User) -> dict:
    return {
        "id": u.id, "name": u.name, "user_type": u.user_type, "status": u.status,
        "birth_date": u.birth_date.isoformat() if u.birth_date else None,
        "has_phone": bool(u.phone),
    }


def _invite_dict(db: Session, inv: models.FamilyInvite) -> dict:
    target = db.get(models.User, inv.target_user_id) if inv.target_user_id else None
    head = db.get(models.User, inv.head_id)
    return {
        "id": inv.id, "status": inv.status, "name": inv.name,
        "birth_date": inv.birth_date.isoformat() if inv.birth_date else None,
        "head_id": inv.head_id, "head_name": head.name if head else None,
        "target_user_id": inv.target_user_id, "target_name": target.name if target else None,
        "target_phone_masked": _mask(target.phone) if target and target.phone else None,
        "memo": inv.memo,
        "created_at": inv.created_at.isoformat() + "Z" if inv.created_at else None,
    }


def _mask(phone: str) -> str:
    p = re.sub(r"\D", "", phone or "")
    return f"{p[:3]}-****-{p[-4:]}" if len(p) >= 8 else "****"


def summary(db: Session, user: models.User) -> dict:
    """회원 앱/관리자 회원 상세의 가족 카드."""
    if user.family_head_id:
        head = db.get(models.User, user.family_head_id)
        role = "member"
    else:
        head = user
        role = "head" if is_head(db, user) else "none"
    members = members_of(db, head.id) if head else []
    invites = []
    if role != "member":
        invites = [
            _invite_dict(db, i) for i in db.query(models.FamilyInvite).filter(
                models.FamilyInvite.head_id == user.id,
                models.FamilyInvite.status.in_(["PENDING_CODE", "PENDING_ADMIN"]),
            ).order_by(models.FamilyInvite.id.desc()).all()
        ]
    return {
        "role": role,
        "head": _person(head) if head else None,
        "members": [_person(m) for m in members],
        "wallet_balance": head.credit_balance if head else user.credit_balance,
        "pending_invites": invites,
    }


# ---------------- 묶기 / 빼기 ----------------

def check_linkable(db: Session, head: models.User, member: models.User) -> None:
    if head.id == member.id:
        raise FamilyError("본인은 가족으로 등록할 수 없어요.")
    if head.role == "ADMIN" or member.role == "ADMIN":
        raise FamilyError("관리자 계정은 가족으로 묶을 수 없어요.")
    if head.family_head_id:
        raise FamilyError(f"{head.name}님은 이미 다른 가족의 구성원이라 대표자가 될 수 없어요.")
    if head.status != "ACTIVE":
        raise FamilyError(f"{head.name}님이 활성 회원이 아니에요.")
    if member.status == "SUSPENDED":
        raise FamilyError(f"{member.name}님은 이용이 정지된 회원이에요.")
    if member.family_head_id == head.id:
        raise FamilyError(f"{member.name}님은 이미 가족으로 등록돼 있어요.")
    if member.family_head_id:
        raise FamilyError(f"{member.name}님은 이미 다른 가족에 등록돼 있어요.")
    if is_head(db, member):
        raise FamilyError(f"{member.name}님은 이미 다른 가족의 대표자예요.")
    if len(members_of(db, head.id)) >= MAX_MEMBERS:
        raise FamilyError(f"가족은 {MAX_MEMBERS}명까지 등록할 수 있어요.")


def _lock_pair(db: Session, a_id: int, b_id: int):
    rows = {
        u.id: u for u in db.query(models.User).filter(models.User.id.in_([a_id, b_id]))
        .order_by(models.User.id).populate_existing().with_for_update().all()
    }
    return rows[a_id], rows[b_id]


def _move_balance(db: Session, src: models.User, dst: models.User, src_memo: str, dst_memo: str, admin_id: Optional[int]) -> int:
    amount = src.credit_balance or 0
    if amount <= 0:
        return 0
    src.credit_balance = 0
    dst.credit_balance += amount
    db.add(models.DepositHistory(user_id=src.id, amount=-amount, deposit_type="FAMILY_TRANSFER",
                                 memo=src_memo, admin_id=admin_id, balance_after=0))
    db.add(models.DepositHistory(user_id=dst.id, amount=amount, deposit_type="FAMILY_TRANSFER",
                                 memo=dst_memo, admin_id=admin_id, balance_after=dst.credit_balance))
    return amount


def link(db: Session, head: models.User, member: models.User, admin_id: Optional[int] = None) -> models.User:
    """member를 head 가족으로 묶고 커밋한다. 잔액은 대표자에게 합친다."""
    check_linkable(db, head, member)
    head, member = _lock_pair(db, head.id, member.id)
    check_linkable(db, head, member)
    _move_balance(db, member, head,
                  f"가족 합류 - {head.name}님 잔액으로 옮김", f"가족 {member.name}님 잔액 합침", admin_id)
    member.family_head_id = head.id
    if member.status == "INACTIVE":
        member.status = "ACTIVE"  # 가족으로 등록되면 이용 시작(휴대폰 없는 아이도 카드/QR 결제)
    now = _now()
    db.query(models.FamilyInvite).filter(
        models.FamilyInvite.target_user_id == member.id,
        models.FamilyInvite.status.in_(["PENDING_CODE", "PENDING_ADMIN"]),
    ).update({"status": "CANCELED", "resolved_at": now}, synchronize_session=False)
    db.commit()
    db.refresh(member)
    return member


def unlink(db: Session, member: models.User, head_id: Optional[int] = None) -> None:
    """구성원을 가족에서 뺀다. 돈은 대표자에게 남는다. head_id를 주면 그 가족의 구성원일 때만."""
    if not member.family_head_id or (head_id is not None and member.family_head_id != head_id):
        raise FamilyError("이 가족의 구성원이 아니에요.", 404)
    member.family_head_id = None
    db.commit()


def make_head(db: Session, member: models.User, admin_id: Optional[int] = None) -> models.User:
    """구성원을 새 대표자로 - 잔액을 옮기고 옛 대표자와 다른 구성원은 새 대표자 밑으로."""
    if not member.family_head_id:
        raise FamilyError("가족 구성원이 아니에요.")
    old_head, member = _lock_pair(db, member.family_head_id, member.id)
    if member.status != "ACTIVE":
        raise FamilyError(f"{member.name}님이 활성 회원이 아니에요.")
    _move_balance(db, old_head, member,
                  f"가족 대표자 변경 - {member.name}님 잔액으로 옮김", f"가족 대표자 변경 - {old_head.name}님 잔액 합침", admin_id)
    db.query(models.User).filter(
        models.User.family_head_id == old_head.id, models.User.id != member.id,
    ).update({"family_head_id": member.id}, synchronize_session=False)
    member.family_head_id = None
    old_head.family_head_id = member.id
    db.query(models.FamilyInvite).filter(
        models.FamilyInvite.head_id == old_head.id,
        models.FamilyInvite.status.in_(["PENDING_CODE", "PENDING_ADMIN"]),
    ).update({"head_id": member.id}, synchronize_session=False)
    db.commit()
    db.refresh(member)
    return member


# ---------------- 초대 ----------------

def _base_name(name: str) -> str:
    """동명이인 꼬리 한 글자(홍길동A/B…)를 뗀 이름 - 초대하는 사람은 가족이 A인지 B인지 모를 수 있다."""
    name = (name or "").strip()
    return name[:-1] if len(name) > 1 and re.fullmatch(r"[A-Z]", name[-1]) else name


def find_targets(db: Session, name: str, birth_date: datetime.date) -> List[models.User]:
    """이름 + 생년월일로 명단에서 찾는다. 꼬리 글자는 양쪽 다 떼고 비교한다(홍길동 / 홍길동A로 적어도
    홍길동B를 찾음, 2026-12-06 사용자 요청). 같은 생년월일 동명이인이 둘 이상이면 여러 명이 나온다."""
    base = _base_name(name)
    rows = db.query(models.User).filter(
        models.User.birth_date == birth_date,
        models.User.role != "ADMIN",
        models.User.name.like(f"{base}%"),
    ).all()
    return [u for u in rows if _base_name(u.name) == base]


def create_invite(db: Session, head: models.User, name: str, birth_date: Optional[datetime.date]) -> Tuple[models.FamilyInvite, str]:
    """초대를 만든다. 돌려주는 kind: "code"(인증번호 문자 보냄) / "admin"(관리자 요청)."""
    name = (name or "").strip()
    if not name:
        raise FamilyError("가족 이름을 적어 주세요.")
    if not birth_date:
        raise FamilyError("가족 생년월일을 적어 주세요.")
    if head.family_head_id:
        raise FamilyError("가족 구성원은 초대할 수 없어요. 대표자에게 부탁해 주세요.")
    if head.status != "ACTIVE":
        raise FamilyError("활성 회원만 가족을 초대할 수 있어요.", 403)
    now = _now()
    day_count = db.query(models.FamilyInvite).filter(
        models.FamilyInvite.head_id == head.id,
        models.FamilyInvite.created_at >= now - datetime.timedelta(days=1),
    ).count()
    if day_count >= MAX_INVITES_PER_DAY:
        raise FamilyError("오늘은 초대를 너무 많이 했어요. 내일 다시 시도해 주세요.", 429)

    targets = find_targets(db, name, birth_date)
    if not targets:
        # 명단에 없는 사람은 등록하지 않는다(사용자 결정) - 관리자 요청도 만들지 않는다.
        raise FamilyError("교회 명단에서 찾지 못했어요. 이름과 생년월일을 다시 확인해 주세요.", 404)
    target = targets[0] if len(targets) == 1 else None
    if target is not None:
        check_linkable(db, head, target)

    if target is not None and target.phone:
        db.query(models.FamilyInvite).filter(
            models.FamilyInvite.head_id == head.id,
            models.FamilyInvite.target_user_id == target.id,
            models.FamilyInvite.status == "PENDING_CODE",
        ).update({"status": "CANCELED", "resolved_at": now}, synchronize_session=False)
        inv = models.FamilyInvite(head_id=head.id, target_user_id=target.id, name=name, birth_date=birth_date,
                                  status="PENDING_CODE", created_at=now)
        db.add(inv)
        db.flush()
        code = f"{secrets.randbelow(10 ** 6):06d}"
        inv.code_hash = _code_hash(inv.id, code)
        try:
            sms = sms_outbox.enqueue_sms(
                db, target.phone,
                f"[소망페이] {head.name}님이 회원님을 가족으로 등록하려고 해요. 함께 쓰기에 동의하시면 "
                f"인증번호 {code}를 {head.name}님께 알려 주세요.",
                source="family", user_id=target.id, commit=False,
            )
        except ValueError as e:
            db.rollback()
            raise FamilyError(str(e))
        db.flush()
        inv.sms_id = sms.id
        db.commit()
        db.refresh(inv)
        return inv, "code"

    existing = db.query(models.FamilyInvite).filter(
        models.FamilyInvite.head_id == head.id,
        models.FamilyInvite.name == name,
        models.FamilyInvite.birth_date == birth_date,
        models.FamilyInvite.status == "PENDING_ADMIN",
    ).first()
    if existing:
        return existing, "admin"
    if target is not None:
        memo = "휴대폰 번호가 없는 회원"
    else:
        memo = f"같은 이름·생년월일 회원이 {len(targets)}명 ({', '.join(u.name for u in targets)})"
    inv = models.FamilyInvite(head_id=head.id, target_user_id=target.id if target else None, name=name,
                              birth_date=birth_date, status="PENDING_ADMIN", memo=memo, created_at=now)
    db.add(inv)
    db.commit()
    db.refresh(inv)
    return inv, "admin"


def _get_own_invite(db: Session, head: models.User, invite_id: int) -> models.FamilyInvite:
    inv = db.get(models.FamilyInvite, invite_id)
    if not inv or inv.head_id != head.id:
        raise FamilyError("초대를 찾을 수 없어요.", 404)
    return inv


def verify_invite(db: Session, head: models.User, invite_id: int, code: str) -> models.User:
    inv = _get_own_invite(db, head, invite_id)
    if inv.status != "PENDING_CODE":
        raise FamilyError("이미 끝났거나 인증번호가 필요 없는 초대예요.")
    if (_now() - inv.created_at).total_seconds() > CODE_TTL_SECONDS:
        inv.status = "EXPIRED"
        inv.resolved_at = _now()
        db.commit()
        raise FamilyError("인증 시간이 지났어요. 다시 초대해 주세요.")
    if inv.attempts >= MAX_VERIFY_ATTEMPTS:
        raise FamilyError("인증번호를 여러 번 틀렸어요. 다시 초대해 주세요.")
    if not hmac.compare_digest(inv.code_hash or "", _code_hash(inv.id, (code or "").strip())):
        inv.attempts += 1
        db.commit()
        left = MAX_VERIFY_ATTEMPTS - inv.attempts
        raise FamilyError(f"인증번호가 맞지 않아요. ({left}번 남음)" if left > 0 else "인증번호를 여러 번 틀렸어요. 다시 초대해 주세요.")
    target = db.get(models.User, inv.target_user_id)
    if not target:
        raise FamilyError("초대한 회원을 찾을 수 없어요.", 404)
    member = link(db, head, target)
    inv = db.get(models.FamilyInvite, invite_id)
    inv.status = "APPROVED"
    inv.resolved_at = _now()
    db.commit()
    return member


def cancel_invite(db: Session, head: models.User, invite_id: int) -> None:
    inv = _get_own_invite(db, head, invite_id)
    if inv.status in ("PENDING_CODE", "PENDING_ADMIN"):
        inv.status = "CANCELED"
        inv.resolved_at = _now()
        db.commit()


# ---------------- 관리자 ----------------

def pending_admin_requests(db: Session) -> List[dict]:
    rows = db.query(models.FamilyInvite).filter(models.FamilyInvite.status == "PENDING_ADMIN") \
        .order_by(models.FamilyInvite.id).all()
    out = []
    for inv in rows:
        d = _invite_dict(db, inv)
        d["candidates"] = [_person(u) for u in find_targets(db, inv.name, inv.birth_date)] if inv.birth_date else []
        out.append(d)
    return out


def admin_approve(db: Session, invite_id: int, target_user_id: Optional[int], admin_id: int) -> models.User:
    inv = db.get(models.FamilyInvite, invite_id)
    if not inv or inv.status not in ("PENDING_ADMIN", "PENDING_CODE"):
        raise FamilyError("처리할 요청을 찾을 수 없어요.", 404)
    tid = target_user_id or inv.target_user_id
    if not tid:
        raise FamilyError("등록할 회원을 골라 주세요.")
    head = db.get(models.User, inv.head_id)
    target = db.get(models.User, tid)
    if not head or not target:
        raise FamilyError("회원을 찾을 수 없어요.", 404)
    member = link(db, head, target, admin_id)
    inv = db.get(models.FamilyInvite, invite_id)
    inv.status = "APPROVED"
    inv.target_user_id = tid
    inv.resolved_by_admin_id = admin_id
    inv.resolved_at = _now()
    db.commit()
    return member


def admin_reject(db: Session, invite_id: int, admin_id: int, memo: Optional[str] = None) -> None:
    inv = db.get(models.FamilyInvite, invite_id)
    if not inv or inv.status not in ("PENDING_ADMIN", "PENDING_CODE"):
        raise FamilyError("처리할 요청을 찾을 수 없어요.", 404)
    inv.status = "REJECTED"
    inv.resolved_by_admin_id = admin_id
    inv.resolved_at = _now()
    if memo:
        inv.memo = memo[:200]
    db.commit()
