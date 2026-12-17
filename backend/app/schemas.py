from typing import Optional, List, Annotated
from pydantic import BaseModel, Field, PlainSerializer
from datetime import datetime, date, timezone

# DB의 시각 컬럼은 전부 datetime.utcnow() 기준 naive UTC라, 그대로 JSON으로 내보내면
# 타임존 표기가 없는 "2026-08-13T04:27:22" 같은 문자열이 된다. 프론트엔드의 new Date(...)는
# 오프셋이 없는 ISO 문자열을 "로컬 시각"으로 해석해버려서, 실제로는 UTC인 값을 그대로
# 한국 시각인 것처럼 표시하는 버그가 생긴다(9시간 차이 - 관리자 대시보드에서 확인됨).
# naive datetime을 UTC로 간주해 응답 시에만 'Z' 오프셋을 붙여서, 프론트엔드가 항상
# 올바르게 로컬(한국) 시간으로 변환해 표시하도록 한다. DB/내부 로직에는 영향 없음
# (when_used="json" - JSON 직렬화 시에만 적용).
def _serialize_utc_datetime(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()

UTCDatetime = Annotated[datetime, PlainSerializer(_serialize_utc_datetime, return_type=str, when_used="json")]

# User Schemas
class UserBase(BaseModel):
    username: str
    name: str
    phone: Optional[str] = None
    role: str = "USER" # USER, ADMIN, MERCHANT
    user_type: str = "GENERAL" # GENERAL, SENIOR, CHILD
    birth_date: Optional[date] = None
    church_position: Optional[str] = None
    church_group: Optional[str] = None
    bank_name: Optional[str] = None
    account_number: Optional[str] = None

class UserProxyCreate(BaseModel):
    """관리자 대리 회원 등록. 동명이인은 관리자가 구분되는 이름(예: 홍길동B)을 직접 입력한다."""
    name: str
    phone: str
    user_type: str = "GENERAL" # GENERAL, SENIOR, CHILD
    birth_date: Optional[date] = None  # 있으면 회원 유형은 만 나이로 자동(services/member_age.py)
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    initial_credit: int = Field(default=0, ge=0)

class UserStatusUpdate(BaseModel):
    status: str  # ACTIVE, INACTIVE, SUSPENDED

class LoginCheckRequest(BaseModel):
    phone: str

class LoginCheckResponse(BaseModel):
    # password: 비밀번호를 정한 활성 회원 → 비밀번호 입력 / verify: 활성인데 아직 가입 전 → 문자 인증
    next: str

class UserLoginRequest(BaseModel):
    phone: str
    # 비밀번호를 아직 안 정한 회원(#activation)은 비워서 보내도 된다 - 서버가 문자 인증 단계로 안내.
    password: str = ""

class UserAdminUpdateInfo(BaseModel):
    """관리자가 회원 정보를 수정할 때 쓰는 스키마. new_password는 회원이 비밀번호를
    잊어버렸을 때 관리자가 초기화해주는 용도. birth_date는 다른 필드와 달리 선택 항목
    자체가 값이라 None도 유효한 "지움" 의미이므로(주석 있는 admin_update_user 참고),
    다른 필드처럼 "생략하면 안 바꿈"이 아니라 항상 그대로 반영한다."""
    name: Optional[str] = None
    phone: Optional[str] = None
    user_type: Optional[str] = None
    birth_date: Optional[date] = None
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    new_password: Optional[str] = None

class UserPasswordChange(BaseModel):
    """회원 본인이 로그인 후 비밀번호를 변경할 때 쓰는 스키마."""
    new_password: str = Field(min_length=1)

class UserResponse(UserBase):
    id: int
    credit_balance: int
    status: str
    password_set: bool = False  # 앱 비밀번호를 직접 정했는지(#activation) - False면 앱 미활성
    is_admin: bool = False  # 관리자 권한(services/admin_auth.py)
    photo_updated_at: Optional[UTCDatetime] = None  # NULL이면 프로필 사진 없음
    # 가족(services/family.py) - 구성원이면 대표자 id/이름, wallet_balance는 실제로 쓰는 잔액(대표자 잔액)
    family_head_id: Optional[int] = None
    family_head_name: Optional[str] = None
    wallet_balance: int = 0
    created_at: UTCDatetime

    class Config:
        from_attributes = True

class UserLoginResponse(UserResponse):
    token: str

# Admin Credit Manual Recharge (현금 직접 충전 - 계좌이체 매칭과 무관)
class AdminRechargeRequest(BaseModel):
    user_id: int
    amount: int = Field(gt=0)
    memo: Optional[str] = "관리자 직권 충전"

# Admin Credit Manual Deduct (환불/오충전 정정 등 - amount는 양수만 받고 서버에서 차감)
class AdminDeductRequest(BaseModel):
    user_id: int
    amount: int = Field(gt=0)
    memo: Optional[str] = "관리자 직권 차감"

# NFC/QR Card Schemas
class KioskDeviceSync(BaseModel):
    device_uuid: str
    device_name: Optional[str] = None
    merchant_id: Optional[int] = None
    assigned_products: Optional[List[int]] = None
    default_product_id: Optional[int] = None
    default_quantity: Optional[int] = 1
    allow_camera_reader_concurrent: Optional[bool] = False

class KioskDeviceResponse(BaseModel):
    id: int
    device_uuid: str
    device_name: Optional[str]
    merchant_id: Optional[int]
    assigned_products: Optional[List[int]]
    default_product_id: Optional[int] = None
    default_quantity: Optional[int] = 1
    allow_camera_reader_concurrent: Optional[bool] = False
    screensaver_enabled: bool = False
    screensaver_idle_sec: int = 180
    screensaver_slide_sec: int = 10
    screensaver_item_ids: Optional[List[int]] = None
    night_off_enabled: bool = False
    night_off_start: str = "22:00"
    night_off_end: str = "07:00"
    updated_at: UTCDatetime

    class Config:
        from_attributes = True

# ================= 관리자 - 키오스크 관리 =================

class KioskProductSales(BaseModel):
    product_id: Optional[int] = None
    product_name: str
    quantity: int
    amount: int

class KioskSalesSummary(BaseModel):
    today: List[KioskProductSales] = []
    this_week: List[KioskProductSales] = []
    this_month: List[KioskProductSales] = []
    all_time: List[KioskProductSales] = []

class AdminKioskResponse(BaseModel):
    id: int
    device_uuid: str
    device_name: Optional[str] = None
    merchant_id: Optional[int] = None
    merchant_name: Optional[str] = None
    assigned_products: List[int] = []
    default_product_id: Optional[int] = None
    default_quantity: Optional[int] = 1
    updated_at: UTCDatetime
    # 실시간 온라인 여부(ws_manager 인메모리 연결)와, 오프라인일 때 보여줄 "마지막 접속"
    # 시각(#redesign, 관리자 키오스크 화면) - is_online은 DB 컬럼이 아니라 admin_list_kiosks가
    # 응답 조립 시점에 계산해서 채운다.
    is_online: bool = False
    last_seen_at: Optional[UTCDatetime] = None
    # 설정 진입 방식 - 고른 값("pin"/"account")과 실제 적용값(관리자 회원이 없으면 pin)
    admin_auth_mode: str = "account"
    admin_auth_effective: str = "account"
    battery_level: Optional[int] = None
    battery_charging: Optional[bool] = None
    battery_updated_at: Optional[UTCDatetime] = None
    remote_host: Optional[str] = None
    screensaver_enabled: bool = False
    screensaver_idle_sec: int = 180
    screensaver_slide_sec: int = 10
    screensaver_item_ids: Optional[List[int]] = None
    night_off_enabled: bool = False
    night_off_start: str = "22:00"
    night_off_end: str = "07:00"
    sales: KioskSalesSummary

class AdminKioskStatus(BaseModel):
    """온라인 점만 갱신하는 경량 응답(GET /api/admin/kiosks/status) - AdminKioskResponse는
    단말기당 매출 집계가 붙어 무거워서 상태 폴링/실시간 갱신용으로 분리했다."""
    id: int
    device_uuid: str
    is_online: bool = False
    last_seen_at: Optional[UTCDatetime] = None
    battery_level: Optional[int] = None
    battery_charging: Optional[bool] = None
    battery_updated_at: Optional[UTCDatetime] = None

# 키오스크별 결제 이력(영구 보존, 기간 제한 없이 커서 페이지네이션으로 지연 로드) - 키오스크
# 화면의 "최근 결제 내역" 패널과 관리자 키오스크 상세 화면이 공유하는 응답. HistoryItemResponse
# (회원 본인 이용내역)는 이미 "누구"인지 알고 있는 화면용이라 user_name/user_type이 없어서
# 재사용할 수 없다 - 여기서는 어느 회원이 결제했는지가 핵심 정보라 별도 스키마로 둔다.
class KioskPaymentHistoryItem(BaseModel):
    user_id: Optional[int] = None
    user_name: str
    user_type: str  # "시니어" | "일반"
    amount: int
    balance_after: Optional[int] = None
    product_details: Optional[str] = None
    event_time: UTCDatetime

class KioskPaymentHistoryPage(BaseModel):
    items: List[KioskPaymentHistoryItem]
    next_cursor: Optional[str] = None

class KioskUpdateRequest(BaseModel):
    device_name: Optional[str] = None
    assigned_products: Optional[List[int]] = None
    default_product_id: Optional[int] = None
    default_quantity: Optional[int] = None
    admin_auth_mode: Optional[str] = None  # "pin" | "account"
    remote_host: Optional[str] = None  # Tailscale IP, ""이면 지움
    screensaver_enabled: Optional[bool] = None
    screensaver_idle_sec: Optional[int] = None
    screensaver_slide_sec: Optional[int] = None
    screensaver_item_ids: Optional[List[int]] = None  # 명시적 None 전달 시 전체 활성 항목 사용
    night_off_enabled: Optional[bool] = None
    night_off_start: Optional[str] = None
    night_off_end: Optional[str] = None


class ScreensaverItemResponse(BaseModel):
    id: int
    title: str
    media_type: str
    file_name: str
    media_url: str
    thumb_url: Optional[str] = None
    mime_type: str
    file_size: int
    duration_sec: Optional[int] = None
    sort_order: Optional[int] = None
    is_active: bool = True
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None
    created_at: UTCDatetime
    updated_at: UTCDatetime

    class Config:
        from_attributes = True


class ScreensaverItemUpdate(BaseModel):
    title: Optional[str] = None
    duration_sec: Optional[int] = None
    is_active: Optional[bool] = None
    starts_at: Optional[str] = None
    ends_at: Optional[str] = None


class ScreensaverOrderRequest(BaseModel):
    item_ids: List[int]


class KioskScreensaverConfigResponse(BaseModel):
    enabled: bool = False
    idle_sec: int = 180
    slide_sec: int = 10
    night_off_enabled: bool = False
    night_off_start: str = "22:00"
    night_off_end: str = "07:00"
    items: List[ScreensaverItemResponse] = []

class NFCCardUpsert(BaseModel):
    """카드 등록/교체 공용 스키마. 이미 해당 회원의 같은 타입 카드가 있으면 교체된다."""
    user_id: int
    card_type: str = "NFC" # NFC, QR_CODE
    card_uid: str
    card_name: Optional[str] = None

class NFCCardResponse(BaseModel):
    id: int
    card_uid: str
    card_name: Optional[str]
    card_type: Optional[str] = "NFC"
    user_id: int
    user_name: Optional[str] = None
    issued_at: UTCDatetime

    class Config:
        from_attributes = True

# Product Schemas
class ProductCreate(BaseModel):
    name: str
    price_general: int
    price_senior: int
    merchant_id: Optional[int] = None
    description: Optional[str] = None
    max_quantity: Optional[int] = None  # None/0 = 제한 없음

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price_general: Optional[int] = None
    price_senior: Optional[int] = None
    # 설명/최대 수량은 관리자 수정 창이 늘 함께 보낸다 - 빈 값("" / 0)이면 지운다.
    description: Optional[str] = None
    max_quantity: Optional[int] = None

class ProductOrderRequest(BaseModel):
    product_ids: List[int]

class ProductResponse(ProductCreate):
    id: int
    is_active: bool
    sort_order: Optional[int] = None

    class Config:
        from_attributes = True

# Payment Schemas
class PaymentItem(BaseModel):
    product_id: int
    quantity: int

class PaymentRequest(BaseModel):
    card_uid: str
    merchant_id: Optional[int] = None
    device_uuid: Optional[str] = None
    items: List[PaymentItem] = []
    force_confirm: Optional[bool] = False # UC-08 30초 중복 결제 강제 승인 플래그

class PaymentResponse(BaseModel):
    transaction_code: Optional[str] = None
    user_name: Optional[str] = None
    user_type: Optional[str] = None
    total_amount: Optional[int] = 0
    balance_after: Optional[int] = 0
    status: str # SUCCESS, CONFIRM_REQUIRED, FAILED
    message: str
    created_at: Optional[UTCDatetime] = None

# Deposit History (충전이 실제로 반영된 통합 이력)
class DepositHistoryResponse(BaseModel):
    id: int
    user_id: int
    user_name: Optional[str] = None
    amount: int
    deposit_type: str
    transaction_id: Optional[str] = None
    memo: Optional[str]
    balance_after: Optional[int] = None
    created_at: UTCDatetime

    class Config:
        from_attributes = True

# ================= 계좌이체 충전 (회원이 확인된 입금 건을 선택해서 충전) =================

class DepositClaimResult(BaseModel):
    success: bool
    message: str
    new_balance: Optional[int] = None

class ChargeGuideResponse(BaseModel):
    bank_name: str
    account_number: str
    account_holder: str
    depositor_name: str  # 이 회원이 입금 시 입력해야 할 고유 이름 (= User.name)

# ================= 이용내역 (계좌이체/결제/관리자충전 통합, 커서 페이지네이션) =================

class HistoryItemResponse(BaseModel):
    label: str  # "금액 충전" / "금액 차감" / "결제 성공" / "결제 실패" / "보류"
    badge_class: str  # "status-done" | "status-rejected" | "status-payment"
    # 카드 좌측 원형 아이콘/틴트를 고르는 값(#history-redesign) - label만으로는 계좌이체
    # 자동충전과 관리자 직권충전이 둘 다 "금액 충전"이라 구분이 안 돼 따로 뽑았다.
    # "payment" | "payment_failed" | "bank_charge" | "pending" | "admin_charge" | "admin_deduct"
    category: str
    amount: int  # 부호 있는 원래 금액값 (참고용 - 화면 표시는 amount_text/amount_class 사용)
    amount_text: str  # 화면에 그대로 넣을 문자열(부호/천단위 콤마 포함, 예: "+10,000원")
    amount_class: str  # "amount-positive" | "amount-negative" | "amount-neutral"
    balance_after: Optional[int] = None
    reason: str
    event_time: UTCDatetime  # 실제 반영 시각(계좌이체는 resolved_at, 그 외는 created_at)

class HistoryPageResponse(BaseModel):
    items: List[HistoryItemResponse]
    next_cursor: Optional[str] = None  # items가 비어있으면 None - 클라이언트는 이걸로 "더 없음" 판단

# ================= Web Push 구독 =================

class PushSubscriptionKeys(BaseModel):
    p256dh: str
    auth: str

class PushSubscriptionCreate(BaseModel):
    endpoint: str
    keys: PushSubscriptionKeys
    # 관리자 쪽 항목별 on/off - 회원 구독 요청에는 안 실려오지만 스키마 기본값(True)으로 채워짐.
    # None(미전송)은 "값을 바꾸지 말라"는 의미 - 만료된 구독을 조용히 갱신만 할 때(재구독) 항목별
    # 설정을 함께 안 보내도 기존에 저장해둔 on/off가 덮어써지지 않게 하기 위함.
    notify_deposit_error: Optional[bool] = None
    notify_deposit_credited: Optional[bool] = None
    notify_payment: Optional[bool] = None

class PushSubscriptionDelete(BaseModel):
    endpoint: str

class FcmTokenRegister(BaseModel):
    # Play 회원 앱이 로그인 상태에서 보내는 FCM 등록 토큰(2026-12-18).
    token: str = Field(..., min_length=10, max_length=4096)
    platform: Optional[str] = "android"

class FcmTokenDelete(BaseModel):
    # 로그아웃 감지 시 앱이 보낸다 - 세션이 이미 없으므로 토큰 자체를 아는 것을 소유 증명으로 삼는다
    # (/api/push/resubscribe와 같은 방식).
    token: str = Field(..., min_length=10, max_length=4096)

class PushResubscribe(BaseModel):
    # 서비스워커가 pushsubscriptionchange/주기적 갱신 시 로그인 세션 없이(앱이 꺼져있어도) 호출
    # 하므로 Bearer 토큰이 없다 - old_endpoint를 아는 것 자체를 소유 증명으로 삼는다.
    old_endpoint: str
    endpoint: str
    keys: PushSubscriptionKeys

class PushCategoriesUpdate(BaseModel):
    endpoint: str
    notify_deposit_error: bool = True
    notify_deposit_credited: bool = True
    notify_payment: bool = True

# ================= 은행거래 원장 (모킹 - 나중에 실제 NH API 연동) =================

class BankTransactionCreate(BaseModel):
    external_txn_id: str
    amount: int = Field(gt=0)
    depositor_name: str
    transaction_at: Optional[datetime] = None

class BankTransactionResponse(BaseModel):
    id: int
    external_txn_id: str
    transaction_at: UTCDatetime
    amount: int
    depositor_name: str
    status: str  # PENDING, ERROR, CREDITED, CREDITED_MANUAL, OTHER
    matched_user_id: Optional[int] = None
    matched_user_name: Optional[str] = None
    balance_after: Optional[int] = None
    resolution_memo: Optional[str] = None
    resolved_by_admin_id: Optional[int] = None
    resolved_by_admin_name: Optional[str] = None
    resolved_at: Optional[UTCDatetime] = None
    created_at: UTCDatetime
    member_report: Optional[str] = None  # NOT_MINE(본인 입금 아님 신고) / NOT_CHARGE(충전 건 아님)
    reported_by_user_id: Optional[int] = None
    reported_by_user_name: Optional[str] = None

    class Config:
        from_attributes = True

class BankTransactionExclude(BaseModel):
    """회원이 충전 대기 입금을 제외: NOT_MINE(내가 보낸 돈 아님) / NOT_CHARGE(내가 보냈지만 충전 건 아님)."""
    kind: str = Field(pattern="^(NOT_MINE|NOT_CHARGE)$")

class BankTransactionAdminResolve(BaseModel):
    """관리자가 대기/오류 상태 입금 건에 회원을 지정해 대신 충전 완료 처리."""
    user_id: int
    memo: Optional[str] = None

class BankTransactionAdminOther(BaseModel):
    """관리자가 대기/오류 상태 입금 건을 충전 대상이 아닌 것으로 사유와 함께 종결."""
    reason: str = Field(min_length=1)

# ================= 통계 요약 =================

class StatsPeriod(BaseModel):
    deposit_amount: int
    payment_amount: int
    payment_count: int

class StatsSummaryResponse(BaseModel):
    total_users: int
    total_balance: int
    users_with_balance: int
    active_users: int = 0  # 홈 잔액 카드 "회원 N명"(2026-12-10, 활성 회원 기준)
    pending_deposit_count: int
    error_deposit_count: int
    today: StatsPeriod
    this_week: StatsPeriod
    this_month: StatsPeriod

class UserStatsSummaryResponse(BaseModel):
    """유저 앱 홈 화면 기간 통계(오늘/이번달) - StatsSummaryResponse의 본인 전용 축소판."""
    today: StatsPeriod
    this_month: StatsPeriod

# ---------------- 문자(SMS) 발송 대기열 (models.SmsOutbox) ----------------

class SmsSendRequest(BaseModel):
    """관리자 화면에서 문자 발송 요청. user_id를 주면 그 회원의 연락처로, 아니면 to_phone으로."""
    user_id: Optional[int] = None
    to_phone: Optional[str] = None
    body: str

class SmsOutboxResponse(BaseModel):
    id: int
    to_phone: str
    body: str
    status: str  # QUEUED, SENDING, SENT, FAILED, CANCELED
    source: str
    user_id: Optional[int] = None
    user_name: Optional[str] = None
    sender_device_id: Optional[str] = None
    attempts: int
    error: Optional[str] = None
    created_at: UTCDatetime
    claimed_at: Optional[UTCDatetime] = None
    sent_at: Optional[UTCDatetime] = None

    class Config:
        from_attributes = True

class SmsClaimRequest(BaseModel):
    """관리자 APK가 보낼 문자를 가져갈 때 - device_id는 기기별 고정 식별자."""
    device_id: str
    device_name: Optional[str] = None
    limit: int = 5

class SmsClaimItem(BaseModel):
    id: int
    to_phone: str
    body: str

class SmsResultRequest(BaseModel):
    device_id: str
    success: bool
    error: Optional[str] = None

class SmsSenderStatus(BaseModel):
    device_id: str
    device_name: Optional[str] = None
    last_seen_at: Optional[UTCDatetime] = None
    online: bool

# ---------------- 앱 계정 활성화(#activation, services/account_activation.py) ----------------

class ActivationRequest(BaseModel):
    phone: str
    reset: bool = False  # True = 비밀번호를 잊어버렸어요(비밀번호를 정한 회원도 인증번호를 받음)

class ActivationRequestResponse(BaseModel):
    request_id: int
    phone_masked: str

class ActivationStatusRequest(BaseModel):
    phone: str
    request_id: int

class ActivationStatusResponse(BaseModel):
    state: str  # sending / sent / expired / failed
    expires_in: int

class ActivationVerifyRequest(BaseModel):
    phone: str
    request_id: int
    code: str

class ActivationVerifyResponse(BaseModel):
    activation_token: str

class ActivationCompleteRequest(BaseModel):
    activation_token: str
    new_password: str

# ---------------- 미완료 충전 안내 문자의 "본인 입금 아님" 링크(#deposit-reminder) ----------------

class DepositDenyInfo(BaseModel):
    amount: int
    transaction_at: UTCDatetime
    state: str  # pending(아직 처리 전) / denied(본인 아님으로 처리됨) / done(이미 충전 등 다른 처리)


# 관리자 인증 방식(services/admin_auth.py)
class AdminAccountLoginRequest(BaseModel):
    phone: str
    password: str


class AdminAuthSettingsUpdate(BaseModel):
    admin_app: Optional[str] = None  # "pin" | "account"
    kiosk: Optional[str] = None


class AdminPrivilegeUpdate(BaseModel):
    is_admin: bool


# ================= 가족(services/family.py) =================
class FamilyInviteRequest(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    birth_date: date

class FamilyVerifyRequest(BaseModel):
    code: str = Field(min_length=1, max_length=10)

class FamilyApproveRequest(BaseModel):
    target_user_id: Optional[int] = None

class FamilyRejectRequest(BaseModel):
    memo: Optional[str] = None

class FamilyLinkRequest(BaseModel):
    head_id: int
    member_id: int
