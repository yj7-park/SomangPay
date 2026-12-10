import re
from typing import Optional

from sqlalchemy import func, or_
from sqlalchemy.orm import Session
from app import models

# 회원 본인이 "본인 입금 아님"으로 돌려보낸 건(main.DEPOSIT_DENY_MEMO_PREFIX)은 비활성 분류에서 뺀다 -
# 그건 그 회원 입금이 아니라는 뜻이라 오류로 남아 관리자가 봐야 한다.
_DENY_MEMO_PREFIX = "회원이 본인 입금 아님"
# 예전(비활성 입금 상태가 생기기 전) 자동 매칭이 남긴 메모 - 비활성 분류로 옮길 때 지운다.
_LEGACY_INACTIVE_MEMO_PREFIX = "비활성 회원("


_SUFFIX = re.compile(r"[A-Z]")

# 외국인(로마자) 이름(2026-12-10): 회원 이름은 "Tola Sisay Hirpa"처럼 띄어 쓰고 대소문자가 섞였는데, 은행 문자 입금자명은
# "TOLASISAY"처럼 띄어쓰기 없이 대문자이고 길면 뒤가 잘린다. 입금자명이 로마자(한글 없음)면 공백·기호를 빼고 대문자로 맞춘 뒤
# 같거나, 회원 이름이 입금자명으로 시작하면(잘림, 입금자명 6자 이상일 때만 - 너무 짧으면 엉뚱한 사람과 겹침) 같은 사람으로 본다.
_LATIN_PREFIX_MIN = 6


def is_latin_name(name: str) -> bool:
    n = name or ""
    return bool(re.search(r"[A-Za-z]{2}", n)) and not re.search(r"[가-힣]", n)


def latin_key(name: str) -> str:
    return re.sub(r"[^A-Z]", "", (name or "").upper())


def latin_name_matches(member_name: str, depositor_name: str) -> bool:
    m, d = latin_key(member_name), latin_key(depositor_name)
    if not m or not d:
        return False
    return m == d or (len(d) >= _LATIN_PREFIX_MIN and m.startswith(d))


def name_matches(member_name: str, depositor_name: str) -> bool:
    """입금자명과 회원 이름이 같은 사람으로 볼 만한지 - 이름이 그대로 같거나, 회원 이름이 입금자명 +
    동명이인 구분 꼬리 한 글자(A~Z, 예: 홍길동B)일 때. 은행 입금자명엔 그 꼬리가 없다.
    입금자명이 로마자면 latin_name_matches(띄어쓰기·대소문자 무시, 뒤 잘림 허용)."""
    m = (member_name or "").strip()
    d = (depositor_name or "").strip()
    if not m or not d:
        return False
    if is_latin_name(d) and latin_name_matches(m, d):
        return True
    return m == d or (len(m) == len(d) + 1 and m.startswith(d) and bool(_SUFFIX.fullmatch(m[-1])))


def _is_exact(member_name: str, depositor_name: str) -> bool:
    m, d = (member_name or "").strip(), (depositor_name or "").strip()
    if m == d:
        return True
    return is_latin_name(d) and latin_key(m) == latin_key(d)


def pick_owner(candidates, depositor_name: str):
    """이름 규칙에 맞는 후보(각각 .name/.status가 있는 객체) 중 입금 주인을 고른다(2026-12-06 사용자 결정).

    충전 대상은 활성 회원뿐이라 **활성 회원끼리만** 본다 - 이름이 그대로 같은 활성 회원이 한 명이면 그 회원,
    아니면 이름 규칙(꼬리 A~Z 포함)에 맞는 활성 회원이 한 명일 때 그 회원, 여럿이면 None(관리자가 지정).
    비활성 이지원B가 있어도 활성 이지원 한 명이면 이지원에게 붙는다.
    활성 후보가 아예 없을 때만 예전 규칙(상태 무관 딱 한 명)으로 비활성(→ INACTIVE로 둠)/정지(→ ERROR) 회원을 돌려준다."""
    d = (depositor_name or "").strip()
    hits = [u for u in candidates if name_matches(u.name, d)]
    active = [u for u in hits if u.status == "ACTIVE"]
    if active:
        exact = [u for u in active if _is_exact(u.name, d)]
        if len(exact) == 1:
            return exact[0]
        return active[0] if len(active) == 1 else None
    return hits[0] if len(hits) == 1 else None


def find_depositor_match(db: Session, depositor_name: str) -> Optional["models.User"]:
    """입금자명으로 입금 주인 회원을 찾는다(pick_owner 규칙). 못 정하면 None."""
    d = (depositor_name or "").strip()
    if not d:
        return None
    return pick_owner(_candidate_rows(db, d), d)


