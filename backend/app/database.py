import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DEFAULT_DB = "postgresql://somanguser:somangpass@db:5432/somangdb"
DB_URL = os.getenv("DATABASE_URL", DEFAULT_DB)

# SQLite일 때만 check_same_thread 적용
connect_args = {"check_same_thread": False} if "sqlite" in DB_URL else {}

# 부하 테스트(키오스크 5대 + 동시 접속 300명 시나리오)에서 기본 풀 크기(5+10=15)로는
# 커넥션 대기가 지연의 절반 이상을 차지해 30+30=60으로 늘렸었다(당시 uvicorn 워커 1개).
# 이후(2026-09) A1.Flex(2 OCPU/12GB)로 이전 + uvicorn --workers 4로 올리면서, 이 풀은
# "워커 프로세스마다" 따로 생기므로 워커당 10+10=20으로 잡는다 -> 4워커 x 20 = 80으로
# postgres max_connections(100)를 넘지 않고 psql 점검 등 여유분(약 20)도 남긴다.
# (postgres를 max_connections 200 / shared_buffers 2~3GB로 올리면 워커당 풀도 더 키울 수 있음)
is_sqlite = "sqlite" in DB_URL
pool_kwargs = {} if is_sqlite else {"pool_size": 10, "max_overflow": 10, "pool_timeout": 10}

