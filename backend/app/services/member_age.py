"""회원 만 나이와 시니어/어린이 자동 판정.

생년월일(birth_date)이 있는 회원은 만 SENIOR_AGE세 이상이면 SENIOR, 태어난 해 기준 한국 나이
CHILD_KOREAN_AGE(8~13세, 초등학생 - 생일 지남과 무관)면 CHILD, 아니면 GENERAL로 맞춘다(2026-12-03:
시니어와 어린이는 같은 할인가 price_senior "시니어/어린이 가격"을 쓴다. 미취학 아동은 식권이 무료라 대상 아님). 생년월일이 없는 회원만 관리자가 고른 회원 유형을 그대로 쓴다. 나이 자체는 저장하지 않는다.

만 나이는 생일이 지나야 오르므로 main.py 유지보수 루프(_run_deposit_reminders)가 주기적으로
recompute_all을 돌려 생일이 지난 회원을 SENIOR로, 해가 바뀌어 14살이 된 회원을 GENERAL로 넘긴다. 관리자 회원 등록/수정과 명단 일괄
등록(tools/import_members.py)도 같은 apply/user_type_for를 쓴다.
"""
import datetime
from typing import Optional

from sqlalchemy.orm import Session

from app import models

SENIOR_AGE = 70
CHILD_KOREAN_AGE = (8, 13)  # 한국 나이(올해 - 태어난 해 + 1), 초등학생
DISCOUNT_TYPES = ("SENIOR", "CHILD")  # 키오스크에서 price_senior(시니어/어린이 가격)를 적용
TYPE_LABELS = {"SENIOR": "시니어", "CHILD": "어린이", "GENERAL": "일반"}


def type_label(user_type: Optional[str]) -> str:
    return TYPE_LABELS.get(user_type or "GENERAL", "일반")

KST = datetime.timezone(datetime.timedelta(hours=9))


def today_kst() -> datetime.date:
    return datetime.datetime.now(KST).date()


def age_of(birth_date: Optional[datetime.date], today: Optional[datetime.date] = None) -> Optional[int]:
    if not birth_date:
        return None
    today = today or today_kst()
    return today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))


def user_type_for(birth_date: Optional[datetime.date], today: Optional[datetime.date] = None) -> Optional[str]:
    """생년월일 기준 회원 유형. 생년월일이 없으면 None(판정 안 함)."""
    age = age_of(birth_date, today)
    if age is None:
        return None
    if age >= SENIOR_AGE:
        return "SENIOR"
    korean_age = (today or today_kst()).year - birth_date.year + 1
    if CHILD_KOREAN_AGE[0] <= korean_age <= CHILD_KOREAN_AGE[1]:
        return "CHILD"
    return "GENERAL"


def apply(user: models.User) -> None:
    t = user_type_for(user.birth_date)
    if t and user.role != "ADMIN":
        user.user_type = t


def recompute_all(db: Session) -> int:
    today = today_kst()
    changed = 0
    users = db.query(models.User).filter(models.User.birth_date.isnot(None), models.User.role != "ADMIN").all()
    for user in users:
        t = user_type_for(user.birth_date, today)
        if t and user.user_type != t:
            user.user_type = t
            changed += 1
    if changed:
        db.commit()
    return changed
