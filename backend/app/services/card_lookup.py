"""카드 식별자(NFC UID / QR 값)로 등록 카드를 찾는다.

키오스크 USB 리더(NFC-X, VendorHidUidReader)는 7바이트 UID 카드(NTAG215 스티커 등)를 앞 4바이트만
읽어 보낸다(2026-11-15 운영 확인: 관리자 앱 등록 04:EB:AA:13:D4:2A:81 → 키오스크 04:EB:AA:13). 그래서
정확히 맞는 카드가 없으면 두 방향으로 한 번 더 찾는다.

- 4바이트 UID가 들어왔을 때: 그 4바이트로 시작하는 7바이트 NFC 카드가 **딱 하나**일 때만 그 카드로 본다
  (둘 이상이면 어느 쪽인지 모르니 없음으로 처리).
- 7바이트 UID가 들어왔을 때(ACR122U처럼 UID를 다 읽는 리더, 2026-12-21): NFC-X 키오스크에서 등록돼 앞
  4바이트로 잘린 채 저장된 NFC 카드("XX:XX:XX:XX")가 있으면 그 카드로 본다. 4바이트 card_uid는 유일하므로
  후보는 많아야 하나다.
"""
import logging
import re
from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models

logger = logging.getLogger(__name__)

_UID4 = re.compile(r"^[0-9A-F]{2}(:[0-9A-F]{2}){3}$")
_UID7 = re.compile(r"^[0-9A-F]{2}(:[0-9A-F]{2}){6}$")


def find_card_by_uid(db: Session, raw_uid: str) -> Optional[models.NFCCard]:
    uid = (raw_uid or "").strip().upper()
    if not uid:
        return None
    # 대소문자 무관 비교 - 읽는 경로마다 헥스 대소문자 표기가 갈릴 수 있다.
    card = db.query(models.NFCCard).filter(func.upper(models.NFCCard.card_uid) == uid).first()
    if card:
        return card

    if _UID7.match(uid):
        prefix = uid[:11]  # "XX:XX:XX:XX"
        truncated = (
            db.query(models.NFCCard)
            .filter(
                models.NFCCard.card_type == "NFC",
                func.upper(models.NFCCard.card_uid) == prefix,
            )
            .first()
        )
        if truncated:
            logger.info("7바이트 UID %s를 4바이트로 저장된 카드 %s로 매칭", uid, truncated.card_uid)
        return truncated

    if not _UID4.match(uid):
        return None

    candidates = (
        db.query(models.NFCCard)
        .filter(
            models.NFCCard.card_type == "NFC",
            func.upper(models.NFCCard.card_uid).like(uid + ":%"),
            func.length(models.NFCCard.card_uid) == 20,  # 7바이트 "XX:XX:XX:XX:XX:XX:XX"
        )
        .limit(2)
        .all()
    )
    if len(candidates) == 1:
        logger.info("4바이트 UID %s를 7바이트 카드 %s로 매칭", uid, candidates[0].card_uid)
        return candidates[0]
    return None