engine = create_engine(
    DB_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    **pool_kwargs,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def _run_migration_step(db, sql, description=""):
    """마이그레이션 구문을 하나씩 독립적으로 실행한다. 재시작 시 이미 적용된 구문(예:
    ADD CONSTRAINT처럼 IF NOT EXISTS가 없는 DDL)이 실패해도, 그 실패가 다른 구문의
    실행을 막지 않도록 각 구문을 별도 트랜잭션으로 분리한다."""
    from sqlalchemy import text
    try:
        if not is_sqlite:
            # ALTER TABLE ... IF NOT EXISTS도 컬럼이 이미 있든 없든 ACCESS EXCLUSIVE 잠금부터 잡는다.
            # 다른 세션이 그 테이블 잠금을 쥐고 있으면 기다리는 동안 그 테이블의 모든 조회가 이 DDL
            # 뒤에 줄을 서서 서비스 전체가 멈춘다(2026-10-23 운영 장애) - 오래 못 잡으면 이 단계만
            # 건너뛰게 한다(이미 적용된 마이그레이션이면 건너뛰어도 무해, 다음 기동 때 다시 시도).
            db.execute(text("SET LOCAL lock_timeout = '3s'"))
        db.execute(text(sql))
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Migration step skipped ({description or sql[:60]}): {e}")


def _backfill_balance_snapshots(db):
    """과거 이력에는 반영 시점 잔액 스냅샷(balance_after)이 없어 이력 카드에서 충전 건만
    잔액이 안 보이는 문제(#19 후속) - 회원별로 잔액에 영향을 준 사건(deposit_histories +
    성공한 payment_transactions)을 시간순으로 재생해 각 시점의 잔액을 역산해 채운다.
    deposit_histories와 bank_transactions는 같은 계좌이체 충전 사건을 서로 다른
    테이블에 중복 기록하므로(각각 admin.js/user.js가 읽는 소스), 두 테이블에 대해
    각자의 타임스탬프 기준으로 독립적으로 재생한다 - 같은 사건은 같은 커밋에서 생성돼
    두 테이블의 타임스탬프가 사실상 동시이므로 순서가 어긋나지 않는다."""
    from . import models

    pending_dh = db.query(models.DepositHistory).filter(models.DepositHistory.balance_after.is_(None)).count()
    pending_bt = db.query(models.BankTransaction).filter(
        models.BankTransaction.balance_after.is_(None),
        models.BankTransaction.status.in_(["CREDITED", "CREDITED_MANUAL"]),
    ).count()
    if not pending_dh and not pending_bt:
        return
    print(f"Backfilling balance_after snapshots: {pending_dh} deposit_histories, {pending_bt} bank_transactions rows...")

    user_ids = [row[0] for row in db.query(models.DepositHistory.user_id).distinct().all()]

    for user_id in user_ids:
        user = db.query(models.User).filter(models.User.id == user_id).first()
        if not user:
            continue

        payment_deltas = [
            (p.created_at, p.id, -p.amount, None)
            for p in db.query(models.PaymentTransaction).filter(
                models.PaymentTransaction.user_id == user_id,
                models.PaymentTransaction.status == "SUCCESS",
            ).all()
        ]

        # Timeline 1: deposit_histories 자체("충전 경로 불문 통합 원장") + 성공 결제
        all_deposits = db.query(models.DepositHistory).filter(models.DepositHistory.user_id == user_id).all()
        if any(d.balance_after is None for d in all_deposits):
            events = [(d.created_at, d.id, d.amount, d) for d in all_deposits] + payment_deltas
            events.sort(key=lambda e: (e[0], e[1] if isinstance(e[1], int) else 0))
            running = user.credit_balance - sum(e[2] for e in events)
            for _, _, delta, row in events:
                running += delta
                if row is not None and row.balance_after is None:
                    row.balance_after = running

        # Timeline 2: bank_transactions(CREDITED/CREDITED_MANUAL, 계좌이체 충전) + 비계좌이체
        # deposit_histories(직권 충전/차감) + 성공 결제 - Timeline 1과 같은 사건 집합을
        # 계좌이체 건만 bank_transactions 쪽 표현으로 바꿔서 재생한 것.
        all_bts = db.query(models.BankTransaction).filter(
            models.BankTransaction.matched_user_id == user_id,
            models.BankTransaction.status.in_(["CREDITED", "CREDITED_MANUAL"]),
        ).all()
        if any(t.balance_after is None for t in all_bts):
            non_bank_deposits = [d for d in all_deposits if d.deposit_type != "BANK_TRANSFER"]
            events = [(t.created_at, t.id, t.amount, t) for t in all_bts] + \
                     [(d.created_at, d.id, d.amount, None) for d in non_bank_deposits] + \
                     payment_deltas
            events.sort(key=lambda e: (e[0], e[1] if isinstance(e[1], int) else 0))
            running = user.credit_balance - sum(e[2] for e in events)
            for _, _, delta, row in events:
                running += delta
                if row is not None and row.balance_after is None:
                    row.balance_after = running

        db.commit()
    print("Balance snapshot backfill complete.")


def _backfill_qr_uuids(db):
    """QR 코드는 예전엔 관리자가 실물 QR 스티커를 카메라로 스캔해 읽은 임의 문자열을
    등록했지만, 이제는 회원가입 시 서버가 UUID를 발급해 그 값을 그대로 QR로 그려 쓰는
    방식으로 바뀌었다(admin_register_user). 기존 회원의 QR_CODE 카드는 UUID 형식이
    아닌 옛 값이므로 전부 새 UUID로 일괄 재발급하고, QR이 아예 없던 회원에게도 새로
    발급한다. UUID 형식이면 이미 이 마이그레이션을 거친 것이므로 매 재시작마다 반복
    재발급하지 않는다(재발급 API로 admin이 바꾼 값도 항상 UUID라 안전)."""
    import re
    import uuid
    from . import models

    uuid_re = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")

    stale_cards = [
        c for c in db.query(models.NFCCard).filter(models.NFCCard.card_type == "QR_CODE").all()
        if not uuid_re.match(c.card_uid or "")
    ]
    users_without_qr = db.query(models.User).filter(
        ~models.User.id.in_(db.query(models.NFCCard.user_id).filter(models.NFCCard.card_type == "QR_CODE"))
    ).all()
    if not stale_cards and not users_without_qr:
        return

    print(f"Reissuing QR UUIDs: {len(stale_cards)} legacy cards, {len(users_without_qr)} users without a QR yet...")
    for card in stale_cards:
        db.query(models.PaymentTransaction).filter(models.PaymentTransaction.card_id == card.id).update({"card_id": None})
        db.delete(card)
    db.flush()

    for card in stale_cards:
        user = db.query(models.User).filter(models.User.id == card.user_id).first()
        if not user:
            continue
        db.add(models.NFCCard(
            card_uid=str(uuid.uuid4()),
            card_name=f"{user.name}의 교인증 QR 코드",
            card_type="QR_CODE",
            user_id=user.id,
        ))
    for user in users_without_qr:
        db.add(models.NFCCard(
            card_uid=str(uuid.uuid4()),
            card_name=f"{user.name}의 교인증 QR 코드",
            card_type="QR_CODE",
            user_id=user.id,
        ))
    db.commit()
    print("QR UUID reissue complete.")


def _add_password_set_column(db):
    """users.password_set(#activation, 2026-10-22) - 회원이 직접 비밀번호를 정했는지. 이 값이
    False인 회원은 앱 로그인 전에 문자 인증번호 → 비밀번호 설정을 거쳐야 한다(main.py 회원
    인증 API). 컬럼을 처음 추가할 때 한 번만, 이미 기본값(1234)이 아닌 비밀번호로 바꾼 회원은
    True로 채운다 - 그 회원들까지 다시 인증하게 만들 필요는 없다."""
    from sqlalchemy import text
    from . import security
    exists = db.execute(text(
        "SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_set'"
    )).first()
    if exists:
        return
    db.execute(text("ALTER TABLE users ADD COLUMN password_set BOOLEAN NOT NULL DEFAULT FALSE"))
    rows = db.execute(text("SELECT id, password_hash FROM users WHERE role <> 'ADMIN'")).all()
    changed = [r.id for r in rows if r.password_hash and not security.verify_password("1234", r.password_hash)]
    if changed:
        db.execute(text("UPDATE users SET password_set = TRUE WHERE id = ANY(:ids)"), {"ids": changed})
    db.commit()
    print(f"users.password_set added - {len(changed)} of {len(rows)} members already had their own password")


def _migrate_and_seed():
    from . import models

    # DB 컬럼/제약조건 안전 마이그레이션 (신규 컬럼은 ADD COLUMN IF NOT EXISTS로,
    # 유일성 제약은 CREATE UNIQUE INDEX IF NOT EXISTS로 - 둘 다 재실행해도 안전).
    db = SessionLocal()
    try:
        _run_migration_step(db, "ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(200) DEFAULT '1234';", "users.password_hash")
        _run_migration_step(db, "ALTER TABLE nfc_cards ADD COLUMN IF NOT EXISTS card_type VARCHAR(20) DEFAULT 'NFC';", "nfc_cards.card_type")
        _run_migration_step(db, "ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS default_product_id INTEGER;", "kiosk_devices.default_product_id")
        _run_migration_step(db, "ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS default_quantity INTEGER DEFAULT 1;", "kiosk_devices.default_quantity")
        _run_migration_step(db, "ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS allow_camera_reader_concurrent BOOLEAN DEFAULT FALSE;", "kiosk_devices.allow_camera_reader_concurrent")
        _run_migration_step(db, "ALTER TABLE deposit_histories ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100);", "deposit_histories.transaction_id")
        _run_migration_step(db, "ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS kiosk_device_id INTEGER;", "payment_transactions.kiosk_device_id")

        # 신규 설계: 계좌번호 기반 매칭 폐기 - source_account 컬럼 제거
        _run_migration_step(db, "ALTER TABLE deposit_histories DROP COLUMN IF EXISTS source_account;", "deposit_histories.source_account drop")

        # 신규 설계: 카드는 존재 = 활성. is_active 컬럼 제거 + 회원당 타입별 1개 제약
        _run_migration_step(db, "ALTER TABLE nfc_cards DROP COLUMN IF EXISTS is_active;", "nfc_cards.is_active drop")
        _run_migration_step(db, "CREATE UNIQUE INDEX IF NOT EXISTS uq_nfc_cards_user_type ON nfc_cards(user_id, card_type);", "nfc_cards unique(user_id, card_type)")

        # 신규 설계: 회원 이름 유일성(동명이인은 관리자가 구분 이름으로 직접 등록), 전화번호=로그인ID 유일성
        _run_migration_step(db, "CREATE UNIQUE INDEX IF NOT EXISTS uq_users_name ON users(name);", "users unique(name)")
        _run_migration_step(db, "CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone ON users(phone);", "users unique(phone)")

        # 신규 설계: '충전 신청(RechargeRequest)' 단계 폐기 - 계좌 입금이 등록 회원과 자동
        # 매칭되면 회원이 직접 선택해 충전을 완료하는 흐름으로 대체. 실제 충전 이력은
        # deposit_histories에 그대로 남아있어 정보 손실 없음.
        _run_migration_step(db, "ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS resolved_by_admin_id INTEGER;", "bank_transactions.resolved_by_admin_id")
        _run_migration_step(db, "ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS resolution_memo VARCHAR(200);", "bank_transactions.resolution_memo")
        _run_migration_step(db, "ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP;", "bank_transactions.resolved_at")
        _run_migration_step(db, "ALTER TABLE bank_transactions DROP COLUMN IF EXISTS matched_recharge_request_id;", "bank_transactions.matched_recharge_request_id drop")
        # 과거 상태값 백필(최선 근사) - 이전에는 매칭=즉시크레딧반영이었으므로 MATCHED는 CREDITED로 간주.
        _run_migration_step(db, "UPDATE bank_transactions SET status='ERROR' WHERE status='UNMATCHED';", "bank_transactions backfill ERROR")
        _run_migration_step(db, "UPDATE bank_transactions SET status='CREDITED' WHERE status='MATCHED';", "bank_transactions backfill CREDITED")
        _run_migration_step(db, "DROP TABLE IF EXISTS recharge_requests;", "recharge_requests drop table")

        # 이력 카드에 "처리 후 잔액" 표시(#18) - 충전이 실제 반영된 시점의 잔액 스냅샷
        _run_migration_step(db, "ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS balance_after INTEGER;", "bank_transactions.balance_after")

        # 어드민 회원상세 이력 카드에도 동일하게 "처리 후 잔액" 표시(#19)
        _run_migration_step(db, "ALTER TABLE deposit_histories ADD COLUMN IF NOT EXISTS balance_after INTEGER;", "deposit_histories.balance_after")

        # 키오스크 단말기 등록 절차(#kiosk-register) - is_active 컬럼을 이번에 처음 추가하는
        # 경우에만 기존 단말기를 전부 활성 상태로 간주해 그랜드파더링한다(안 그러면 이미 잘
        # 쓰이던 단말기가 이 배포 직후 전부 "미등록" 상태로 잠겨버림). DO 블록으로 컬럼이
        # 이번에 새로 생겼을 때만 백필하도록 감싸서, 이후 재시작 때는 관리자가 등록/해제한
        # 상태를 건드리지 않는다.
        _run_migration_step(db, """
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_name='kiosk_devices' AND column_name='is_active'
                ) THEN
                    ALTER TABLE kiosk_devices ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT FALSE;
                    UPDATE kiosk_devices SET is_active = TRUE;
                END IF;
            END $$;
        """, "kiosk_devices.is_active (+ grandfather existing devices)")

        # 관리자 푸시 알림 항목별 on/off (#push-admin)
        _run_migration_step(db, "ALTER TABLE push_subscriptions ADD COLUMN IF NOT EXISTS notify_deposit_error BOOLEAN NOT NULL DEFAULT TRUE;", "push_subscriptions.notify_deposit_error")
        _run_migration_step(db, "ALTER TABLE push_subscriptions ADD COLUMN IF NOT EXISTS notify_deposit_credited BOOLEAN NOT NULL DEFAULT TRUE;", "push_subscriptions.notify_deposit_credited")
        _run_migration_step(db, "ALTER TABLE push_subscriptions ADD COLUMN IF NOT EXISTS notify_payment BOOLEAN NOT NULL DEFAULT TRUE;", "push_subscriptions.notify_payment")

        # 관리자 키오스크 관리 화면 "온라인 상태 / 마지막 접속"(#redesign) - 실시간 온라인
        # 여부는 DB가 아니라 ws_manager의 인메모리 WS 연결로 판단하고(admin_list_kiosks 참고),
        # 이 컬럼은 오프라인일 때 보여줄 "마지막으로 연결됐던 시각"만 담는다.
        _run_migration_step(db, "ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMP;", "kiosk_devices.last_seen_at")

        # 미완료 충전 안내 문자(services/deposit_reminder.py) - 한 입금 건에 한 번만 보내기 위한 표시.
        _run_migration_step(db, "ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMP;", "bank_transactions.reminder_sent_at")

        # 교적 명단 일괄 등록(#inactive) - 나이만 아는 회원용 출생연도, 직분/소속, 프로필 사진 유무.
        # 사진 바이너리는 user_photos 테이블(아래 create_all이 만든다).
        # 나이(출생연도)는 쓰지 않는다 - 생년월일 기준으로 바꿨다(2026-10-25, services/member_age.py).
        _run_migration_step(db, "ALTER TABLE users DROP COLUMN IF EXISTS birth_year;", "users.birth_year drop")
        _run_migration_step(db, "ALTER TABLE users ADD COLUMN IF NOT EXISTS church_position VARCHAR(20);", "users.church_position")
        _run_migration_step(db, "ALTER TABLE users ADD COLUMN IF NOT EXISTS church_group VARCHAR(100);", "users.church_group")
        _run_migration_step(db, "ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_updated_at TIMESTAMP;", "users.photo_updated_at")
        # 푸시 구독 용도(회원 앱/관리자 앱) - 처음 추가할 때 관리자 계정(role=ADMIN)의 구독은 admin으로.
        _run_migration_step(db, """
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_name='push_subscriptions' AND column_name='audience'
                ) THEN
                    ALTER TABLE push_subscriptions ADD COLUMN audience VARCHAR(10) NOT NULL DEFAULT 'user';
                    UPDATE push_subscriptions SET audience = 'admin'
                        WHERE user_id IN (SELECT id FROM users WHERE role = 'ADMIN');
                END IF;
            END $$;
        """, "push_subscriptions.audience")

        # 관리자 권한(services/admin_auth.py) - 컬럼이 이미 있으면 ALTER 자체를 안 해서 users 잠금을 안 잡는다.
        _run_migration_step(db, """
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_name='users' AND column_name='is_admin'
                ) THEN
                    ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT FALSE;
                END IF;
            END $$;
        """, "users.is_admin")
        # 키오스크 설정 진입 방식을 키오스크마다(2026-11-21) - 처음 추가할 때 지금까지의 시스템 전체 설정
        # (app_settings 'admin_auth_mode.kiosk')을 기존 키오스크에 그대로 옮겨 동작이 안 바뀌게 한다.
        _run_migration_step(db, """
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM information_schema.columns
                    WHERE table_name='kiosk_devices' AND column_name='admin_auth_mode'
                ) THEN
                    ALTER TABLE kiosk_devices ADD COLUMN admin_auth_mode VARCHAR(20);
                    IF to_regclass('app_settings') IS NOT NULL THEN
                        UPDATE kiosk_devices SET admin_auth_mode = s.value
                        FROM app_settings s
                        WHERE s.key = 'admin_auth_mode.kiosk' AND s.value IN ('pin', 'account');
                    END IF;
                END IF;
            END $$;
        """, "kiosk_devices.admin_auth_mode (+ copy global kiosk setting)")
        # 문자 발송 기기 끊김 알림(services/sms_sender_watch.py) - 한 번 끊길 때 한 번만 알리려는 표시.
        _run_migration_step(db, "ALTER TABLE sms_sender_devices ADD COLUMN IF NOT EXISTS offline_alerted_at TIMESTAMP;", "sms_sender_devices.offline_alerted_at")
        # 키오스크 연결 끊김/복구 알림(services/kiosk_watch.py)
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS offline_marked_at TIMESTAMP;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS offline_alert VARCHAR(10);
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS status_alerted_at TIMESTAMP;
        """, "kiosk_devices offline alert columns")
        # 키오스크 배터리(2026-12-14)
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS battery_level INTEGER;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS battery_charging BOOLEAN;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS battery_updated_at TIMESTAMP;
        """, "kiosk_devices battery columns")
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS battery_alert_level INTEGER;
        """, "kiosk_devices battery alert column")
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS remote_host VARCHAR(64);
        """, "kiosk_devices remote_host column")
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS remote_state TEXT;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS remote_state_at TIMESTAMP;
        """, "kiosk_devices remote_state columns")
        _run_migration_step(db, """
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS screensaver_enabled BOOLEAN NOT NULL DEFAULT FALSE;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS screensaver_idle_sec INTEGER NOT NULL DEFAULT 180;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS screensaver_slide_sec INTEGER NOT NULL DEFAULT 10;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS screensaver_item_ids TEXT;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS night_off_enabled BOOLEAN NOT NULL DEFAULT FALSE;
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS night_off_start VARCHAR(5) NOT NULL DEFAULT '22:00';
            ALTER TABLE kiosk_devices ADD COLUMN IF NOT EXISTS night_off_end VARCHAR(5) NOT NULL DEFAULT '07:00';
        """, "kiosk_devices screensaver and night_off columns")
        # 메뉴 순서·설명·최대 주문 수량(2026-12-13). 순서가 없던 기존 메뉴는 id 순으로 채운다.
        _run_migration_step(db, """
            ALTER TABLE products ADD COLUMN IF NOT EXISTS sort_order INTEGER;
            ALTER TABLE products ADD COLUMN IF NOT EXISTS description VARCHAR(200);
            ALTER TABLE products ADD COLUMN IF NOT EXISTS max_quantity INTEGER;
            UPDATE products SET sort_order = id WHERE sort_order IS NULL;
        """, "products sort_order/description/max_quantity")
        # 가족(services/family.py) - family_invites 테이블은 create_all이 만든다.
        _run_migration_step(db, """
            ALTER TABLE users ADD COLUMN IF NOT EXISTS family_head_id INTEGER REFERENCES users(id);
            CREATE INDEX IF NOT EXISTS ix_users_family_head_id ON users (family_head_id);
            ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS wallet_user_id INTEGER;
            CREATE INDEX IF NOT EXISTS ix_payment_transactions_wallet_user_id ON payment_transactions (wallet_user_id);
            ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS wallet_user_id INTEGER;
            CREATE INDEX IF NOT EXISTS ix_bank_transactions_wallet_user_id ON bank_transactions (wallet_user_id);
        """, "family columns")
        # 회원이 앱에서 입금을 "제외"한 표시(2026-12-10): NOT_MINE = 본인 입금 아님 신고(ERROR, 관리자 확인),
        # NOT_CHARGE = 본인 이체지만 충전 건 아님(OTHER). 예전 문자 링크 신고(메모 접두어)도 NOT_MINE으로 옮긴다.
        _run_migration_step(db, """
            ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS member_report VARCHAR(20);
            ALTER TABLE bank_transactions ADD COLUMN IF NOT EXISTS reported_by_user_id INTEGER;
            UPDATE bank_transactions SET member_report = 'NOT_MINE'
             WHERE member_report IS NULL AND resolution_memo LIKE '회원이 본인 입금 아님으로 알림%';
        """, "bank_transactions member report")
        if not is_sqlite:
            try:
                _add_password_set_column(db)
            except Exception as e:
                db.rollback()
                print(f"users.password_set migration error: {e}")

        # 키오스크별 매출 집계(_kiosk_sales_for)와 관리자 키오스크 목록이 payment_transactions를
        # kiosk_device_id로 반복 필터/집계하는데 인덱스가 없어 목록 응답이 5~10초씩 걸렸다
        # (#부하, 온라인 상태 갱신 지연). 집계 쿼리 형태(kiosk_device_id + status 필터,
        # created_at 범위)에 맞춘 복합 인덱스와, 라인아이템 JOIN용 FK 인덱스를 추가한다.
        _run_migration_step(
            db,
            "CREATE INDEX IF NOT EXISTS ix_payment_transactions_kiosk_sales "
            "ON payment_transactions (kiosk_device_id, status, created_at);",
            "payment_transactions(kiosk_device_id, status, created_at) idx",
        )
        _run_migration_step(
            db,
            "CREATE INDEX IF NOT EXISTS ix_payment_transaction_items_txn_id "
            "ON payment_transaction_items (payment_transaction_id);",
            "payment_transaction_items(payment_transaction_id) idx",
        )

        try:
            _backfill_balance_snapshots(db)
        except Exception as e:
            db.rollback()
            print(f"Balance snapshot backfill error: {e}")

        try:
            _backfill_qr_uuids(db)
        except Exception as e:
            db.rollback()
            print(f"QR UUID reissue error: {e}")
    finally:
        db.close()

    models.Base.metadata.create_all(bind=engine)
    
    # 기본 가맹점 (merchant_id=1) 자동 보장
    db = SessionLocal()
    try:
        default_merchant = db.query(models.Merchant).filter(models.Merchant.id == 1).first()
        if not default_merchant:
            default_merchant = models.Merchant(
                merchant_name="소망 복지 결제 무인 가맹점",
                biz_number="123-45-67890"
            )
            db.add(default_merchant)
            db.commit()
    except Exception as e:
        db.rollback()
        print(f"Merchant init error: {e}")
    finally:
        db.close()


def init_db():
    """uvicorn --workers로 워커가 여러 개면 각 워커가 부팅 시 _migrate_and_seed()를 동시에
    실행해 DDL 마이그레이션·백필(_backfill_qr_uuids 등)이 서로 레이스를 일으킨다(관찰됨:
    uq_nfc_cards_user_type 중복키). postgres 어드바이저리 락으로 한 번에 한 워커만 돌도록
    직렬화한다 - 뒤이어 락을 얻은 워커도 본문을 다시 돌지만 그땐 전부 IF NOT EXISTS /
    조기 return이라 사실상 no-op. SQLite(테스트)엔 어드바이저리 락이 없어 바로 실행한다."""
    if is_sqlite:
        _migrate_and_seed()
        return

    from sqlalchemy import text
    lock_conn = engine.connect()
    try:
        lock_conn.execute(text("SELECT pg_advisory_lock(731942)"))
        _migrate_and_seed()
    finally:
        try:
            lock_conn.execute(text("SELECT pg_advisory_unlock(731942)"))
        finally:
            lock_conn.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