def _candidate_rows(db: Session, d: str):
    """후보만 좁히는 1차 필터(이름 그대로 또는 한 글자 더) - 꼬리가 A~Z인지는 name_matches가 본다.
    로마자 입금자명이면 공백 뺀 대문자 이름이 입금자명(공백 뺀 대문자)으로 시작하는 회원도 후보."""
    like = d.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "_"
    conds = [models.User.name == d, models.User.name.like(like, escape="!")]
    key = latin_key(d) if is_latin_name(d) else ""
    if key:
        conds.append(func.upper(func.replace(models.User.name, " ", "")).like(key + "%"))
    return db.query(models.User).filter(or_(*conds)).all()


def match_new_deposit(db: Session, txn: "models.BankTransaction") -> None:
    """새로 등록된 계좌 입금 건을 입금자명으로 등록 회원과 자동 매칭한다(find_depositor_match -
    이름 그대로 또는 꼬리 A~Z가 붙은 회원이 딱 한 명일 때). 활성 회원이면 PENDING(회원이 앱에서
    확정), 없거나 여러 명이면 ERROR로 남겨 관리자가 처리한다.

    비활성(INACTIVE) 회원이면 INACTIVE(#inactive) - 아직 이 시스템을 안 쓰는 회원이
    현장에서 바로 쓰려고 낸 입금이라 충전하지도, 오류로 알리지도 않고 그대로 둔다(나중에
    활성화해도 되살리지 않음). 정지(SUSPENDED) 회원은 ERROR로 관리자가 확인한다."""
    user = find_depositor_match(db, txn.depositor_name)
    if user and user.status == "ACTIVE":
        txn.matched_user_id = user.id
        txn.status = "PENDING"
    elif user and user.status == "INACTIVE":
        txn.matched_user_id = user.id
        txn.status = "INACTIVE"
    else:
        txn.status = "ERROR"
        if user:
            txn.resolution_memo = f"정지 회원({user.name}) 입금 - 확인 필요"
        else:
            txn.resolution_memo = no_match_memo(db, txn.depositor_name)


def no_match_memo(db: Session, depositor_name: str) -> str:
    """자동 매칭 못 한 이유 - 충전함 상세에서 왜 오류인지 바로 보이게(2026-12-06)."""
    d = (depositor_name or "").strip()
    rows = _candidate_rows(db, d) if d else []
    active = [u.name for u in rows if name_matches(u.name, d) and u.status == "ACTIVE"]
    if len(active) > 1:
        return f"동명이인 {len(active)}명 ({', '.join(sorted(active))}) - 회원을 골라 주세요"
    return "이름이 같은 회원 없음 - 회원을 골라 주세요"


def park_inactive_deposits(db: Session, user: Optional["models.User"] = None) -> int:
    """비활성 회원과 매칭되는 미처리(PENDING/ERROR) 입금을 INACTIVE로 옮긴다(#inactive).
    user를 주면 그 회원 것만, 없으면 비활성 회원 전체(기동 시 한 번 - 교적 명단을 넣기 전에
    들어와 오류로 쌓여 있던 입금 정리). 회원을 비활성으로 바꿀 때도 부른다. 다시 돌려도 안전.
    커밋은 호출한 쪽이 한다. 옮긴 건수를 돌려준다."""
    db.flush()  # SessionLocal은 autoflush=False - 방금 바꾼 user.status가 아래 조회에 보이게
    q = db.query(models.User).filter(models.User.status == "INACTIVE")
    if user is not None:
        q = q.filter(models.User.id == user.id)
    inactive = q.all()
    if not inactive:
        return 0
    by_id = {u.id: u for u in inactive}
    # 매칭 안 된 입금은 pick_owner 규칙으로 찾는다 - 이름이 맞는 활성 회원이 있으면 그 입금은 비활성
    # 회원 것으로 보지 않는다(활성 회원 기준 매칭, 2026-12-06).
    all_users = db.query(models.User.id, models.User.name, models.User.status).all()

    def unique_owner(depositor_name: str) -> Optional["models.User"]:
        owner = pick_owner(all_users, depositor_name)
        return by_id.get(owner.id) if owner is not None else None

    moved = 0
    txns = db.query(models.BankTransaction).filter(models.BankTransaction.status.in_(["PENDING", "ERROR"])).all()
    for t in txns:
        memo = t.resolution_memo or ""
        if memo.startswith(_DENY_MEMO_PREFIX):
            continue
        owner = by_id.get(t.matched_user_id) if t.matched_user_id else unique_owner(t.depositor_name)
        if owner is None:
            continue
        t.status = "INACTIVE"
        t.matched_user_id = owner.id
        if memo.startswith(_LEGACY_INACTIVE_MEMO_PREFIX):
            t.resolution_memo = None
        moved += 1
    return moved
