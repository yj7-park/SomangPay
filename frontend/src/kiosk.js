const API_BASE = "/api";

// ============ 아이콘 (admin.js의 인스타그램류 단색 라인 아이콘과 동일한 패턴) ============
// 컬러풀한 이모지(💳✅⚠️🔒⚙️📱💻🔁☀️🌙 등) 대신 currentColor 스트로크의 단순한 선 아이콘을
// 쓴다(#redesign). kiosk.html에 <span data-icon="lock"></span> 형태로 심어둔 자리를
// hydrateIconPlaceholders()가 채운다 - admin.js와 별도 파일이라 이 안에서만 쓰는 것만 최소로
// 들고 있는다(공용 모듈로 분리하는 건 3개 앱 전체를 손대야 하는 더 큰 작업이라 범위 밖).
const KIOSK_ICON_SVGS = {
  card: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/></svg>',
  check: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 6 6L20 6"/></svg>',
  alert: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.7 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
  lock: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  unlock: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.75-1.5"/></svg>',
  power: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v8"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/></svg>',
  settings: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
  receipt: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v19l-3-2-3 2-3-2-3 2Z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  undo: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  x: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  backspace: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8Z"/><path d="M14.5 9.5l4 5M18.5 9.5l-4 5"/></svg>',
  refresh: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.3-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.3L3 16"/><path d="M3 21v-5h5"/></svg>',
};
function kioskIcon(name) {
  return KIOSK_ICON_SVGS[name] || "";
}
function hydrateIconPlaceholders(root) {
  (root || document).querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = kioskIcon(el.dataset.icon);
  });
}

// 설정 "앱" 카드의 "웹 버전" 행(kiosk.html) - 네이티브 APK 버전(update-widget-root, 네이티브
// 브리지 있을 때만 채워짐)과 별개로, 지금 이 화면이 실제로 받아서 실행 중인 코드가 몇 버전인지
// 확인할 방법이 없다는 요청으로 추가했다. 새 배포마다 올리는 캐시버스팅 쿼리
// (<script src="src/kiosk.js?v=YYYYMMDD_HHMM">)를 그대로 읽어서 보여준다 - 이 값 자체가
// 이미 "웹앱이 알고 있는 버전 정보"라 새 버전 체계를 따로 만들 필요가 없다.
function kioskEscape(str) {
  return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function hydrateKioskWebVersionText() {
  const el = document.getElementById("kiosk-web-version-text");
  if (!el) return;
  const scriptEl = document.querySelector('script[src*="kiosk.js"]');
  const m = scriptEl && /[?&]v=([^&]+)/.exec(scriptEl.src);
  el.textContent = m ? m[1] : "-";
  // 앱바 버튼이 보일 때 제목 옆에 작게: "v<APK 버전> <웹 버전>"(APK가 아니면 웹 버전만).
  const hv = document.getElementById("kiosk-header-version");
  if (hv) {
    let apk = "";
    try {
      if (window.AndroidInterface && typeof window.AndroidInterface.getAppVersionInfo === "function") {
        const info = JSON.parse(window.AndroidInterface.getAppVersionInfo());
        if (info && info.versionName) apk = `v${info.versionName}`;
      }
    } catch (e) { /* 네이티브 버전 조회 실패 - 웹 버전만 */ }
    hv.textContent = [apk, m ? m[1] : ""].filter(Boolean).join(" ");
  }
}

let products = [];
let cart = {};
let currentDeviceUuid = "";
let kioskRegistered = false; // 관리자 PIN으로 등록 완료된 단말기인지 - false면 WS resume(pageshow 등)이
// DOMContentLoaded 게이트를 우회해 메뉴/실시간 갱신을 부르지 못하도록 막는 데 쓰인다.
let currentDeviceName = "무인 결제 단말기";
let barcodeBuffer = "";
let barcodeTimeout = null;

let videoStream = null;
let isCameraScanning = false;
// 앱을 백그라운드로 보냈다 오면 안드로이드가 WebView의 카메라를 빼앗아(cr_VideoCapture
// "cameraDevice encountered an error" → CLOSED) 트랙이 끝나거나 "live"인 채 프레임만 끊겨, 미리보기가
// 멈춘 채 QR이 안 읽혔다(2026-11-24 갤럭시 탭 A11+). 숨겨질 때 카메라를 완전히 끄고 다시 보일 때 새로
// 여는데, 그 사이 상태를 아래 값들로 관리한다.
let qrCameraStarting = null; // 진행 중인 startCameraScanner의 Promise - getUserMedia 중복 호출(이중 시작) 방지
let qrCameraStartingGen = -1; // qrCameraStarting이 시작될 때의 qrCameraGen
let qrCameraGen = 0; // stopCameraScanner마다 1씩 증가 - 끄는 사이 늦게 끝난 getUserMedia 결과를 버리는 데 씀
let qrSuspendedForHidden = false; // 화면이 숨겨져서 꺼둔 것(돌아오면 다시 켬) - 사용자가/설정이 끈 것과 구분
let qrReaderReenableTimer = null; // stopCameraScanner의 500ms 뒤 리더 재활성화 예약(곧바로 다시 켜면 취소)
let qrLastFrameAt = 0; // 마지막으로 새 카메라 프레임이 들어온 시각(워치독이 멈춤 판단에 씀)
let qrLastVideoTime = -1;
let qrWatchdogTimer = null;
let qrWatchdogRestarts = 0; // 프레임 없이 연달아 재시작한 횟수 - 멈춤 판단 시간을 늘려 무한 재시작 폭주를 막음
let qrScanCooldown = false;
let kioskFacingMode = "user"; // 기본 전면 카메라
let currentDefaultProductId = null; // 기본 자동 결제 상품 ID
let currentAssignedProducts = []; // 이 단말기에 노출할 메뉴 ID 목록 - 비어있으면 전체 메뉴 노출(하위호환)
let kioskNdefReader = null; // 중복 NDEFReader 생성 방지용 글로벌 레퍼런스
let kioskNfcAbortController = null; // Web NFC scan() 중단(카메라 사용 시 일시정지)을 위한 컨트롤러
let isKioskPaymentProcessing = false; // 결제 중복 요청 방지 락
let kioskNfcScanCooldown = false; // NFC 연속 태깅 방지 쿨다운

// version-check.js(auto 모드)가 "지금 새 코드로 새로고침해도 되는지" 판단할 때 쓰는 함수.
// 결제 처리 중이거나 장바구니에 담긴 게 있으면 손님이 이용 중인 것이므로 안전하지 않은 것으로 본다
// (모달이 열려있는지는 version-check.js가 별도로 이미 확인한다).
window.isKioskIdleForReload = function () {
  return !isKioskPaymentProcessing && Object.keys(cart).length === 0;
};

// 현재 활성화된 카드 리더 종류: "WEB_NFC" | "BUILTIN_NFC" | "USB_CCID" | "USB_HID_KEYBOARD" | "NONE" | "UNKNOWN"
// Android 래퍼 안에서는 window.onCardReaderModeChanged가, 일반 브라우저에서는 Web NFC 성공 시 직접 갱신한다.
let currentReaderMode = "UNKNOWN";

function isInternalReaderActive() {
  return currentReaderMode === "WEB_NFC" || currentReaderMode === "BUILTIN_NFC";
}

function isExternalReaderActive() {
  return currentReaderMode === "USB_CCID" || currentReaderMode === "USB_HID_KEYBOARD";
}

// 카메라를 켤 때 리더를 잠시 멈춰야 하는지 여부.
// 내장 센서(Web NFC/기기 자체 NFC)는 실기기 테스트로 카메라와 동시 사용이 안 되는 게 확인되어
// (#34 후속) 항상 배제한다. 외부 USB 리더는 카메라와 상시 동시 사용 가능하므로 그대로 둔다 -
// 예전엔 이걸 관리자 설정("QR 스캐너 켜기")으로 껐다 켰다 했지만, QR 자체가 헤더 배지 탭 하나로
// 켜고 끄는 방식으로 단순화되면서 그 설정을 없앴다.
function shouldPauseReaderForCamera() {
  return isInternalReaderActive();
}

// 상단 헤더의 QR 상태 배지 갱신 - 화면에 카메라 미리보기를 띄우지 않으므로 이 배지가
// 사용자에게 QR 인식이 실제로 켜져 있는지 알려주는 유일한 표시다.
function updateQrScanStatusUI() {
  const textElem = document.getElementById("qr-status-text");
  const wrapElem = document.getElementById("qr-status-indicator");
  if (!textElem || !wrapElem) return;

  if (isCameraScanning) {
    textElem.innerText = "QR";
    wrapElem.style.background = "rgba(16,185,129,0.2)";
    wrapElem.style.borderColor = "#10b981";
    wrapElem.style.color = "#10b981";
  } else {
    textElem.innerText = "QR";
    wrapElem.style.background = "rgba(148,163,184,0.15)";
    wrapElem.style.borderColor = "#94a3b8";
    wrapElem.style.color = "#94a3b8";
  }
}

// 테스트 모드: 카메라/리더 하드웨어 없이 결제 흐름을 시연/테스트하기 위한 기기 로컬 설정
// (서버에 저장하지 않음 - 이 브라우저/기기에서만 유지되는 localStorage 값)
let kioskTestMode = false;

function initKioskTestMode() {
  kioskTestMode = localStorage.getItem("somang_kiosk_test_mode") === "true";
  updateKioskTestModeUI();
}

function toggleKioskTestMode(enabled) {
  kioskTestMode = !!enabled;
  localStorage.setItem("somang_kiosk_test_mode", kioskTestMode ? "true" : "false");
  updateKioskTestModeUI();
  appendDebugLog(`🧪 [테스트 모드] ${kioskTestMode ? "활성화" : "비활성화"}됨`, kioskTestMode ? "WARN" : "INFO");

  // 테스트 모드를 켜자마자 시뮬레이션 화면을 바로 보여준다 - QR 배지를 따로 탭해야만 보이면
  // "설정에서 켰는데 버튼이 안 보인다"는 혼란을 준다. 끄면 떠 있던 시뮬레이션 화면도 같이 닫는다
  // (더 이상 유효하지 않으므로).
  if (kioskTestMode) {
    if (!isCameraScanning) startCameraScanner();
  } else if (isCameraScanning) {
    stopCameraScanner();
    restoreKioskQrScanner(); // 실제 QR 스캐너를 켜 두던 기기면 시뮬레이션을 닫고 진짜 카메라로 복귀
  }
}

// #redesign - 일반 체크박스 대신 iOS식 스위치(.switch-toggle, style.css) + "켜짐" 배지로.
// 켜져 있을 때 눈에 띄어야 실서비스 설정 옆에서 켠 채 방치되는 걸 줄일 수 있다.
function updateKioskTestModeUI() {
  const badge = document.getElementById("kiosk-test-mode-badge");
  if (badge) badge.style.display = kioskTestMode ? "inline-flex" : "none";
  const toggle = document.getElementById("k-test-mode-input");
  if (toggle) {
    toggle.classList.toggle("is-on", kioskTestMode);
    toggle.setAttribute("aria-checked", kioskTestMode ? "true" : "false");
  }
  const onBadge = document.getElementById("k-test-mode-on-badge");
  if (onBadge) onBadge.style.display = kioskTestMode ? "inline-block" : "none";
}

// 리더 활성 모드에 따라 상단 NFC 상태 배지 문구/색상을 갱신한다.
// 리더 종류별 상세 문구 대신, 켜짐/꺼짐만 짧게 표시한다 (초록 = 활성화, 회색 = 비활성).
function updateNfcReaderStatusUI(mode) {
  const btnText = document.getElementById("nfc-status-btn-text");
  const btnElem = document.getElementById("nfc-activate-btn");
  if (!btnText || !btnElem) return;

  const active = ["USB_CCID", "USB_VENDOR_HID_NFC", "USB_HID_KEYBOARD", "BUILTIN_NFC", "WEB_NFC"].includes(mode);

  if (active) {
    btnText.innerText = "NFC";
    btnElem.style.background = "rgba(16,185,129,0.2)";
    btnElem.style.borderColor = "#10b981";
    btnElem.style.color = "#10b981";
  } else {
    btnText.innerText = "NFC";
    btnElem.style.background = "rgba(148,163,184,0.15)";
    btnElem.style.borderColor = "#94a3b8";
    btnElem.style.color = "#94a3b8";
  }
}

window.onCardReaderModeChanged = function (mode) {
  currentReaderMode = mode;
  appendDebugLog(`🔧 [카드 리더] 활성 모드 변경: ${mode}`, "INFO");
  updateNfcReaderStatusUI(mode);
};

// ─── 앱바 오른쪽 날짜·시간 / 두 번 탭하면 버튼 5초 (2026-12-13) ───
// 고객 화면엔 NFC/QR 배지·설정 버튼 대신 날짜·시간(초까지)을 두고, 운영자가 앱바를 두 번 탭하면 버튼들이 5초 동안
// 보인다. 5초가 지나거나 다시 두 번 탭하면 시간으로 돌아간다. 버튼을 누르면 5초를 다시 센다(버튼 탭은 두 번 탭으로
// 세지 않음). dblclick은 안드로이드 WebView 터치에서 안 올 수 있어 pointerup 간격(350ms)으로 직접 잰다.
const KIOSK_HEADER_ACTIONS_MS = 5000;
let _kioskHeaderActionsTimer = null;
let _kioskHeaderLastTap = 0;

function setKioskHeaderActions(show) {
  const header = document.querySelector(".kiosk-header");
  if (!header) return;
  clearTimeout(_kioskHeaderActionsTimer);
  header.classList.toggle("show-actions", show);
  if (show) _kioskHeaderActionsTimer = setTimeout(() => setKioskHeaderActions(false), KIOSK_HEADER_ACTIONS_MS);
}

function updateKioskHeaderClock() {
  const now = new Date();
  const dateEl = document.getElementById("kiosk-header-date");
  const timeEl = document.getElementById("kiosk-header-time");
  const p2 = (n) => String(n).padStart(2, "0");
  if (dateEl) dateEl.textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 (${"일월화수목금토"[now.getDay()]})`;
  if (timeEl) {
    const h = now.getHours();
    const h12 = h % 12 === 0 ? 12 : h % 12;
    timeEl.textContent = `${h < 12 ? "오전" : "오후"} ${p2(h12)}:${p2(now.getMinutes())}:${p2(now.getSeconds())}`;
  }
}

function initKioskHeaderClock() {
  const header = document.querySelector(".kiosk-header");
  if (!header) return;
  updateKioskHeaderClock();
  setInterval(updateKioskHeaderClock, 1000);
  header.addEventListener("pointerup", (e) => {
    const shown = header.classList.contains("show-actions");
    if (shown && e.target.closest("button, #nfc-activate-btn, #qr-status-indicator")) {
      _kioskHeaderLastTap = 0;
      setKioskHeaderActions(true); // 버튼을 만지는 동안은 5초를 다시 센다
      return;
    }
    const now = Date.now();
    if (now - _kioskHeaderLastTap < 350) {
      _kioskHeaderLastTap = 0;
      setKioskHeaderActions(!shown);
    } else {
      _kioskHeaderLastTap = now;
    }
  });
}
document.addEventListener("DOMContentLoaded", initKioskHeaderClock);

document.addEventListener("DOMContentLoaded", async () => {
  appendDebugLog("[SYSTEM] 키오스크 단말기 모듈 초기화 완료.");
  // 등록 모달도 data-icon 자리를 쓰므로(kiosk-register-modal) 등록 여부 분기보다 먼저
  // 아이콘/키패드를 준비해둔다.
  hydrateIconPlaceholders(document);
  hydrateKioskWebVersionText();
  initKioskRegisterPinKeypad();
  initKioskPinKeypad();
  initKioskTestMode();
  const isRegistered = await initDeviceUUID();
  if (!isRegistered) {
    // 등록 안 된 단말기는 결제/메뉴/실시간 연결 등 나머지 초기화를 전부 건너뛰고
    // 등록 모달만 띄운다. registerKioskDevice() 성공 시 location.reload()로 재초기화된다.
    appendDebugLog("[DEVICE] 미등록 단말기 - 등록 화면으로 진입합니다.", "WARN");
    showKioskRegistrationRequired();
    return;
  }
  kioskRealtime.connect();
  loadRecentPaymentsHistory();
  await loadProducts();
  resetCart(); // 기본 결제 상품으로 장바구니 자동 세팅 및 메뉴 UI 갱신
  initWebNFC(); // 권한 상태 확인 후 자동 NFC 활성화 시도
  restoreKioskQrScanner(); // 이 기기에서 켜 두었던 QR 스캐너 복원
  initKioskPinToggle();
  initKioskTheme();
  loadKioskScreensaverConfig();
  initKioskScreensaver();

  // USB Barcode / QR Code Scanner Keyboard Emulation Listener
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") {
      return;
    }

    if (e.key === "Enter") {
      if (barcodeBuffer.length >= 4) {
        const scannedQr = barcodeBuffer.trim();

        // USB HID 키보드형 카드 리더가 활성 모드일 때, 카메라 사용 중이면 태깅 무시
        // (일반 바코드/QR 스캐너는 currentReaderMode가 USB_HID_KEYBOARD로 잡히지 않으므로 영향 없음)
        if (isCameraScanning && currentReaderMode === "USB_HID_KEYBOARD" && shouldPauseReaderForCamera() && !isKioskCardAuthPending()) {
          appendDebugLog(`⚡ [카드 리더] 카메라 사용 중이라 태깅 무시됨: ${scannedQr}`, "WARN");
          barcodeBuffer = "";
          return;
        }

        appendDebugLog(`📷 [USB QR/바코드 스캐너 감지] 스캔 코드: ${scannedQr}`, "SUCCESS");

        const cardUidInput = document.getElementById("kiosk-scanned-card-uid");
        const cardTab = document.getElementById("admin-tab-card");
        if (cardTab && cardTab.style.display !== "none" && cardUidInput) {
          cardUidInput.value = scannedQr;
        } else {
          triggerKioskPayment(scannedQr);
        }
      }
      barcodeBuffer = "";
    } else if (e.key.length === 1) {
      barcodeBuffer += e.key;
      if (barcodeTimeout) clearTimeout(barcodeTimeout);
      barcodeTimeout = setTimeout(() => {
        barcodeBuffer = "";
      }, 300);
    }
  });

});

// Camera WebCam Realtime QR Decoder (jsQR)
// 테스트 모드: 실제 getUserMedia 없이 카메라 뷰포트만 띄우고 시뮬레이션 버튼을 보여줌.
// 실제 카메라는 화면에 표시되지 않으므로(백그라운드 인식) 체크아웃 레이아웃에 전용 자리를
// 두지 않고, 테스트 모드일 때만 메뉴 영역 위에 전체 오버레이로 띄운다.
function startTestModeCameraView() {
  const cameraBox = document.getElementById("kiosk-camera-viewport-container");
  const testOverlay = document.getElementById("kiosk-camera-test-overlay");
  const menuSection = document.querySelector(".kiosk-menu-section");

  if (cameraBox) {
    if (menuSection && cameraBox.parentElement !== menuSection) menuSection.appendChild(cameraBox);
    cameraBox.style.position = "absolute";
    cameraBox.style.inset = "0";
    cameraBox.style.display = "flex";
  }
  if (testOverlay) testOverlay.style.display = "flex";

  isCameraScanning = true;
  updateQrScanStatusUI();
  appendDebugLog("🧪 [테스트 모드] 카메라 시뮬레이션 뷰 표시 (실제 카메라 미사용)", "WARN");

  // 리더 일시정지 로직은 실제 카메라와 동일하게 적용 (테스트 중에도 동시사용 정책을 검증할 수 있도록)
  if (shouldPauseReaderForCamera()) {
    if (currentReaderMode === "WEB_NFC") {
      stopKioskNfcScan();
      // currentReaderMode 자체는 안 건드린다 - 카메라가 꺼지면 stopCameraScanner()가 이 값을
      // 보고 NFC를 다시 켜야 하는지 판단한다. 배지만 "지금은 실제로 안 잡히는 중"으로 갱신한다.
      updateNfcReaderStatusUI("NONE");
    } else if (window.AndroidInterface && typeof window.AndroidInterface.pauseReaderForCamera === "function") {
      window.AndroidInterface.pauseReaderForCamera();
      updateNfcReaderStatusUI("NONE");
    }
  }
}

// 실제 QR 스캐너 - 관리자 설정("QR 스캐너 켜기")이 켜져 있는 동안 화면에 아무것도 띄우지 않고
// 백그라운드에서 카메라 프레임을 계속 읽어 QR 코드를 인식한다.
async function startCameraScanner(silent = false, facingMode) {
  if (kioskTestMode) {
    startTestModeCameraView();
    return;
  }
  // 이미 켜는 중이면 같은 시도를 기다린다 - 화면 복귀/워치독/배지 탭이 겹쳐 getUserMedia가 두 번 불리면
  // 먼저 연 스트림이 고아로 남아 카메라를 계속 붙잡는다.
  if (isQrStartPending()) return qrCameraStarting;
  // 이미 꺼진(무효가 된) 이전 시도가 아직 getUserMedia를 기다리는 중이면 그게 끝나 카메라를 놓은 뒤에 연다
  // - 같은 카메라를 두 번 열면 저가 태블릿에서 두 번째가 실패하곤 한다.
  if (qrCameraStarting) {
    await qrCameraStarting.catch(() => {});
    if (isQrStartPending()) return qrCameraStarting;
  }
  if (isCameraScanning && videoStream) return;
  // 백그라운드에서는 카메라를 열어도 곧 빼앗기므로 열지 않고, 다시 보일 때 켜도록 표시만 해 둔다.
  if (document.hidden) {
    qrSuspendedForHidden = true;
    appendDebugLog("[QR 스캐너] 화면이 숨겨진 상태라 카메라는 화면 복귀 때 켭니다.", "INFO");
    return;
  }
  const p = startCameraScannerInner(silent, facingMode);
  qrCameraStarting = p;
  qrCameraStartingGen = qrCameraGen;
  try {
    return await p;
  } finally {
    if (qrCameraStarting === p) qrCameraStarting = null;
  }
}

// 지금 유효한(그 사이 stopCameraScanner로 무효가 되지 않은) 카메라 켜기 시도가 진행 중인지.
function isQrStartPending() {
  return !!qrCameraStarting && qrCameraStartingGen === qrCameraGen;
}

async function startCameraScannerInner(silent, facingMode) {
  const gen = qrCameraGen;
  const video = document.getElementById("qr-video");
  const fm = facingMode || kioskFacingMode;

  // 전면 카메라일 때만 .mirror-mode 클래스로 좌우반전 적용
  if (video) {
    if (fm === "user") {
      video.classList.add("mirror-mode");
    } else {
      video.classList.remove("mirror-mode");
    }
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (!silent) alert("현재 브라우저 환경에서 카메라 접근을 지원하지 않습니다.");
    appendDebugLog("[카메라] 이 환경은 카메라 접근을 지원하지 않습니다. USB 바코드/QR 스캐너 입력을 사용하세요.", "WARN");
    return;
  }

  try {
    // 해상도를 명시하지 않으면 640x480 안팎으로 열려서, 고정 초점 전면 카메라(갤럭시 탭 A11+ 등)가
    // 초점이 맞는 20~30cm 거리에서는 QR 칸이 너무 작게 찍혀 한 번에 안 읽혔다(2026-10-27). 1280x720을
    // "ideal"로 요청한다 - 지원 안 하는 기기는 가능한 값으로 알아서 내려간다. 1080p는 저가 태블릿에서
    // jsQR 한 번에 수백 ms가 걸려 오히려 느려져서 720p로 둔다.
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: fm, width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    // 권한/장치 대기 중에 꺼졌거나(설정 진입, 배지 탭) 화면이 숨겨졌으면 받은 스트림을 바로 놓는다 -
    // 안 그러면 아무도 안 쓰는 카메라가 켜진 채 남는다.
    if (gen !== qrCameraGen || document.hidden) {
      stream.getTracks().forEach(track => track.stop());
      if (gen === qrCameraGen && document.hidden) qrSuspendedForHidden = true;
      appendDebugLog("[QR 스캐너] 카메라를 여는 사이 꺼짐/화면 숨김 - 받은 스트림을 해제했습니다.", "INFO");
      return;
    }
    videoStream = stream;
    video.srcObject = stream;
    video.setAttribute("playsinline", true);
    await video.play();
    if (gen !== qrCameraGen || videoStream !== stream) {
      // play() 대기 중에 꺼진 경우 - stopCameraScanner가 이미 트랙을 멈췄으므로 여기선 손대지 않는다.
      return;
    }

    // 카메라를 빼앗기면(백그라운드 진입, 다른 앱이 카메라 점유 등) 트랙이 ended로 끝난다 - 화면이 보이는
    // 중이면 곧바로 새로 연다(숨겨진 상태면 visibilitychange 복귀 때 다시 켬).
    stream.getVideoTracks().forEach(track => {
      track.addEventListener("ended", () => {
        if (videoStream !== stream || !isCameraScanning) return;
        appendDebugLog("📷 [QR 스캐너] 카메라 트랙이 끊겼습니다(ended).", "WARN");
        if (document.hidden) {
          suspendQrScannerForHidden();
        } else {
          restartCameraScanner("트랙 종료");
        }
      });
    });

    // 내장 리더(Web NFC/기기 자체 NFC)는 카메라와 상시 배제, 외부 리더는 관리자가 동시사용을
    // 허용한 경우에만 예외 — 그 외 경우엔 카메라 사용 중 리더 인식도 함께 멈춘다.
    if (shouldPauseReaderForCamera()) {
      // 직전 stopCameraScanner가 예약해 둔 리더 재활성화가 지금 켠 카메라와 겹치지 않게 취소한다
      // (끄자마자 다시 켜면 500ms 뒤 리더가 카메라 사용 중에 되살아났다).
      clearTimeout(qrReaderReenableTimer);
      qrReaderReenableTimer = null;
      if (currentReaderMode === "WEB_NFC") {
        stopKioskNfcScan();
        appendDebugLog("📷 [카메라] 내장 NFC 스캔을 일시 중단했습니다.", "INFO");
        // currentReaderMode는 안 건드린다(카메라 꺼지면 stopCameraScanner()가 이 값으로 재가동
        // 여부를 판단) - 배지만 지금 실제로는 안 잡히는 중이라는 걸 반영해 "비활성"으로 갱신.
        updateNfcReaderStatusUI("NONE");
      } else if (window.AndroidInterface && typeof window.AndroidInterface.pauseReaderForCamera === "function") {
        window.AndroidInterface.pauseReaderForCamera();
        appendDebugLog("📷 [카메라] Android 내장 리더 일시 중단을 요청했습니다.", "INFO");
        updateNfcReaderStatusUI("NONE");
      }
    }

    isCameraScanning = true;
    qrSuspendedForHidden = false;
    kioskFacingMode = fm;
    updateQrScanStatusUI();
    appendDebugLog(`📷 [QR 스캐너] 백그라운드 QR 스캐너 구동 완료. (${video.videoWidth}x${video.videoHeight})`);

    startQrFrameWatch(video, stream);
    scanQRCodeLoop(++qrLoopToken);
    updateQrAim();
  } catch (err) {
    if (gen !== qrCameraGen) return; // 켜는 도중 의도적으로 끈 경우 - 실패 안내를 띄우지 않음
    console.warn("Camera init error:", err);
    appendDebugLog(`📷 [웹캠 에러] 카메라 구동 실패: ${err.name} - ${err.message}`, "ERROR");
    if (!silent) alert(`💡 [카메라 켜기 실패 안내]\n에러 타입: ${err.name}\n에러 메시지: ${err.message}\n\n* 만약 'NotAllowedError'인 경우 기기 설정이나 권한 허용을 다시 체크해 주세요.`);
    // play() 단계에서 실패했으면 이미 받은 스트림이 남아 있다 - 카메라를 붙잡지 않게 놓는다.
    if (videoStream && !isCameraScanning) {
      videoStream.getTracks().forEach(track => track.stop());
      videoStream = null;
    }
    updateQrScanStatusUI();
  }
}

// opts.keepReaderPaused: 곧바로 카메라를 다시 켤 예정(화면 숨김/워치독 재시작)이라 리더를 되살리지 않는다 -
// 되살렸다가 바로 다시 멈추면 USB 리더 세션이 불필요하게 열고 닫힌다. 재시작이 실패하면
// reenableReaderAfterCamera()를 따로 부른다.
// opts.reason: 디버그 로그용.
function stopCameraScanner(opts = {}) {
  const cameraBox = document.getElementById("kiosk-camera-viewport-container");

  qrCameraGen++; // 진행 중인 getUserMedia가 있으면 그 결과는 버리게 한다
  // 사용자/설정 흐름이 끈 경우엔 "숨김 때문에 꺼둠" 표시도 지운다 - 안 그러면 화면 복귀 때 의도와 달리
  // 다시 켜진다. 숨김 경로(suspendQrScannerForHidden)는 이 호출 뒤에 다시 표시한다.
  qrSuspendedForHidden = false;
  stopQrFrameWatch();
  if (videoStream) {
    videoStream.getTracks().forEach(track => track.stop());
    videoStream = null;
  }
  // 멈춘 스트림을 물고 있으면 일부 WebView가 마지막 프레임을 계속 붙잡는다 - 연결을 끊어 둔다.
  const video = document.getElementById("qr-video");
  if (video && video.srcObject) {
    try { video.pause(); } catch (e) { /* 무시 */ }
    video.srcObject = null;
  }
  isCameraScanning = false;
  updateQrScanStatusUI();
  updateQrAim();

  // 테스트 모드가 띄웠을 수 있는 뷰포트/시뮬레이션 오버레이를 다시 숨기고 원래 자리로 되돌림
  if (cameraBox) {
    cameraBox.style.display = "none";
    const menuSection = document.querySelector(".kiosk-menu-section");
    if (menuSection && cameraBox.parentElement !== menuSection) menuSection.appendChild(cameraBox);
    cameraBox.style.position = "absolute";
    cameraBox.style.inset = "0";
  }
  const testOverlay = document.getElementById("kiosk-camera-test-overlay");
  if (testOverlay) testOverlay.style.display = "none";

  appendDebugLog(`📷 [QR 스캐너] 카메라 구동 중지.${opts.reason ? ` (${opts.reason})` : ""}`);

  clearTimeout(qrReaderReenableTimer);
  qrReaderReenableTimer = null;
  if (opts.keepReaderPaused) return;
  // 카메라 드라이버 완전 해제 후 500ms 지연 후 리더 재활성화
  qrReaderReenableTimer = setTimeout(reenableReaderAfterCamera, 500);
}

function reenableReaderAfterCamera() {
  qrReaderReenableTimer = null;
  if (isCameraScanning) return; // 그 사이 카메라가 다시 켜졌으면 리더는 계속 멈춰 둔다
  if (window.AndroidInterface && typeof window.AndroidInterface.reenableNfcReader === "function") {
    // Android 래퍼: CCID/HID/내장 NFC 우선순위 재평가(일시정지했던 내장 NFC도 여기서 다시 켜짐)
    window.AndroidInterface.reenableNfcReader();
    appendDebugLog("⚡ [Android Native App] 네이티브 NFC 리더 모드 재활성화(Re-bind) 호출 완료!", "SUCCESS");
  } else if (currentReaderMode === "WEB_NFC" && !kioskNdefReader) {
    // 일반 브라우저: 카메라 사용을 위해 중단했던 Web NFC 스캔 재개
    startKioskNfcScan();
    appendDebugLog("⚡ [Web NFC] 카메라 종료 - NFC 스캔 재가동.", "SUCCESS");
  }
}

// 화면이 숨겨질 때(앱 백그라운드/화면 꺼짐) 카메라를 완전히 끈다 - 켜 둔 채로 두면 안드로이드가
// 카메라를 강제로 회수하고, 돌아와도 멈춘 프레임만 남는다. 사용자의 "QR 켜짐" 기억값
// (somang_kiosk_qr_enabled)은 건드리지 않고, 다시 보일 때 resumeQrScannerAfterHidden()이 새로 연다.
// 리더는 되살리지 않는다 - 복귀하면 카메라가 곧 다시 켜져 또 멈출 것이므로.
function suspendQrScannerForHidden() {
  if (kioskTestMode) return; // 시뮬레이션은 실제 카메라를 안 쓴다
  const wasOn = isCameraScanning || isQrStartPending();
  if (!wasOn) return;
  stopCameraScanner({ keepReaderPaused: true, reason: "화면 숨김" });
  qrSuspendedForHidden = true;
}

function resumeQrScannerAfterHidden() {
  if (document.hidden || kioskTestMode || !qrSuspendedForHidden) return;
  qrSuspendedForHidden = false;
  appendDebugLog("[QR 스캐너] 화면 복귀 - 카메라를 새로 엽니다.", "INFO");
  startCameraScanner(true).then(() => {
    // 다시 못 켰으면(권한 회수 등) 멈춰 두었던 리더라도 살린다. 숨김 때문에 미뤄진 경우는 제외.
    if (!isCameraScanning && !qrSuspendedForHidden && !isQrStartPending()) reenableReaderAfterCamera();
  });
}

// 워치독/트랙 종료 시 같은 방향·같은 상태로 카메라를 새로 연다. 리더는 그 사이 되살리지 않는다.
async function restartCameraScanner(reason) {
  if (kioskTestMode || document.hidden || isQrStartPending()) return;
  appendDebugLog(`📷 [QR 스캐너] 카메라 재시작: ${reason}`, "WARN");
  stopCameraScanner({ keepReaderPaused: true, reason });
  await startCameraScanner(true, kioskFacingMode);
  if (!isCameraScanning && !qrSuspendedForHidden && !isQrStartPending()) reenableReaderAfterCamera();
}

// 프레임 멈춤 감시 - 트랙이 "live"인 채로 프레임만 끊기는 경우(ended 이벤트 없음)를 잡는다.
// requestVideoFrameCallback이 있으면 실제로 새 프레임이 그려질 때마다, 없으면 video.currentTime이
// 늘어나는지로 판단한다. 화면이 숨겨진 동안엔 판단하지 않는다(그땐 프레임이 안 오는 게 정상).
function startQrFrameWatch(video, stream) {
  stopQrFrameWatch();
  qrLastFrameAt = Date.now();
  qrLastVideoTime = video.currentTime;
  if (typeof video.requestVideoFrameCallback === "function") {
    const onFrame = () => {
      if (videoStream !== stream) return; // 이 스트림이 끝났으면 콜백 사슬도 끊는다
      qrLastFrameAt = Date.now();
      qrWatchdogRestarts = 0;
      video.requestVideoFrameCallback(onFrame);
    };
    video.requestVideoFrameCallback(onFrame);
  }
  qrWatchdogTimer = setInterval(() => checkQrFrameWatch(video, stream), 1000);
}

function stopQrFrameWatch() {
  if (qrWatchdogTimer) clearInterval(qrWatchdogTimer);
  qrWatchdogTimer = null;
}

function checkQrFrameWatch(video, stream) {
  if (videoStream !== stream || !isCameraScanning || isQrStartPending()) { stopQrFrameWatch(); return; }
  const now = Date.now();
  if (document.hidden) { qrLastFrameAt = now; return; } // 복귀 직후 바로 멈춤으로 오판하지 않게 기준을 미룸
  const track = stream.getVideoTracks()[0];
  if (!track || track.readyState === "ended") {
    restartCameraScanner("트랙 종료 감지(워치독)");
    return;
  }
  if (typeof video.requestVideoFrameCallback !== "function") {
    const t = video.currentTime;
    if (t !== qrLastVideoTime) {
      qrLastVideoTime = t;
      qrLastFrameAt = now;
      qrWatchdogRestarts = 0;
    }
  }
  // 재시작해도 계속 멈추면 판단 시간을 3s → 6s → 12s … 최대 60s로 늘린다(카메라를 계속 열고 닫는 폭주 방지).
  const stallMs = Math.min(3000 * Math.pow(2, qrWatchdogRestarts), 60000);
  if (now - qrLastFrameAt >= stallMs) {
    qrWatchdogRestarts++;
    restartCameraScanner(`${Math.round((now - qrLastFrameAt) / 1000)}초간 새 프레임 없음`);
  }
}

// 화면 숨김/복귀에 맞춰 카메라를 끄고 다시 연다. 안드로이드 래퍼는 onPause/onResume에서
// webView.onPause()/onResume()을 부르므로 여기 visibilitychange가 그대로 발생한다(별도 네이티브 훅 불필요).
// 앱이 완전히 밀리는 경우 visibilitychange가 안 오는 기기가 있어 pagehide/pageshow도 함께 받는다.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspendQrScannerForHidden();
  else resumeQrScannerAfterHidden();
});
window.addEventListener("pagehide", suspendQrScannerForHidden);
window.addEventListener("pageshow", resumeQrScannerAfterHidden);

// 화면 켜짐 유지(2026-12-14): 태블릿 "화면 자동 꺼짐"으로 화면이 꺼지면 페이지가 멈춰 서버 연결이 끊기고 관리자 앱에
// 오프라인으로 뜬다. 새 APK는 네이티브 FLAG_KEEP_SCREEN_ON으로 막고, 옛 APK·브라우저는 Screen Wake Lock으로 요청한다
// (페이지가 숨겨지면 브라우저가 풀어 버리므로 다시 보일 때 다시 잡는다). 절전은 "화면 끄기"(밝기 0) 버튼으로.
let kioskWakeLock = null;
async function requestKioskWakeLock() {
  if (!("wakeLock" in navigator) || document.hidden || (kioskWakeLock && !kioskWakeLock.released)) return;
  try {
    kioskWakeLock = await navigator.wakeLock.request("screen");
  } catch (e) {
    kioskWakeLock = null;
  }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) requestKioskWakeLock(); });
window.addEventListener("pageshow", requestKioskWakeLock);
// 사용자 동작이 있어야 잡히는 브라우저도 있어 첫 터치 때도 한 번 더 시도한다.
document.addEventListener("pointerdown", requestKioskWakeLock, { passive: true });
requestKioskWakeLock();

// QR 인식 엔진(2026-11-16, "QR이 잘 안 찍힌다"): 안드로이드 크롬/웹뷰에 내장된 BarcodeDetector(구글 인식 엔진)를
// 먼저 쓰고, 없거나 QR을 지원 안 하면 jsQR로 내려간다. 예전엔 jsQR로 1280x720 전체를 초당 4번만 훑었다.
// - 내장 엔진: video를 그대로 넘기고 끝나는 대로 다음 프레임(최소 80ms 간격).
// - jsQR: 120ms마다, 가운데 정사각형(세로의 75%)과 전체 프레임을 번갈아 본다 - 가운데만 보면 훨씬 빠르다.
// 카메라 원본 프레임은 좌우반전돼 있지 않으므로(미러는 미리보기 CSS뿐) 해석할 때 뒤집지 않는다.
let qrNativeDetector = null; // null = 아직 확인 전, false = 못 씀
let qrDecodeBusy = false;
let qrJsqrFullFrameTurn = false;
let qrLoopToken = 0; // 카메라를 껐다 바로 켜도 옛 루프가 같이 돌지 않게
const QR_NATIVE_MIN_INTERVAL_MS = 80;
const QR_JSQR_INTERVAL_MS = 120;

async function getQrNativeDetector() {
  if (qrNativeDetector !== null) return qrNativeDetector;
  qrNativeDetector = false;
  try {
    if ("BarcodeDetector" in window) {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      if (formats && formats.includes("qr_code")) {
        qrNativeDetector = new window.BarcodeDetector({ formats: ["qr_code"] });
      }
    }
  } catch (e) {
    console.warn("BarcodeDetector unavailable:", e);
  }
  appendDebugLog(qrNativeDetector
    ? "📷 [QR 스캐너] 인식 엔진: 기기 내장(BarcodeDetector)"
    : "📷 [QR 스캐너] 인식 엔진: jsQR (기기 내장 인식기 없음)", "INFO");
  return qrNativeDetector;
}

const PHONE_CARD_REJECT_MSG = "휴대폰은 카드로 등록할 수 없어요. 실물 카드를 대 주세요.";
function isPhonePayToken(v) { return /^SP1\./i.test((v || "").trim()); }

function handleDetectedQr(raw) {
  const detectedQr = (raw || "").trim();
  if (!detectedQr || qrScanCooldown) return;
  qrScanCooldown = true;

  appendDebugLog(`📷 [웹캠 QR 실시간 감지 완료!] QR 코드 데이터: ${detectedQr}`, "SUCCESS");
  console.log(`[QR Auto Detect] Data: ${detectedQr}`);

  // 진동 + 삑 소리 피드백 (NFC 태깅과 동일하게 즉시 재생)
  triggerKioskDetectionFeedback();
  flashQrAimHit();

  // Autofill inside admin card modal if open
  const cardUidInput = document.getElementById("kiosk-scanned-card-uid");
  const cardTab = document.getElementById("admin-tab-card");
  if (cardTab && cardTab.style.display !== "none" && cardUidInput) {
    if (isPhonePayToken(detectedQr)) {
      appendDebugLog(`💳 [현장 대리 발급] ${PHONE_CARD_REJECT_MSG}`, "WARN");
      alert(PHONE_CARD_REJECT_MSG);
      setTimeout(() => { qrScanCooldown = false; }, 3000);
      return;
    }
    cardUidInput.value = detectedQr;
    appendDebugLog(`💳 [현장 대리 발급] 카메라 QR 데이터를 발급 입력창에 자동 입력함: ${detectedQr}`, "SUCCESS");
  } else {
    triggerKioskPayment(detectedQr);
  }

  setTimeout(() => { qrScanCooldown = false; }, 3000);
}

function decodeQrWithJsqr(video) {
  if (typeof jsQR === "undefined") return null;
  const canvas = document.getElementById("qr-canvas");
  const vw = video.videoWidth, vh = video.videoHeight;
  // 가운데 정사각형과 전체 프레임을 번갈아 - 가운데는 해상도를 그대로 둔 채 면적만 줄여 빠르다.
  qrJsqrFullFrameTurn = !qrJsqrFullFrameTurn;
  let sx = 0, sy = 0, sw = vw, sh = vh;
  if (!qrJsqrFullFrameTurn) {
    const side = Math.round(Math.min(vw, vh) * 0.75);
    sx = Math.round((vw - side) / 2);
    sy = Math.round((vh - side) / 2);
    sw = sh = side;
  }
  if (canvas.width !== sw) canvas.width = sw;
  if (canvas.height !== sh) canvas.height = sh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
  const imageData = ctx.getImageData(0, 0, sw, sh);
  const code = jsQR(imageData.data, sw, sh, { inversionAttempts: "attemptBoth" });
  return code && code.data ? code.data : null;
}

async function scanQRCodeLoop(token) {
  if (!isCameraScanning || token !== qrLoopToken) return;
  const video = document.getElementById("qr-video");
  const started = Date.now();
  let interval = QR_JSQR_INTERVAL_MS;

  if (!qrDecodeBusy && video && video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
    qrDecodeBusy = true;
    try {
      const detector = await getQrNativeDetector();
      let data = null;
      if (detector) {
        interval = QR_NATIVE_MIN_INTERVAL_MS;
        try {
          const codes = await detector.detect(video);
          const hit = codes && codes.find((c) => c.rawValue);
          data = hit ? hit.rawValue : null;
        } catch (e) {
          // 내장 엔진이 실제로는 안 도는 기기 - 이후로는 jsQR로
          appendDebugLog(`📷 [QR 스캐너] 기기 내장 인식 실패(${e.name}) - jsQR로 전환`, "WARN");
          qrNativeDetector = false;
        }
      } else {
        data = decodeQrWithJsqr(video);
      }
      if (data && isCameraScanning) handleDetectedQr(data);
    } catch (e) {
      console.warn("QR decode error:", e);
    } finally {
      qrDecodeBusy = false;
    }
  }

  if (isCameraScanning) {
    const wait = Math.max(0, interval - (Date.now() - started));
    setTimeout(() => scanQRCodeLoop(token), wait);
  }
}

// ---------------- QR 조준 안내(2026-11-16) ----------------
// 키오스크 케이스(somangpay-hw KioskCase)는 태블릿을 거꾸로 달아 전면 카메라가 가로 화면 가운데 아래에 온다.
// 태블릿 가로 화면 + 실제 전면 카메라 스캐너 켜짐 + 장바구니에 메뉴가 있을 때만 그 위에 미리보기 + "카메라 ▼"를 띄운다.
// 거리 안내("20cm", 선명도로 너무 가까움 추정)는 넣었다가 뺐다 - 미리보기만으로 위치를 맞추면 된다(사용자 결정).
let qrAimVisible = false;
let qrAimHitTimer = null;

function isKioskTabletLandscape() {
  return !!(window.matchMedia &&
    window.matchMedia("(orientation: landscape) and (min-width: 900px) and (pointer: coarse)").matches);
}

function updateQrAim() {
  const box = document.getElementById("kiosk-qr-aim");
  if (!box) return;
  // kiosk.html 뒤쪽 마크업이 어딘가 닫히지 않은 div 안에 들어가 있어(숨은 모달 안으로 파싱됨) body 끝으로 꺼낸다.
  if (box.parentElement !== document.body) document.body.appendChild(box);
  const show = isCameraScanning && !kioskTestMode && !!videoStream && kioskFacingMode === "user" &&
    Object.keys(cart).length > 0 && isKioskTabletLandscape();
  if (show === qrAimVisible) return;
  qrAimVisible = show;
  const v = document.getElementById("kiosk-qr-aim-video");
  if (show) {
    if (v && v.srcObject !== videoStream) {
      v.srcObject = videoStream;
      v.play().catch(() => {});
    }
  } else if (v) {
    v.srcObject = null;
  }
  setQrAimState(null);
  box.classList.toggle("is-on", show);
}
window.addEventListener("resize", () => updateQrAim());

function setQrAimState(state) {
  const box = document.getElementById("kiosk-qr-aim");
  if (!box) return;
  box.classList.toggle("is-hit", state === "hit"); // 인식되면 미리보기 테두리만 초록(문구는 그대로 - 사용자 요청)
}

function flashQrAimHit() {
  if (!qrAimVisible) return;
  setQrAimState("hit");
  clearTimeout(qrAimHitTimer);
  qrAimHitTimer = setTimeout(() => setQrAimState(null), 1500);
}

// Device UUID & LocalStorage / Server Sync Engine
async function initDeviceUUID() {
  let uuid = localStorage.getItem("somang_device_uuid");
  if (!uuid) {
    uuid = `DEV_UUID_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    localStorage.setItem("somang_device_uuid", uuid);
    appendDebugLog(`[DEVICE] 신규 단말기 고유 식별자 발급: ${uuid}`, "SUCCESS");
  } else {
    appendDebugLog(`[DEVICE] 기존 단말기 식별자 로드: ${uuid}`, "INFO");
  }
  currentDeviceUuid = uuid;
  kioskRegistered = await refreshDeviceSettings();
  return kioskRegistered;
}

// 서버에 저장된 단말기 설정(이름/기본결제상품/배정메뉴)만 다시 불러와 반영하고, 이 단말기가
// 관리자 PIN으로 등록 완료된 상태인지(is_active)를 반환한다.
// initDeviceUUID()의 최초 1회 복원과, WS로 "menu" scope 갱신을 받았을 때의 재조회가
// 이 함수를 공유해서 쓴다(device_uuid 발급 로직은 최초 1회만 필요하므로 분리돼 있음).
async function refreshDeviceSettings() {
  try {
    const res = await fetch(`${API_BASE}/kiosk/device/${currentDeviceUuid}`);
    if (res.ok) {
      const data = await res.json();
      currentDeviceName = data.device_name || "무인 결제 단말기";
      currentDefaultProductId = data.default_product_id;
      currentAssignedProducts = data.assigned_products || [];
      updateDeviceHeaderUI();
      appendDebugLog(`[DEVICE] 단말기 설정 복원 완료: "${currentDeviceName}" (기본 결제 상품 ID: ${currentDefaultProductId || "없음"})`, "SUCCESS");
      return !!data.is_active;
    }
  } catch (err) {
    console.error("Device sync restore error:", err);
  }
  return false;
}

// ================= 키오스크 등록(미등록 단말기 차단) =================

function showKioskRegistrationRequired() {
  kioskShowModal("kiosk-register-modal");
  const input = document.getElementById("kiosk-register-pin-input");
  if (input) { input.value = ""; input.focus(); }
}

async function registerKioskDevice() {
  const pinInput = document.getElementById("kiosk-register-pin-input");
  const pin = pinInput ? pinInput.value.trim() : "";
  const statusEl = document.getElementById("kiosk-register-status");
  if (!pin) return;
  if (statusEl) statusEl.innerText = "";

  try {
    const res = await fetch(`${API_BASE}/kiosk/device/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device_uuid: currentDeviceUuid, pin })
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok && data.success) {
      appendDebugLog("[DEVICE] 키오스크 등록 완료 - 화면을 새로고침합니다.", "SUCCESS");
      location.reload();
    } else if (res.status === 429) {
      if (statusEl) statusEl.innerText = data.detail || "PIN 시도 횟수를 초과했습니다. 잠시 후 다시 시도하세요.";
    } else {
      if (statusEl) statusEl.innerText = "PIN 번호가 올바르지 않습니다.";
      if (pinInput) { pinInput.value = ""; pinInput.focus(); }
    }
  } catch (err) {
    console.error("Kiosk register error:", err);
    if (statusEl) statusEl.innerText = "서버 연결 오류. 잠시 후 다시 시도하세요.";
  }
}

// 등록 화면 숫자 키패드(#redesign) - ADMIN PIN 인증(admin.js의 initAdminPinKeypad)과 동일한
// 패턴: 텍스트 입력칸(kiosk-register-pin-input)에 직접 채워 넣어, 물리 키보드 타이핑과도
// 그대로 병행된다.
function initKioskRegisterPinKeypad() {
  const keypad = document.getElementById("kiosk-register-pin-keypad");
  if (!keypad) return;
  keypad.querySelectorAll(".pin-key[data-digit]").forEach(btn => {
    btn.addEventListener("click", () => appendKioskPinDigit("kiosk-register-pin-input", btn.dataset.digit));
  });
  document.getElementById("kiosk-register-pin-backspace")?.addEventListener("click", () => removeKioskPinDigit("kiosk-register-pin-input"));
}

function appendKioskPinDigit(inputId, digit) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const max = Number(input.getAttribute("maxlength")) || 8;
  if (input.value.length >= max) return;
  input.value += digit;
}

function removeKioskPinDigit(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.value = input.value.slice(0, -1);
}

function updateDeviceHeaderUI() {
  const titleElem = document.getElementById("kiosk-device-title-text");
  const uuidElem = document.getElementById("kiosk-device-uuid-display");
  const inputElem = document.getElementById("k-device-name-input");
  const selectElem = document.getElementById("k-default-product-select");

  if (titleElem) titleElem.innerText = currentDeviceName;
  if (uuidElem) uuidElem.innerText = `단말기 ID: ${currentDeviceUuid}`;
  if (inputElem) inputElem.value = currentDeviceName;
  if (selectElem && currentDefaultProductId) {
    selectElem.value = currentDefaultProductId;
  }
}

// 단말기 명칭 / 기본 자동 결제 메뉴 / QR 스캐너 항상 켜기 - 셋 다 별도 저장 버튼 없이
// 값이 바뀌는 즉시(입력창은 blur, 선택/체크박스는 change) 호출되어 곧바로 DB에 반영됨
async function saveKioskDeviceSettings() {
  const nameInput = document.getElementById("k-device-name-input");
  const newName = nameInput ? nameInput.value.trim() : "";
  if (!newName) {
    // 빈 값으로 지우다 만 상태로 저장되지 않도록 건너뜀 (기존 값 유지)
    return;
  }

  const defaultProductSelect = document.getElementById("k-default-product-select");
  const defaultProductId = defaultProductSelect ? defaultProductSelect.value : "";
  const assignedChecklist = document.getElementById("k-assigned-products-checklist");
  const assignedProducts = assignedChecklist
    ? Array.from(assignedChecklist.querySelectorAll(".menu-card.assigned")).map(card => parseInt(card.dataset.productId))
    : currentAssignedProducts;

  try {
    const res = await fetch(`${API_BASE}/kiosk/device/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        device_uuid: currentDeviceUuid,
        device_name: newName,
        default_product_id: defaultProductId ? parseInt(defaultProductId) : null,
        assigned_products: assignedProducts
      })
    });

    if (res.ok) {
      currentDeviceName = newName;
      currentDefaultProductId = defaultProductId ? parseInt(defaultProductId) : null;
      currentAssignedProducts = assignedProducts;
      updateDeviceHeaderUI();
      resetCart(); // 새로운 기본 결제 상품/노출 메뉴로 화면 및 선택 메뉴 즉시 동기화
      appendDebugLog(`[DEVICE] 단말기 설정 자동 저장: "${newName}" (기본 상품 ID: ${currentDefaultProductId || "없음"}, 노출 메뉴: ${assignedProducts.length || "전체"})`, "SUCCESS");
      flashDeviceSaveStatus(true);
    } else {
      flashDeviceSaveStatus(false);
    }
  } catch (err) {
    console.error("Save device settings error:", err);
    appendDebugLog("단말기 설정 저장 실패", "ERROR");
    flashDeviceSaveStatus(false);
  }
}

// 저장 버튼이 없어진 대신 "기본 결제 설정" 제목 옆에 잠깐 뜨는 저장 결과 표시
function flashDeviceSaveStatus(success) {
  const el = document.getElementById("k-device-save-status");
  if (!el) return;
  el.innerText = success ? "✓ 저장됨" : "⚠ 저장 실패";
  el.style.color = success ? "#10b981" : "#ef4444";
  el.style.opacity = "1";
  clearTimeout(window._kDeviceSaveStatusTimer);
  window._kDeviceSaveStatusTimer = setTimeout(() => { el.style.opacity = "0"; }, 1600);
}

// Debug Logger Function
function appendDebugLog(msg, type = "INFO") {
  const consoleElem = document.getElementById("debug-log-console");
  if (!consoleElem) return;
  const time = new Date().toLocaleTimeString();
  let color = "#38bdf8"; // cyan
  if (type === "SUCCESS") color = "#10b981";
  if (type === "ERROR") color = "#f43f5e";
  if (type === "WARN") color = "#f59e0b";

  consoleElem.innerHTML += `<div style="color:${color}; margin-bottom:0.2rem;">[${time}] [${type}] ${msg}</div>`;
  consoleElem.scrollTop = consoleElem.scrollHeight;
}

function clearDebugLog() {
  const consoleElem = document.getElementById("debug-log-console");
  if (consoleElem) consoleElem.innerHTML = `[SYSTEM] 디버그 로그가 초기화되었습니다.<br>`;
}

async function loadProducts() {
  appendDebugLog("메뉴 상품 데이터 로딩 중...", "INFO");
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    products = await res.json();
    setKioskServerOnline(true);
    appendDebugLog(`메뉴 데이터 ${products.length}건 로드 성공`, "SUCCESS");
    renderKioskProducts();
    renderKioskAssignedChecklist();

    // 기본 자동 결제 메뉴 드롭다운 갱신
    const select = document.getElementById("k-default-product-select");
    if (select) {
      select.innerHTML = '<option value="">-- 기본 결제 없음 (메뉴 선택 필수) --</option>';
      products.forEach(p => {
        const opt = document.createElement("option");
        opt.value = p.id;
        // 일반/시니어 가격이 같으면 금액만(2026-11-21 사용자 요청)
        opt.innerText = p.price_general === p.price_senior
          ? `${p.name} (${p.price_general.toLocaleString()}원)`
          : `${p.name} (일반: ${p.price_general.toLocaleString()}원 / 시니어·어린이: ${p.price_senior.toLocaleString()}원)`;
        select.appendChild(opt);
      });
      if (currentDefaultProductId) {
        select.value = currentDefaultProductId;
      }
      resetCart();
    }
  } catch (err) {
    appendDebugLog(`메뉴 데이터 로드 실패: ${err}`, "ERROR");
    console.error("Failed to load products:", err);
    setKioskServerOnline(false);
  }
}

// ============ 실시간 갱신 (WebSocket) ============
// 로그인 없는 공개 화면이므로 토큰이 아니라 device_uuid로 이 단말기를 식별해 연결한다.
// 관리자가 이 단말기의 메뉴 배정(assigned_products 등)을 바꾸거나 상품 정보(이름/가격) 자체를
// 바꾸면 서버가 "menu" scope로 신호를 보내고, 이미 켜져 있는 화면이 새로고침 없이 반영한다.
// 재연결/화면복귀(resume) 로직 자체는 src/ws-client.js에 공유돼 있다(admin.js/user.js와 동일).
const kioskRealtime = createRealtimeClient({
  buildUrl: () => {
    if (!currentDeviceUuid) return null; // 아직 device_uuid가 발급/로드되지 않았으면 연결 보류
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${location.host}/ws/kiosk?device_uuid=${encodeURIComponent(currentDeviceUuid)}`;
  },
  shouldReconnect: () => !!currentDeviceUuid && kioskRegistered, // 로그인 개념이 없는 공개 화면이라 device_uuid가
  // 있는 한 항상 재연결하지만, 미등록 단말기는 pageshow/visibilitychange의 resume()이 DOMContentLoaded
  // 게이트를 우회해 메뉴를 불러오는 걸 막기 위해 등록 여부도 함께 확인한다.
  onMessage: (data) => {
    if (data.type === "command") { runKioskRemoteCommand(data.cmd); return; }
    if (data.type !== "refresh") return;
    const scopes = data.scopes || [];
    if (scopes.includes("menu")) handleKioskMenuRefresh();
    if (scopes.includes("screensaver")) loadKioskScreensaverConfig();
  },
  onResume: () => {
    if (currentDeviceUuid) {
      handleKioskMenuRefresh();
      loadKioskScreensaverConfig();
    }
  },
  // 관리자 화면의 "온라인" 표시는 이 키오스크 화면이 실제로 떠 있을 때만이어야 한다
  // (모바일 PWA가 백그라운드로 가면 소켓은 한동안 살아 있어도 화면은 안 보임). 연결 직후와
  // 화면 가시성이 바뀔 때마다 현재 상태를 서버에 알린다 - 서버(ws_kiosk)가 hidden이면
  // 하트비트를 멈추고 즉시 오프라인으로 표기한다.
  onOpen: () => {
    kioskRealtime.send({ type: "visibility", hidden: document.hidden });
    reportKioskBattery(true);
    reportKioskRemoteState(true);
  },
  // 서버 통신 상태 - 소켓이 열리면 사용 가능, 끊기고 5초 안에 다시 안 붙으면 사용 불가(짧은 재연결엔 깜빡이지 않게).
  onStatusChange: (status) => {
    clearTimeout(_kioskOfflineTimer);
    if (status === "open") {
      setKioskServerOnline(true);
    } else if (status === "closed") {
      _kioskOfflineTimer = setTimeout(() => setKioskServerOnline(false), KIOSK_OFFLINE_GRACE_MS);
    }
  },
});

// ─── 서버 통신이 안 될 때 사용 불가 화면 (2026-12-13) ───
// 메뉴 선택 칸은 "지금은 사용할 수 없습니다."만, 결제 금액 칸은 선택된 메뉴 없음, 카드/QR 결제는 무시한다.
// 끊김 판정: 실시간 소켓이 끊긴 채 5초, 메뉴 조회/결제/카드 확인 통신 실패, 기기 오프라인 이벤트.
// 다시 붙으면(소켓 열림·메뉴 조회 성공) 메뉴를 다시 불러와 원래 화면으로.
const KIOSK_OFFLINE_GRACE_MS = 5000;
let kioskServerOnline = true;
let _kioskOfflineTimer = null;

function setKioskServerOnline(online) {
  if (online === kioskServerOnline) return;
  kioskServerOnline = online;
  document.body.classList.toggle("kiosk-offline", !online);
  appendDebugLog(online ? "서버 연결 복구 - 화면 사용 가능" : "서버 연결 끊김 - 화면 사용 불가로 전환", online ? "SUCCESS" : "ERROR");
  if (!online) {
    cart = {};
    renderKioskProducts();
  } else {
    // 끊긴 동안 바뀐 메뉴/설정을 다시 받는다(성공하면 기본 메뉴로 장바구니도 초기화).
    refreshDeviceSettings().catch(() => {}).finally(() => loadProducts());
  }
}
window.addEventListener("offline", () => setKioskServerOnline(false));

// ─── 배터리 상태 보고(2026-12-14) ───
// 관리자 앱 키오스크 목록에 충전 중 여부·배터리 %를 보이려고 1분마다 WS로 보낸다(값이 같으면 5분에 한 번만).
// APK는 네이티브 getBatteryStatus(), 브라우저는 Battery Status API(없으면 보내지 않음).
let _lastBatterySent = null;
let _lastBatterySentAt = 0;
async function readKioskBattery() {
  try {
    if (window.AndroidInterface && typeof window.AndroidInterface.getBatteryStatus === "function") {
      const raw = window.AndroidInterface.getBatteryStatus();
      if (raw) {
        const b = JSON.parse(raw);
        return { level: b.level, charging: !!(b.charging || b.plugged) };
      }
    }
    if (navigator.getBattery) {
      const b = await navigator.getBattery();
      return { level: Math.round(b.level * 100), charging: !!b.charging };
    }
  } catch (_) { /* 못 읽으면 보내지 않음 */ }
  return null;
}
async function reportKioskBattery(force = false) {
  const b = await readKioskBattery();
  if (!b || typeof b.level !== "number") return;
  const key = `${b.level}|${b.charging}`;
  const now = Date.now();
  if (!force && key === _lastBatterySent && now - _lastBatterySentAt < 5 * 60 * 1000) return;
  kioskRealtime.send({ type: "battery", level: b.level, charging: b.charging }); // 소켓이 닫혀 있으면 버려지고 다시 열릴 때 onOpen이 보낸다
  _lastBatterySent = key;
  _lastBatterySentAt = now;
}
setInterval(() => { reportKioskBattery(); }, 60 * 1000);

function reportKioskVisibility() {
  kioskRealtime.send({ type: "visibility", hidden: document.hidden });
}
document.addEventListener("visibilitychange", reportKioskVisibility);
// 앱이 완전히 백그라운드로 밀리거나 종료 직전엔 visibilitychange가 안 잡히는 기기가 있어
// pagehide로도 한 번 더 "숨김"을 알린다(소켓이 아직 살아 있으면 전달됨).
window.addEventListener("pagehide", () => {
  kioskRealtime.send({ type: "visibility", hidden: true });
});

async function handleKioskMenuRefresh() {
  // 배정 메뉴/기본상품/단말기명은 kiosk/device 쪽에서, 상품명/가격은 products 쪽에서
  // 바뀔 수 있으므로 두 소스를 늘 함께 다시 불러온다.
  appendDebugLog("[WS] 메뉴 갱신 신호 수신 - 단말기 설정/상품 목록 재조회", "INFO");
  await refreshDeviceSettings();
  await loadProducts();
}

function resetCart() {
  cart = {};
  if (!kioskServerOnline) { renderKioskProducts(); return; } // 사용 불가 중엔 기본 메뉴도 담지 않는다
  if (currentDefaultProductId && products.some(p => p.id === currentDefaultProductId)) {
    cart[currentDefaultProductId] = 1;
    appendDebugLog(`[장바구니] 기본 자동 결제 메뉴로 초기화됨 (상품 ID: ${currentDefaultProductId})`, "INFO");
  } else {
    appendDebugLog("[장바구니] 초기화 완료 (기본 선택 메뉴 없음)", "INFO");
  }
  renderKioskProducts();
}

// 이 단말기에 노출할 메뉴만 걸러낸다 - currentAssignedProducts가 비어있으면(배정 안 함)
// 하위호환으로 전체 메뉴를 보여준다. 장바구니/기본결제 조회 등 다른 로직은 계속
// 전체 카탈로그(products)를 기준으로 하고, 여기 고객 화면 렌더링만 걸러진 목록을 쓴다.
function visibleKioskProducts() {
  if (!currentAssignedProducts || currentAssignedProducts.length === 0) return products;
  return products.filter(p => currentAssignedProducts.includes(p.id));
}

function renderKioskProducts() {
  const container = document.getElementById("kiosk-menu-grid");
  if (!container) return;
  container.innerHTML = "";
  if (!kioskServerOnline) {
    container.innerHTML = `<div class="kiosk-unavailable">${kioskIcon("alert")} 지금은 사용할 수 없습니다.</div>`;
    updateCheckoutSummary();
    return;
  }
  const visibleProducts = visibleKioskProducts();

  visibleProducts.forEach(p => {
    const qty = cart[p.id] || 0;
    const card = document.createElement("div");
    card.className = `menu-card ${qty > 0 ? 'selected' : ''}`;
    // menu-card-info로 이름+가격을 한 번 감싼다: 데스크톱/태블릿에서는 style.css가
    // 이 래퍼를 display:contents로 없애 기존 "이름 - 가격 - 수량" 한 줄 배치를 유지하고,
    // 모바일 세로(<=767px)에서만 왼쪽 열(이름 위 / 가격 아래) 세로 스택으로 쓴다.
    card.innerHTML = `
      <div class="menu-card-info">
        <div class="menu-name">${kioskEscape(p.name)}${p.description ? `<span class="menu-desc">${kioskEscape(p.description)}</span>` : ""}</div>
        <div class="menu-price-block">
          ${p.price_general === p.price_senior
            ? `<div class="menu-price">${p.price_general.toLocaleString()}원</div>`
            : `<div class="menu-price">일반: ${p.price_general.toLocaleString()}원</div>
          <div class="menu-price-senior">시니어·어린이: ${p.price_senior.toLocaleString()}원</div>`}
        </div>
      </div>
      <div class="touch-qty-box" onclick="event.stopPropagation()">
        <button class="touch-qty-btn" onclick="updateQty(${p.id}, -1)">-</button>
        <span class="touch-qty-val">${qty}</span>
        <button class="touch-qty-btn" onclick="updateQty(${p.id}, 1)" ${p.max_quantity && qty >= p.max_quantity ? "disabled" : ""}>+</button>
      </div>
    `;
    container.appendChild(card);
  });

  updateCheckoutSummary();
}

function updateQty(productId, delta) {
  const current = cart[productId] || 0;
  const prod = products.find(p => p.id === productId);
  const limit = prod && prod.max_quantity ? prod.max_quantity : 99; // 메뉴별 최대 주문 수량(관리자 앱에서 설정)
  const next = Math.min(limit, Math.max(0, current + delta));
  if (next === 0) delete cart[productId];
  else cart[productId] = next;

  renderKioskProducts();
}

function updateCheckoutSummary() {
  const container = document.getElementById("cart-items-container");
  const totalDisplay = document.getElementById("kiosk-total-price");
  if (!container || !totalDisplay) return;

  container.innerHTML = "";
  let totalMax = 0;
  let totalMin = 0;
  let count = 0;

  for (const [pid, qty] of Object.entries(cart)) {
    const product = products.find(p => p.id === parseInt(pid));
    if (product) {
      count += qty;
      totalMax += product.price_general * qty;
      totalMin += product.price_senior * qty;

      const itemDiv = document.createElement("div");
      itemDiv.className = "cart-item";
      // 왼쪽 "라면  X1" / 오른쪽 금액(굵게, 오른쪽 정렬) 두 칸 - 사이 최소 세 글자 간격은 style.css .cart-item.
      itemDiv.innerHTML = `
        <span class="cart-item-name"><span>${product.name}</span><span class="cart-item-qty">X${qty}</span></span>
        <span class="cart-item-price">${(product.price_general * qty).toLocaleString()}원</span>
      `;
      container.appendChild(itemDiv);
    }
  }

  // 두 칸 목록(1·2번째 왼쪽, 3·4번째 오른쪽 - 위에서 아래로 먼저 채움): 열 방향으로 흐르는 grid라 행 수를 직접 정해 준다.
  // 최소 2행 - 두 건이면 둘 다 왼쪽 칸(오른쪽은 빔), 다섯 건 이상이면 ceil(n/2)행으로 늘어나 스크롤.
  container.style.gridTemplateRows = `repeat(${Math.max(2, Math.ceil(container.children.length / 2))}, auto)`;

  if (count === 0) {
    container.style.gridTemplateRows = "auto";
    container.innerHTML = cartEmptyRowHtml();
    totalDisplay.innerText = "0원";
  } else if (totalMax === totalMin) {
    totalDisplay.innerText = `${totalMax.toLocaleString()}원`;
  } else {
    totalDisplay.innerText = `${totalMax.toLocaleString()}원`;
  }

  // "카드를 대주세요" 패널(#redesign) - 메뉴가 담기면 강조해서 다음 동작을 안내한다.
  const tapCardPanel = document.getElementById("kiosk-tap-card-panel");
  if (tapCardPanel) tapCardPanel.classList.toggle("is-active", count > 0);
  updateQrAim();
}

// 테스트 모드 결제 시뮬레이션 - 실제 서버 API를 호출하지 않고 성공/실패 UI만 재현한다.
function simulateKioskPayment(outcome) {
  // 결과 하나 확인하자고 오버레이를 매번 닫아버리면 다음 시나리오를 테스트할 때마다
  // QR 배지를 다시 탭해야 해서 번거롭다 - 열어둔 채로 두고 계속 눌러볼 수 있게 한다.
  // 완전히 닫고 싶으면 QR 배지를 탭하거나 테스트 모드 자체를 끄면 된다.

  let total = 0;
  for (const [pid, qty] of Object.entries(cart)) {
    const product = products.find(p => p.id === parseInt(pid));
    if (product) total += product.price_general * qty;
  }
  if (total === 0) {
    const defaultProduct = products.find(p => p.id === currentDefaultProductId);
    total = defaultProduct ? defaultProduct.price_general : 2000;
  }

  if (outcome === "SUCCESS") {
    appendDebugLog(`🧪 [테스트 모드] 결제 성공 시뮬레이션 (${total.toLocaleString()}원)`, "SUCCESS");
    triggerSuccessEdgeGlow();
    playSpeech("감사합니다.");
    const simData = {
      user_name: "테스트 사용자",
      user_type: "일반",
      total_amount: total,
      balance_after: Math.max(0, 50000 - total)
    };
    addRecentPayment(simData);
    showModal(true, simData);
    resetCart();
  } else if (outcome === "INSUFFICIENT_BALANCE") {
    appendDebugLog(`🧪 [테스트 모드] 잔액 부족 시뮬레이션`, "WARN");
    triggerWarningEdgeGlow();
    playSpeech("잔액이 부족합니다.");
    showModal(false, { title: "잔액이 부족해요", message: "충전이 필요합니다." });
  } else if (outcome === "HCE_STALE_KEY") {
    appendDebugLog(`🧪 [테스트 모드] 휴대폰 NFC 결제 정보 만료 시뮬레이션`, "WARN");
    showHceRefreshFailure();
  } else if (outcome === "UNREGISTERED_CARD") {
    appendDebugLog(`🧪 [테스트 모드] 미등록 카드 시뮬레이션`, "WARN");
    triggerErrorEdgeGlow();
    playSpeech("등록되지 않은 카드입니다.");
    showModal(false, { title: "등록되지 않은 카드예요", message: "사무실에서 카드를 등록해 주세요." });
  }
}

async function triggerKioskPayment(cardUid, forceConfirm = false) {
  // 화면 끄기 상태에서 카드/QR이 들어오면 먼저 화면을 켠다 - 결과를 못 보는 채로 결제되지 않게.
  wakeKioskScreen();
  // 설정 진입 인증 창(QR·NFC 방식)이 떠 있으면 결제가 아니라 관리자 인증으로 보낸다(#admin-account).
  if (isKioskCardAuthPending()) {
    hideKioskScreensaver();
    verifyKioskAdminCard(cardUid);
    return;
  }
  // 월페이퍼 중 카드/QR 태깅 시에는 월페이퍼만 해제하고 결제는 실행하지 않는다(메뉴/금액 확인 후 다시 태그).
  if (kioskScreensaverActive) {
    hideKioskScreensaver();
    markKioskActivity();
    appendDebugLog("[월페이퍼] 카드/QR 인식으로 월페이퍼 해제 (결제 미실행)", "INFO");
    return;
  }
  // 서버와 통신이 안 되는 동안은 결제 기능 자체를 막는다(화면도 "지금은 사용할 수 없습니다.").
  if (!kioskServerOnline) {
    appendDebugLog("서버 연결 끊김 상태 - 태그/스캔 무시", "WARN");
    return;
  }
  // 1. 이미 결제 요청이 처리 중이거나 결과 팝업창이 열려 있으면 추가적인 태깅/스캔 무시
  if (isKioskPaymentProcessing) {
    console.log("Payment already in progress. Ignoring duplicate tag.");
    return;
  }
  const modal = document.getElementById("payment-modal");
  if (modal && (modal.style.display === 'flex' || modal.classList.contains("active"))) {
    console.log("Payment success/failure modal is currently open. Ignoring tag.");
    return;
  }

  const items = [];
  for (const [pid, qty] of Object.entries(cart)) {
    if (qty > 0) items.push({ product_id: parseInt(pid), quantity: qty });
  }

  // 기본 메뉴는 장바구니 "초기화" 시점(최초 로딩, 결제 후 리셋)에만 자동 선택되는
  // 값이다 - 사용자가 수량을 직접 0으로 바꿔 장바구니를 비운 경우까지 결제 시점에
  // 기본 메뉴로 되돌려 대신 결제해버리면 안 된다. 비어있으면 그냥 선택을 요구한다.
  // 단 "등록되지 않은 카드"가 "메뉴를 선택하세요"보다 먼저다 - 카드만 서버에 확인하고(결제 안 함),
  // 카드에 문제가 있으면 그걸 띄운다. 서버가 옛 버전(404)이거나 연결이 안 되면 메뉴 안내로.
  if (items.length === 0) {
    isKioskPaymentProcessing = true;
    try {
      const res = await fetch(`${API_BASE}/payments/check-card`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card_uid: cardUid, device_uuid: currentDeviceUuid })
      });
      if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        const detail = data.detail || "결제 실패";
        appendDebugLog(`카드 확인 실패(메뉴 미선택): ${detail}`, "ERROR");
        showCardRejected(detail, cardUid);
        return;
      }
    } catch (e) {
      appendDebugLog(`카드 확인 통신 에러(메뉴 미선택): ${e}`, "WARN");
      isKioskPaymentProcessing = false;
      setKioskServerOnline(false);
      return;
    } finally {
      isKioskPaymentProcessing = false;
    }
    flashNoMenuHint();
    return;
  }

  // 결제 락 활성화
  isKioskPaymentProcessing = true;

  // 진동 피드백 (태깅 성공)
  if (navigator.vibrate) {
    try { navigator.vibrate(100); } catch (e) { }
  }

  appendDebugLog(`NFC 태깅 감지! Card UID: ${cardUid}`, "WARN");
  appendDebugLog(`결제 요청 서버 전송 중... (상품 ${items.length}종, force_confirm: ${forceConfirm})`, "INFO");

  try {
    const res = await fetch(`${API_BASE}/payments/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        card_uid: cardUid,
        device_uuid: currentDeviceUuid,
        items: items,
        merchant_id: 1,
        force_confirm: forceConfirm
      })
    });

    const data = await res.json();

    // ─── 200 OK 이지만 재결제 확인 필요 (30초 이내 동일 회원) ───
    if (res.ok && data.status === "CONFIRM_REQUIRED") {
      isKioskPaymentProcessing = false;
      appendDebugLog(`[30초 재결제 감지] ${data.user_name} — 커스텀 확인 팝업 표시`, "WARN");
      showRepeatPayModal(data.user_name, cardUid);
      return;
    }

    if (!res.ok) {
      const detail = data.detail || "결제 실패";
      appendDebugLog(`결제 실패: ${detail}`, "ERROR");

      // ─── 미등록 카드 / 비활성화 식별자 ───
      if (isUnregisteredCardDetail(detail)) {
        showCardRejected(detail, cardUid);
      }
      // ─── 잔액 부족 ───
      else if (detail.includes("잔액")) {
        playSpeech("잔액이 부족합니다.");
        triggerWarningEdgeGlow();
        showModal(false, { title: "잔액이 부족해요", message: "충전이 필요합니다." });
        resetCart(); // 다음 고객을 위해 메뉴 선택을 기본 메뉴로 복원
      }
      // ─── 그 외: 카드/QR 거절은 정의된 안내, 나머지는 일반 실패 ───
      else {
        showCardRejected(detail, cardUid);
      }

      isKioskPaymentProcessing = false;
      return;
    }

    // ─── 결제 성공 ─── status가 명시적으로 SUCCESS일 때만 성공 처리.
    // (res.ok && !CONFIRM_REQUIRED라고 해서 무조건 성공으로 취급하면, 예상 밖의
    // 2xx 응답(프록시/캐시 오작동 등)을 성공으로 오인해 미등록 카드가 "회원, 0원
    // 결제"로 잘못 표시되는 사고가 날 수 있다.)
    if (data.status !== "SUCCESS") {
      appendDebugLog(`예상치 못한 결제 응답: ${JSON.stringify(data)}`, "ERROR");
      console.error("Kiosk Payment unexpected response:", data);
      showGenericPaymentFailure();
      isKioskPaymentProcessing = false;
      return;
    }

    appendDebugLog(`결제 성공! 회원: ${data.user_name} (${data.user_type}), 차감금액: ${(data.total_amount ?? 0).toLocaleString()}원, 남은잔액: ${(data.balance_after ?? 0).toLocaleString()}원`, "SUCCESS");
    triggerSuccessEdgeGlow();
    playSpeech("감사합니다.");
    addRecentPayment(data);
    showModal(true, data);

    // Clear cart & restore default product
    resetCart();
  } catch (err) {
    appendDebugLog(`통신 에러 발생: ${err}`, "ERROR");
    console.error("Kiosk Payment error:", err);
    showGenericPaymentFailure();
    setKioskServerOnline(false); // 통신이 안 되면 화면을 "지금은 사용할 수 없습니다."로
  } finally {
    isKioskPaymentProcessing = false;
  }
}


// ─── Custom Repeat Payment Confirm Popup ───
let _repeatPayCardUid = null;

function showRepeatPayModal(userName, cardUid) {
  _repeatPayCardUid = cardUid;
  const modal = document.getElementById("repeat-pay-modal");
  const msg = document.getElementById("repeat-pay-msg");
  if (msg) msg.innerText = `「${userName}」님이 방금 결제하셨습니다.`;
  if (modal) { modal.style.display = "flex"; modal.classList.add("active"); }
  playSpeech("추가 결제 하시겠습니까?");
}

function closeRepeatPayModal(confirmed) {
  const modal = document.getElementById("repeat-pay-modal");
  if (modal) { modal.style.display = "none"; modal.classList.remove("active"); }
  // UID를 로컈에 선 캐쳐한 후 전역 초기화 (비동기 경쥐 조건 방지)
  const capturedUid = _repeatPayCardUid;
  _repeatPayCardUid = null;
  if (confirmed && capturedUid) {
    // 실제 결제 결과(성공/잔액부족/실패)에 따른 TTS는 triggerKioskPayment 내부에서
    // 처리한다 - 여기서 미리 "감사합니다"를 재생하면 결제가 실패해도 성공 TTS가 먼저
    // 나가버리거나, 성공 시 TTS가 중복 재생되는 문제가 있었다.
    appendDebugLog(`[재결제 확인] force_confirm=true 재결제 시도: ${capturedUid}`, "INFO");
    triggerKioskPayment(capturedUid, true);
  } else {
    appendDebugLog(`[재결제 취소]`, "WARN");
  }
}

function isUnregisteredCardDetail(detail) {
  return detail.includes("등록되지 않") || detail.includes("비활성화") || detail.includes("유효하지 않");
}

// 정의된 것(잔액 부족 제외) 외 모든 실패는 같은 안내 - TTS "결제에 실패했습니다." + 두 줄(2026-12-13 사용자 요청).
function showGenericPaymentFailure() {
  playSpeech("결제에 실패했습니다.");
  triggerErrorEdgeGlow();
  showModal(false, { title: "결제에 실패했어요", message: "잠시 후 다시 시도해 주세요." });
}

// 카드 리더(ACR122U)로 들어온 휴대폰 NFC 결제 코드(HCE, "SP1.")인지 기억해 둔다 - 카메라 QR과 문자열이 같아서
// 거절 안내를 구분하려면 어디서 왔는지 알아야 한다.
const hceTagUids = new Set();
function rememberHceTag(uid) {
  if (typeof uid !== "string" || !uid.toUpperCase().startsWith("SP1.")) return;
  hceTagUids.add(uid);
  if (hceTagUids.size > 20) hceTagUids.delete(hceTagUids.values().next().value);
}
function isHceTag(uid) {
  return hceTagUids.has(uid);
}

// 휴대폰 NFC 결제 코드가 거절됨(폐기된 키·시간 지난 코드 등) - 휴대폰에 저장된 결제 정보가 오래된 것이라
// 회원 앱을 한 번 열어야 새로 받는다(2026-12-24 사용자 문구: TTS "결제에 실패했습니다." + 두 줄).
function showHceRefreshFailure() {
  playSpeech("결제에 실패했습니다.");
  triggerErrorEdgeGlow();
  showModal(false, { title: "결제에 실패했습니다.", message: "앱을 실행하여 정보를 갱신해주세요." });
}

// 카드/QR 자체가 거절된 경우 - 결제 응답과 메뉴 미선택 때 카드 확인이 같이 쓴다. 서버가 정한 문구 중
// 미등록 카드 / 예전·시간 지난 QR / 이용이 안 열린 회원만 따로 안내하고, 나머지는 일반 실패로.
function showCardRejected(detail, cardUid) {
  if (cardUid && isHceTag(cardUid) && detail.includes("QR")) {
    showHceRefreshFailure();
  } else if (isUnregisteredCardDetail(detail)) {
    playSpeech("등록되지 않은 카드입니다.");
    triggerErrorEdgeGlow();
    showModal(false, { title: "등록되지 않은 카드예요", message: "사무실에서 카드를 등록해 주세요." });
  } else if (detail.includes("QR")) {
    playSpeech("QR을 다시 비춰 주세요.");
    triggerErrorEdgeGlow();
    showModal(false, { title: "QR을 읽을 수 없어요", message: detail });
  } else if (detail.includes("이용이 열리지 않은")) {
    playSpeech("아직 이용할 수 없는 회원입니다.");
    triggerErrorEdgeGlow();
    showModal(false, { title: "아직 이용할 수 없어요", message: "교회 사무실에 문의해 주세요." });
  } else {
    showGenericPaymentFailure();
  }
}

// 메뉴 없이 카드를 대면 "선택된 메뉴" 아래 빈 줄("선택된 메뉴가 없습니다.")이 3초 동안 오류 문구
// "메뉴를 선택하세요."로 바뀌었다가 스르륵 원래 문구로 돌아온다(style.css .cart-item--empty.is-error).
// 그 사이 목록이 다시 그려져도 남은 시간 동안은 오류 문구를 유지하도록 끝나는 시각을 기억한다.
const NO_MENU_ERROR_MS = 3000;
let noMenuErrorUntil = 0;
let noMenuErrorTimer = null;

function cartEmptyRowHtml() {
  const err = Date.now() < noMenuErrorUntil ? " is-error" : "";
  return `<div class="cart-item cart-item--empty${err}">` +
    `<span class="cart-empty-default">선택된 메뉴가 없습니다.</span>` +
    `<span class="cart-empty-error">${kioskIcon("alert")} 메뉴를 선택하세요.</span></div>`;
}

// 메뉴 미선택 안내 - 전체화면 팝업은 과해서(#redesign) 결제 영역 안에서만 알린다.
// 2026-12-12: 별도 힌트 줄 대신 빈 장바구니 줄 자체를 오류 문구로 바꾸고, 화면 가장자리를
// 노란색으로 빛나게 한다. 예전처럼 기본 메뉴로 되돌리면(resetCart) 빈 줄이 사라져 오류 문구가 안 보이므로 되돌리지 않는다.
function flashNoMenuHint() {
  noMenuErrorUntil = Date.now() + NO_MENU_ERROR_MS;
  const row = document.querySelector("#cart-items-container .cart-item--empty");
  if (row) row.classList.add("is-error");
  clearTimeout(noMenuErrorTimer);
  noMenuErrorTimer = setTimeout(() => {
    document.querySelectorAll("#cart-items-container .cart-item--empty.is-error")
      .forEach(el => el.classList.remove("is-error"));
  }, NO_MENU_ERROR_MS);
  triggerWarningEdgeGlow();
  playSpeech("메뉴를 선택하세요.");
}

// ================= SUCCESS GLOW & RECENT PAYMENTS =================

// 헤더까지 포함해 화면 전체 맨 위에 그려지도록 #kiosk-edge-glow-overlay 전용 레이어에
// 토글한다 (.kiosk-wrapper에 직접 걸면 sticky+불투명 배경인 헤더에 가려 타이틀바 쪽만
// 글로우가 안 보였다).
function triggerSuccessEdgeGlow() {
  const overlay = document.getElementById("kiosk-edge-glow-overlay");
  if (!overlay) return;
  overlay.classList.remove("success-glow-active", "error-glow-active", "warning-glow-active");
  void overlay.offsetWidth;
  overlay.classList.add("success-glow-active");
  setTimeout(() => overlay.classList.remove("success-glow-active"), 1500);
}

function triggerErrorEdgeGlow() {
  const overlay = document.getElementById("kiosk-edge-glow-overlay");
  if (!overlay) return;
  overlay.classList.remove("success-glow-active", "error-glow-active", "warning-glow-active");
  void overlay.offsetWidth;
  overlay.classList.add("error-glow-active");
  setTimeout(() => overlay.classList.remove("error-glow-active"), 1500);
}

function triggerWarningEdgeGlow() {
  const overlay = document.getElementById("kiosk-edge-glow-overlay");
  if (!overlay) return;
  overlay.classList.remove("success-glow-active", "error-glow-active", "warning-glow-active");
  void overlay.offsetWidth;
  overlay.classList.add("warning-glow-active");
  setTimeout(() => overlay.classList.remove("warning-glow-active"), 1500);
}

let recentPaymentsList = [];

// 이전엔 recentPaymentsList가 메모리에만 있어 새로고침/앱 재시작(버전 체크로 자주 발생)마다
// 비어버렸다 - 서버(PaymentTransaction, 영구 보존)에서 최근 결제 건을 다시 받아와 채워둔
// 뒤, 이후 결제는 지금처럼 addRecentPayment()가 실시간으로 앞에 추가한다.
async function loadRecentPaymentsHistory() {
  try {
    const res = await fetch(`${API_BASE}/kiosk/history?device_uuid=${encodeURIComponent(currentDeviceUuid)}&limit=5`);
    if (!res.ok) return;
    const data = await res.json();
    recentPaymentsList = data.items.map(item => ({
      // #redesign - "00:39:45"(시:분:초) 대신 USER/ADMIN과 같은 공용 헬퍼로 초 제거
      // (history-render.js의 formatHistoryTime, "오전/오후 h:mm").
      time: formatHistoryTime(new Date(item.event_time)),
      userName: item.user_name,
      userType: item.user_type,
      amount: item.amount,
      balance: item.balance_after
    }));
    renderRecentPaymentsUI();
  } catch (err) {
    console.error("loadRecentPaymentsHistory error:", err);
  }
}

function addRecentPayment(data) {
  const timeStr = formatHistoryTime(new Date());
  recentPaymentsList.unshift({
    time: timeStr,
    userName: data.user_name || "회원",
    userType: data.user_type || "일반",
    amount: data.total_amount ?? 0,
    balance: data.balance_after ?? 0
  });
  if (recentPaymentsList.length > 5) recentPaymentsList.pop();
  renderRecentPaymentsUI();
}

// 최근 결제 목록은 화면에 늘 떠 있어 이름 가운데를 별로 가린다(박용준 → 박*준, 남궁민수 → 남**수, 길면 4자까지(T**a),
// 두 글자는 김*). 동명이인 꼬리(이지원B)는 남긴다.
function maskKioskName(name) {
  const s = String(name || "");
  const m = s.match(/^(.*[가-힣])([A-Z])$/);
  const base = m ? m[1] : s;
  const tail = m ? m[2] : "";
  const ch = Array.from(base);
  if (ch.length <= 1 || s === "회원") return s;
  if (ch.length === 2) return ch[0] + "*" + tail;
  return ch[0] + "*".repeat(Math.min(ch.length - 2, 2)) + ch[ch.length - 1] + tail; // 길어도 최대 4자
}

function renderRecentPaymentsUI() {
  const list = document.getElementById("recent-payments-list");
  if (!list) return;
  if (recentPaymentsList.length === 0) {
    list.innerHTML = `<div class="recent-payment-empty" style="font-size: 0.75rem; color: var(--text-muted); text-align: center; padding: 0.25rem 0;">최근 결제 내역이 없습니다.</div>`;
    return;
  }
  list.innerHTML = recentPaymentsList.map((p, i) => {
    const isSenior = p.userType === "시니어" || p.userType === "어린이"; // 할인가 회원(시니어/어린이)
    const badgeColor = isSenior ? "#f59e0b" : "#6781c0";
    const badgeBg = isSenior ? "rgba(245,158,11,0.15)" : "rgba(103,129,192,0.15)";
    // 이 피드에서만 시간 표기를 손본다(formatHistoryTime은 admin/user 내역과 공유라 안 건드림):
    //  1) "오전 9:30"의 일반 공백 → 얇은 공백(U+2009)으로 살짝만 띄움
    //  2) 시(時)가 한 자리면 앞에 figure space(U+2007, monospace에서 숫자 한 칸 폭)를 끼워
    //     "9:09"이 "11:18"과 같은 폭이 되게 → 숫자가 오른쪽 정렬돼 이름 시작선이 맞음
    const timeText = p.time.replace(" ", "\u2009").replace(/\u2009(\d):/, "\u2009\u2007$1:");
    return `<div class="recent-payment-row" style="display: flex; justify-content: space-between; align-items: center; padding: 0.2rem 0.4rem; background: ${i === 0 ? 'rgba(16,185,129,0.12)' : 'var(--surface-1)'}; border-radius: 6px; border-left: 3px solid ${i === 0 ? '#10b981' : 'var(--border-glass)'}; font-size: 0.74rem;">
      <div style="display: flex; align-items: center; gap: 0.3rem;">
        <span class="recent-payment-time" style="color: var(--text-muted); font-family: monospace; font-size: 0.68rem; white-space: pre;">${timeText}</span>
        <strong class="recent-payment-name" style="color: var(--text-main);">${maskKioskName(p.userName)}</strong>
        <span class="recent-payment-badge" style="background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeColor}; border-radius: 4px; padding: 0 0.25rem; font-size: 0.65rem; font-weight: bold;">${p.userType}</span>
      </div>
      <div class="recent-payment-amount" style="color: var(--accent-emerald); font-weight: 700; font-size: 0.78rem;">${p.amount.toLocaleString()}원</div>
    </div>`;
  }).join("");
}

// ================= KIOSK ADMIN & DEBUG CONSOLE FUNCTIONS =================

// 키오스크 모달 헬퍼 (인라인 style + .active 클래스 동시 제어)
function kioskShowModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = 'flex';
    el.classList.add("active");
  }
}
function kioskHideModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = 'none';
    el.classList.remove("active");
  }
}

// 서버가 실제로 검증하고 서명한 토큰만 신뢰한다 - 예전엔 pin === "1234"를 로컬에서
// 비교하기만 해서 개발자도구로 sessionStorage 값만 조작하면 누구나 관리자 모드에
// 들어갈 수 있었다. 발급받은 토큰은 상품 수정/삭제 등 관리자 전용 API 호출 시 그대로 사용.
let kioskAdminToken = sessionStorage.getItem("kiosk_admin_token") || null;

// 관리자 전용 API 호출 공통 헬퍼 - Authorization 헤더 자동 첨부, 401이면 세션 초기화
async function kioskAdminFetch(url, options = {}) {
  const headers = Object.assign({}, options.headers || {}, kioskAdminToken ? { "Authorization": `Bearer ${kioskAdminToken}` } : {});
  const res = await fetch(url, Object.assign({}, options, { headers }));
  if (res.status === 401) {
    kioskAdminToken = null;
    sessionStorage.removeItem("kiosk_admin_token");
    alert("관리자 세션이 끝났어요. 다시 인증해 주세요.");
    kioskHideModal("kiosk-admin-modal");
    openKioskAdminPinModal();
  }
  return res;
}

// ---------------- 라이트/다크 테마 ----------------
// 시스템/라이트/다크 3가지, 기본값은 "시스템"(기기 명암 설정을 따름). 저장값이 없으면(=시스템)
// body에 data-theme를 아예 안 얹어서, style.css의 시스템 설정 기반 미디어 쿼리
// (@media (prefers-color-scheme: light))가 그대로 적용되게 둔다. 화면 전환 시 깜빡임(FOUC)을
// 막기 위해 저장된 값은 <body> 여는 태그 바로 뒤 인라인 <script>가 렌더 전에
// 먼저 반영해두므로, 여기 initKioskTheme()은 설정 화면의 버튼 활성 표시만 맞춘다.
const KIOSK_THEME_KEY = "kiosk_theme_pref";

function setKioskTheme(pref) {
  // body에 건다 - 설정 모달 등 .modal-overlay는 .kiosk-wrapper의 자식이 아니라 body 바로
  // 아래 형제라서(fixed 오버레이), 래퍼에만 스코프를 걸면 모달 내부가 테마를 안 탄다.
  if (pref === "system") {
    localStorage.removeItem(KIOSK_THEME_KEY);
    document.body.removeAttribute("data-theme");
  } else {
    localStorage.setItem(KIOSK_THEME_KEY, pref);
    document.body.setAttribute("data-theme", pref);
  }
  updateKioskThemeButtonsUI(pref);
  updateKioskThemeColorMeta();
  appendDebugLog(`[화면 테마] ${pref} 로 전환`, "INFO");
}

function initKioskTheme() {
  updateKioskThemeButtonsUI(localStorage.getItem(KIOSK_THEME_KEY) || "system");
  updateKioskThemeColorMeta();
  // "시스템" 상태일 때 OS 명암 설정이 바뀌면(예: 저녁에 기기가 자동으로 다크 전환) CSS는
  // 미디어 쿼리로 알아서 다시 그려지지만, <meta name="theme-color">는 JS로 직접 갱신해야 한다.
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", updateKioskThemeColorMeta);
  }
}

// 브라우저 주소창/상태 표시줄 색(PWA 크롬)을 현재 테마에 맞춘다 - 전용 락다운 빌드는 몰입
// 모드라 안 보이지만, 일반 브라우저에서 열었을 때는 눈에 띄는 부분이라 같이 맞춰준다.
function updateKioskThemeColorMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  // 홈 화면에 설치된 PWA(WebAPK)에서는 실제 상태바 배경색이 설치 시점 매니페스트의
  // theme_color(검정)로 고정돼 이후 여기서 밝은 값을 줘도 안 바뀌는데, OS는 이 메타
  // 태그 값만 보고 아이콘 밝기(시계/배터리)를 어둡게 골라버려 검정 배경 위 검정
  // 아이콘이 되어 완전히 안 보이는 버그가 생긴다(admin/user에서 wifi adb로 재현/
  // 검증 완료). 일반 브라우저 탭(주소창 틴트)에서는 실제로 밝은 배경이 되므로
  // 거기서만 라이트 테마를 따라간다. 전용 락다운 빌드는 몰입 모드라 상태바 자체가
  // 안 보이니 영향 없음.
  const isStandalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  if (isStandalone) {
    meta.setAttribute("content", "#000000");
    return;
  }
  const pref = localStorage.getItem(KIOSK_THEME_KEY) || "system";
  const isLight = pref === "light" || (pref === "system" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
  meta.setAttribute("content", isLight ? "#eef1f7" : "#000000");
}

// #redesign - ADMIN 화면 테마 스위처와 동일한 .seg-control(style.css)로 교체, JS는
// .is-on 클래스만 토글.
function updateKioskThemeButtonsUI(activePref) {
  const buttons = {
    system: document.getElementById("k-theme-system-btn"),
    light: document.getElementById("k-theme-light-btn"),
    dark: document.getElementById("k-theme-dark-btn"),
  };
  Object.entries(buttons).forEach(([pref, btn]) => {
    if (!btn) return;
    btn.classList.toggle("is-on", pref === activePref);
  });
}

// ---------------- 화면 고정(Screen Pinning) 토글 버튼 ----------------
// 전용 키오스크 락다운 빌드에서만 의미가 있다 - AndroidInterface가 없는 일반 브라우저나
// 락다운이 꺼진 admin/user 빌드에서는 버튼 자체를 숨겨둔다(initWebNFC()와 동일한 판단 방식).
function initKioskPinToggle() {
  const btn = document.getElementById("kiosk-pin-toggle-btn");
  if (!btn) return;
  if (!window.AndroidInterface || typeof window.AndroidInterface.isKioskLockdownEnabled !== "function"
      || !window.AndroidInterface.isKioskLockdownEnabled()) {
    return; // 조건이 안 맞으면 버튼은 기본 display:none 그대로 숨겨둔다
  }
  btn.style.display = "inline-flex";
  refreshKioskPinButtonUi();
}

function refreshKioskPinButtonUi() {
  const btn = document.getElementById("kiosk-pin-toggle-btn");
  if (!btn || btn.style.display === "none") return;
  if (!window.AndroidInterface || typeof window.AndroidInterface.isScreenPinningActive !== "function") return;
  const active = window.AndroidInterface.isScreenPinningActive();
  btn.innerHTML = kioskIcon(active ? "lock" : "unlock");
  btn.title = active ? "화면 고정 중 (눌러서 해제)" : "화면 고정 꺼짐 (눌러서 다시 고정)";
}

// AndroidInterface.toggleScreenPinning()은 runOnUiThread로 실제 처리를 예약만 하고 바로
// 리턴하는 비동기 호출이라, 여기서 곧바로 상태를 다시 물어보면 아직 안 바뀐 값을 읽을 수
// 있다 - 실제 처리가 끝나면 네이티브가 window.refreshKioskPinButtonUi()를 직접 호출해준다.
function toggleKioskScreenPinning() {
  if (!window.AndroidInterface || typeof window.AndroidInterface.toggleScreenPinning !== "function") return;
  window.AndroidInterface.toggleScreenPinning();
}

// 시스템 제스처(뒤로가기+최근 앱 길게 누르기)로 화면 고정이 풀렸다가 앱으로 포커스가 돌아왔을
// 때도 버튼 아이콘을 실제 상태에 맞춰 다시 그린다.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshKioskPinButtonUi();
});

// 앱 시작 때 자동으로 화면 고정에 들어가면(MainActivity.onWindowFocusChanged → startLockTask) 사용자가
// 시스템 "앱 고정됨" 안내를 확인한 뒤에야 실제로 고정되는데, 그 시점을 웹에 알려주는 경로가 없어
// 고정된 뒤에도 열린 자물쇠로 남았다(2026-11-24). 상태 조회는 동기 브릿지 호출 하나라 가볍기 때문에
// 화면이 보이는 동안 2초마다 다시 그린다(새 APK는 포커스 변화 때 네이티브가 직접 호출도 해 준다).
setInterval(() => {
  if (!document.hidden) refreshKioskPinButtonUi();
}, 2000);

// ---------------- 관리자 앱 원격 조작 - 앱바 버튼 원격 실행·상태 보고(2026-12-15) ----------------
// 관리자 앱 원격 조작 화면 아래의 NFC/QR/새로고침/화면 고정/설정/화면 끄기·켜기 버튼이 서버를 거쳐 WS {type:"command"}로 온다.
// 상태(NFC·QR 켜짐, 화면 고정, 화면 꺼짐)는 바뀔 때만 WS {type:"state"}로 보고해 관리자 화면 버튼 모양을 맞춘다.
const KIOSK_REMOTE_COMMANDS = {
  nfc: () => toggleKioskNfcReader(),
  qr: () => toggleKioskQrScanner(),
  reload: () => triggerAppVersionRefresh(),
  pin: () => toggleKioskScreenPinning(),
  settings: () => openKioskAdminPinModal(),
  screen_off: () => turnOffKioskScreen({ source: "manual" }),
  screen_on: () => wakeKioskScreen(),
  screensaver_on: () => showKioskScreensaver({ force: true }),
  screensaver_off: () => { hideKioskScreensaver(); markKioskActivity(); },
  remote_cam_hold: () => holdQrForRemoteCamera(),
  remote_cam_release: () => releaseQrForRemoteCamera(),
};

// 원격 조작의 카메라 칸(scrcpy 카메라)이 전면 카메라를 쓰는 동안 QR 스캐너를 잠깐 비켜 준다(2026-12-20).
// 예전엔 관리자 앱이 "qr" 토글을 보내 켜짐 기억값까지 꺼 버려서, 닫기를 안 누르고 나가면(앱 종료·뒤로가기)
// QR이 영영 꺼진 채 남았다. 이제 기억값은 그대로 두고, 관리자 앱이 20초마다 갱신하지 않으면 45초 뒤 스스로 다시 켠다.
let qrSuspendedForRemote = false;
let qrRemoteHoldTimer = null;
const QR_REMOTE_HOLD_MS = 45000;

function holdQrForRemoteCamera() {
  clearTimeout(qrRemoteHoldTimer);
  qrRemoteHoldTimer = setTimeout(releaseQrForRemoteCamera, QR_REMOTE_HOLD_MS);
  if (kioskTestMode) return;
  if (isCameraScanning || isQrStartPending()) {
    stopCameraScanner({ reason: "원격 조작 카메라 사용" });
    qrSuspendedForRemote = true;
  } else if (qrSuspendedForScreenOff || qrSuspendedForScreensaver || qrSuspendedForHidden) {
    // 화면 끄기·월페이퍼·숨김이 풀릴 때 다시 켜지 않게 원격 쪽으로 넘겨 받는다.
    qrSuspendedForScreenOff = qrSuspendedForScreensaver = qrSuspendedForHidden = false;
    qrSuspendedForRemote = true;
  }
}

function releaseQrForRemoteCamera() {
  clearTimeout(qrRemoteHoldTimer);
  qrRemoteHoldTimer = null;
  if (!qrSuspendedForRemote) return;
  qrSuspendedForRemote = false;
  if (!kioskQrSavedOn()) return; // 그 사이 관리자가 QR을 직접 끈 경우
  appendDebugLog("[QR 스캐너] 원격 조작 카메라 사용 끝 - QR 스캐너를 다시 켭니다.", "INFO");
  if (kioskScreenOff) { qrSuspendedForScreenOff = true; return; }
  if (kioskScreensaverActive) { qrSuspendedForScreensaver = true; return; }
  if (document.hidden) { qrSuspendedForHidden = true; return; }
  startCameraScanner(true);
}

function runKioskRemoteCommand(cmd) {
  const fn = KIOSK_REMOTE_COMMANDS[cmd];
  if (!fn) return;
  appendDebugLog(`[원격 조작] 관리자 앱에서 "${cmd}" 실행`, "INFO");
  try { fn(); } catch (e) { appendDebugLog(`⚠️ [원격 조작] ${cmd} 실패: ${e}`, "WARN"); }
  setTimeout(() => reportKioskRemoteState(true), 600);
  setTimeout(() => reportKioskRemoteState(false), 2000);
}

function readKioskRemoteState() {
  const ai = window.AndroidInterface;
  const pinSupported = !!(ai && typeof ai.isKioskLockdownEnabled === "function" && ai.isKioskLockdownEnabled());
  let pinned = null;
  try { if (pinSupported && typeof ai.isScreenPinningActive === "function") pinned = !!ai.isScreenPinningActive(); } catch (e) {}
  return {
    nfc: ["USB_CCID", "USB_VENDOR_HID_NFC", "USB_HID_KEYBOARD", "BUILTIN_NFC", "WEB_NFC"].includes(currentReaderMode),
    qr: !!(isCameraScanning || isQrStartPending()),
    pin_supported: pinSupported,
    pinned,
    screen_off: !!kioskScreenOff,
    screen_off_source: kioskScreenOffSource,
    screensaver_active: !!kioskScreensaverActive,
  };
}

let _lastKioskRemoteState = "";
function reportKioskRemoteState(force) {
  try {
    const st = JSON.stringify(readKioskRemoteState());
    if (!force && st === _lastKioskRemoteState) return;
    _lastKioskRemoteState = st;
    kioskRealtime.send({ type: "state", ...JSON.parse(st) });
  } catch (e) { /* 아직 실시간 연결 준비 전 */ }
}
setInterval(() => reportKioskRemoteState(false), 1500);

// ---------------- 화면 끄기 버튼 (설정 버튼 오른쪽) ----------------
// 기기 관리자 권한 없이는 앱이 화면을 실제로 끌 수 없어서, 화면을 검게 덮고 화면 밝기를 최저로 내린다
// (AndroidInterface.setScreenDimmed - 새 APK부터, 구버전/브라우저는 검은 화면만). 화면을 터치하거나
// 카드/QR이 인식되면 바로 켠다 - 꺼진 화면에서 결제가 조용히 처리되지 않게 결제 진입(triggerKioskPayment)
// 맨 위에서 먼저 깨운다.
let kioskScreenOff = false;
let kioskScreenOffSource = null; // "manual" | "night" | null
let qrSuspendedForScreenOff = false;
let kioskScreenWakeTimer = null; // 화면 끄기 때문에 꺼 둔 QR 카메라 - 켤 때 다시 연다
// 페이지를 새로 불러오면(새로고침·버전 갱신) JS는 화면 켜짐 상태로 시작하므로 네이티브 밝기·리더 절전도 풀어 둔다.
setTimeout(() => { if (!kioskScreenOff) setKioskNativeScreenDimmed(false); }, 0);

function setKioskNativeScreenDimmed(dim) {
  if (window.AndroidInterface && typeof window.AndroidInterface.setScreenDimmed === "function") {
    try { window.AndroidInterface.setScreenDimmed(dim); } catch (e) { /* 밝기 조절 실패 - 검은 화면만 유지 */ }
  }
}

function turnOffKioskScreen(opts = {}) {
  const source = opts.source || "manual";
  const overlay = document.getElementById("kiosk-screen-off-overlay");
  if (!overlay) return;
  if (kioskScreenOff) {
    // 야간 자동으로 꺼진 상태에서 관리자가 수동 "화면 끄기"를 누르면 수동 우선으로 올린다(아침에 자동으로 안 깨움).
    if (source === "manual") kioskScreenOffSource = "manual";
    return;
  }
  if (kioskScreensaverActive) {
    hideKioskScreensaver({ transferQrSuspendToScreenOff: true, instant: true });
  }
  // 숨겨진 모달 안에 들어가 있으면(kiosk.html 마크업이 꼬였을 때) 크기 0으로 그려져 안 보인다 - body 직속으로.
  if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
  kioskScreenOff = true;
  kioskScreenOffSource = source;
  clearTimeout(kioskScreenWakeTimer);
  overlay.style.background = "#000";
  overlay.style.color = "rgba(255,255,255,0.18)";
  overlay.style.display = "flex";
  // 절전(2026-12-13): QR 카메라를 끈다(켜 둔 기억값은 그대로 - 켤 때 다시 연다). 카드 리더는 새 APK의
  // setScreenDimmed(true)가 같이 멈춘다 - 그래서 꺼진 화면은 터치로만 깨운다(옛 APK는 리더가 계속 돌아 카드로도 깸).
  if (!kioskTestMode && (isCameraScanning || isQrStartPending())) {
    stopCameraScanner({ keepReaderPaused: true, reason: source === "night" ? "야간 자동 화면 끄기" : "화면 끄기" });
    qrSuspendedForScreenOff = true;
  }
  setKioskNativeScreenDimmed(true);
  appendDebugLog(`[화면] ${source === "night" ? "야간 절전 화면 끄기" : "화면 끄기"} - 카메라·카드 리더 절전, 터치하면 켜집니다.`, "INFO");
}

function wakeKioskScreen() {
  if (!kioskScreenOff) return;
  kioskScreenOff = false;
  kioskScreenOffSource = null;
  markKioskActivity();
  const overlay = document.getElementById("kiosk-screen-off-overlay");
  // 깨우는 터치(연달아 두 번 누름 포함)가 아래 메뉴 버튼으로 넘어가지 않게 0.4초 동안 투명한 덮개로 받아낸다.
  if (overlay) {
    overlay.style.background = "transparent";
    overlay.style.color = "transparent";
    clearTimeout(kioskScreenWakeTimer);
    kioskScreenWakeTimer = setTimeout(() => {
      if (kioskScreenOff) return;
      overlay.style.display = "none";
      overlay.style.background = "#000";
      overlay.style.color = "rgba(255,255,255,0.18)";
    }, 400);
  }
  setKioskNativeScreenDimmed(false); // 새 APK: 카드 리더도 여기서 다시 열림
  appendDebugLog("[화면] 화면 켜짐", "INFO");
  if (qrSuspendedForScreenOff) {
    qrSuspendedForScreenOff = false;
    if (document.hidden) {
      qrSuspendedForHidden = true; // 보이게 되면 resumeQrScannerAfterHidden이 연다
    } else {
      startCameraScanner(true).then(() => {
        if (!isCameraScanning && !isQrStartPending()) reenableReaderAfterCamera();
      });
    }
  }
}

// 덮개를 누른 터치가 아래 버튼까지 전달되지 않게 기본 동작을 막고 화면만 켠다.
function onKioskScreenOffOverlayTouch(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  wakeKioskScreen();
}

// ---------------- 월페이퍼(사진/영상 슬라이드쇼) + 야간 자동 화면 끄기 ----------------
let kioskScreensaverConfig = {
  enabled: false,
  idle_sec: 180,
  slide_sec: 10,
  night_off_enabled: false,
  night_off_start: "22:00",
  night_off_end: "07:00",
  items: [],
};
let kioskScreensaverActive = false;
let kioskScreensaverIndex = 0;
let kioskScreensaverLastTouchMs = Date.now();
let kioskScreensaverSlideTimer = null;
let kioskScreensaverHudTimer = null;
let kioskScreensaverHudPosIdx = 0;
let kioskScreensaverClockTimer = null;
let kioskScreensaverWakeTimer = null;
let kioskScreensaverCheckTimer = null;
let qrSuspendedForScreensaver = false;
let kioskScreensaverRenderToken = 0;
let kioskScreensaverErrorStreak = 0;
let lastScreensaverKstDate = "";
const KIOSK_SCREENSAVER_HUD_POS = ["pos-br", "pos-bl", "pos-tl", "pos-tr"];

function getKstTimeParts(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 3600000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  const h = kst.getUTCHours();
  const min = kst.getUTCMinutes();
  return {
    dateStr: `${y}-${m}-${d}`,
    month: kst.getUTCMonth() + 1,
    day: kst.getUTCDate(),
    weekday: ["일", "월", "화", "수", "목", "금", "토"][kst.getUTCDay()],
    hours: h,
    minutes: min,
    minutesOfDay: h * 60 + min,
  };
}

function parseHhmmMinutes(hhmm) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || "").trim());
  if (!m) return null;
  const h = Number(m[1]), min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function isWithinKioskNightWindow(cfg, now = new Date()) {
  if (!cfg || !cfg.night_off_enabled) return false;
  const start = parseHhmmMinutes(cfg.night_off_start);
  const end = parseHhmmMinutes(cfg.night_off_end);
  if (start === null || end === null || start === end) return false;
  const cur = getKstTimeParts(now).minutesOfDay;
  if (start < end) return cur >= start && cur < end;
  return cur >= start || cur < end;
}

function markKioskActivity() {
  kioskScreensaverLastTouchMs = Date.now();
}

function hasAnyOpenKioskModal() {
  const ids = ["payment-modal", "repeat-pay-modal", "kiosk-register-modal", "kiosk-pin-modal", "kiosk-admin-modal"];
  return ids.some(id => {
    const el = document.getElementById(id);
    return !!(el && el.style.display && el.style.display !== "none");
  });
}

function isKioskIdleForScreensaver() {
  if (isKioskPaymentProcessing || kioskCardAuthBusy) return false;
  if (Date.now() < noMenuErrorUntil) return false;
  if (hasAnyOpenKioskModal()) return false;
  return true;
}

async function loadKioskScreensaverConfig() {
  if (!currentDeviceUuid || !kioskRegistered) return;
  try {
    const res = await fetch(`${API_BASE}/kiosk/screensaver?device_uuid=${encodeURIComponent(currentDeviceUuid)}`);
    if (!res.ok) return;
    const cfg = await res.json();
    kioskScreensaverConfig = cfg;
    lastScreensaverKstDate = getKstTimeParts().dateStr;
    if (kioskScreensaverActive) {
      const items = Array.isArray(cfg.items) ? cfg.items : [];
      if (!cfg.enabled || items.length === 0) {
        hideKioskScreensaver();
      } else {
        kioskScreensaverIndex = kioskScreensaverIndex % items.length;
        renderCurrentScreensaverSlide();
      }
    }
    reportKioskRemoteState(false);
  } catch (e) {
    console.warn("loadKioskScreensaverConfig error:", e);
  }
}

function updateScreensaverHudClock() {
  const el = document.getElementById("kiosk-screensaver-clock");
  if (!el) return;
  const t = getKstTimeParts();
  const ampm = t.hours < 12 ? "오전" : "오후";
  const h12 = t.hours % 12 || 12;
  const mm = String(t.minutes).padStart(2, "0");
  el.textContent = `${t.month}월 ${t.day}일 (${t.weekday}) · ${ampm} ${h12}:${mm}`;
}

function shiftScreensaverHudPosition() {
  const hud = document.getElementById("kiosk-screensaver-hud");
  if (!hud) return;
  KIOSK_SCREENSAVER_HUD_POS.forEach(cls => hud.classList.remove(cls));
  kioskScreensaverHudPosIdx = (kioskScreensaverHudPosIdx + 1) % KIOSK_SCREENSAVER_HUD_POS.length;
  hud.classList.add(KIOSK_SCREENSAVER_HUD_POS[kioskScreensaverHudPosIdx]);
}

function clearScreensaverTimers() {
  clearTimeout(kioskScreensaverSlideTimer);
  kioskScreensaverSlideTimer = null;
  clearInterval(kioskScreensaverHudTimer);
  kioskScreensaverHudTimer = null;
  clearInterval(kioskScreensaverClockTimer);
  kioskScreensaverClockTimer = null;
}

function cleanupScreensaverStageMedia() {
  const stage = document.getElementById("kiosk-screensaver-stage");
  if (!stage) return;
  stage.querySelectorAll("video").forEach(v => {
    try { v.pause(); } catch (_) {}
    v.removeAttribute("src");
    try { v.load(); } catch (_) {}
  });
  stage.innerHTML = "";
}

function scheduleNextScreensaverSlide(delayMs) {
  clearTimeout(kioskScreensaverSlideTimer);
  const myToken = kioskScreensaverRenderToken;
  kioskScreensaverSlideTimer = setTimeout(() => {
    if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
    const items = kioskScreensaverConfig.items || [];
    if (items.length === 0) { hideKioskScreensaver(); return; }
    kioskScreensaverIndex = (kioskScreensaverIndex + 1) % items.length;
    renderCurrentScreensaverSlide();
  }, Math.max(1500, delayMs));
}

function attachSlideAndSwap(stage, slideEl, myToken) {
  if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
  const oldSlides = [...stage.querySelectorAll(".ks-slide")];
  stage.appendChild(slideEl);
  requestAnimationFrame(() => {
    if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
    slideEl.classList.add("is-active");
  });
  setTimeout(() => {
    oldSlides.forEach(old => {
      old.querySelectorAll("video").forEach(v => {
        try { v.pause(); } catch (_) {}
        v.removeAttribute("src");
        try { v.load(); } catch (_) {}
      });
      old.remove();
    });
  }, 900);
}

function renderCurrentScreensaverSlide() {
  if (!kioskScreensaverActive) return;
  const stage = document.getElementById("kiosk-screensaver-stage");
  const items = kioskScreensaverConfig.items || [];
  if (!stage || items.length === 0) {
    hideKioskScreensaver();
    return;
  }
  clearTimeout(kioskScreensaverSlideTimer);
  kioskScreensaverRenderToken++;
  const myToken = kioskScreensaverRenderToken;
  const idx = kioskScreensaverIndex % items.length;
  const item = items[idx];

  if (item.media_type === "video") {
    const slide = document.createElement("div");
    slide.className = "ks-slide is-video";
    if (item.thumb_url) {
      const bg = document.createElement("img");
      bg.className = "ks-media-backdrop";
      bg.alt = "";
      bg.setAttribute("aria-hidden", "true");
      bg.src = item.thumb_url;
      slide.appendChild(bg);
    }
    const video = document.createElement("video");
    video.className = "ks-media-main ks-media-video";
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    video.autoplay = true;
    video.preload = "auto";
    video.loop = items.length === 1 && !item.duration_sec;

    const finishWithAdvance = () => {
      if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
      if (items.length === 1 && !item.duration_sec) return;
      kioskScreensaverErrorStreak = 0;
      kioskScreensaverIndex = (idx + 1) % items.length;
      renderCurrentScreensaverSlide();
    };
    video.addEventListener("ended", finishWithAdvance, { once: true });
    video.addEventListener("playing", () => { kioskScreensaverErrorStreak = 0; }, { once: true });
    video.addEventListener("error", () => {
      if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
      kioskScreensaverErrorStreak++;
      const retryMs = kioskScreensaverErrorStreak >= items.length ? 15000 : 1500;
      scheduleNextScreensaverSlide(retryMs);
    }, { once: true });

    video.src = item.media_url;
    slide.appendChild(video);
    attachSlideAndSwap(stage, slide, myToken);
    video.play().catch(() => {
      if (!kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
      if (!video.loop) scheduleNextScreensaverSlide(4000);
    });
    if (item.duration_sec) {
      scheduleNextScreensaverSlide(item.duration_sec * 1000);
    } else if (!video.loop) {
      scheduleNextScreensaverSlide(300 * 1000); // ended 이벤트 누락 대비 상한 워치독
    }
    return;
  }

  // 이미지 슬라이드: object-fit: contain + 흐린 배경 복사본 + 느린 Ken Burns 이동
  const imgLoader = new Image();
  let swapped = false;
  const mountImageSlide = () => {
    if (swapped || !kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
    swapped = true;
    kioskScreensaverErrorStreak = 0;
    const slide = document.createElement("div");
    slide.className = `ks-slide is-image ks-kb-${idx % 4}`;
    const bg = document.createElement("img");
    bg.className = "ks-media-backdrop";
    bg.alt = "";
    bg.setAttribute("aria-hidden", "true");
    bg.src = item.media_url;
    const fg = document.createElement("img");
    fg.className = "ks-media-main";
    fg.alt = item.title || "";
    fg.src = item.media_url;
    slide.appendChild(bg);
    slide.appendChild(fg);
    attachSlideAndSwap(stage, slide, myToken);
    const sec = Math.max(3, Number(item.duration_sec || kioskScreensaverConfig.slide_sec || 10));
    scheduleNextScreensaverSlide(sec * 1000);
  };
  imgLoader.onload = mountImageSlide;
  imgLoader.onerror = () => {
    if (swapped || !kioskScreensaverActive || myToken !== kioskScreensaverRenderToken) return;
    swapped = true;
    kioskScreensaverErrorStreak++;
    const retryMs = kioskScreensaverErrorStreak >= items.length ? 15000 : 1500;
    scheduleNextScreensaverSlide(retryMs);
  };
  imgLoader.src = item.media_url;
  if (imgLoader.complete && imgLoader.naturalWidth > 0) mountImageSlide();
}

function showKioskScreensaver(opts = {}) {
  const overlay = document.getElementById("kiosk-screensaver-overlay");
  if (!overlay) return;
  const items = kioskScreensaverConfig.items || [];
  if (items.length === 0) {
    if (opts.force) appendDebugLog("[월페이퍼] 재생할 콘텐츠가 없어 켜지 않았습니다.", "WARN");
    return;
  }
  if (kioskScreenOff) {
    if (!opts.force) return;
    wakeKioskScreen();
  }
  if (kioskScreensaverActive) return;
  if (!opts.force && (!kioskScreensaverConfig.enabled || !kioskServerOnline)) return;

  if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
  clearTimeout(kioskScreensaverWakeTimer);
  kioskScreensaverWakeTimer = null;
  kioskScreensaverActive = true;
  kioskScreensaverErrorStreak = 0;

  // 장바구니에 오래 남은 미결제 수량은 대기 복귀 시 기본 메뉴 상태로 정리한다.
  if (Object.keys(cart).length > 0 || currentDefaultProductId) resetCart();

  // QR 카메라는 끄되(keepReaderPaused: false) USB/내장 NFC 리더는 살려 두어 월페이퍼 중 카드 태깅을 받는다.
  if (!kioskTestMode && (isCameraScanning || isQrStartPending())) {
    stopCameraScanner({ keepReaderPaused: false, reason: "월페이퍼" });
    qrSuspendedForScreensaver = true;
  }

  overlay.classList.remove("is-waking");
  overlay.style.display = "block";
  updateScreensaverHudClock();
  kioskScreensaverClockTimer = setInterval(updateScreensaverHudClock, 15000);
  kioskScreensaverHudTimer = setInterval(shiftScreensaverHudPosition, 90000);
  renderCurrentScreensaverSlide();
  reportKioskRemoteState(false);
  appendDebugLog("[월페이퍼] 시작", "INFO");
}

function hideKioskScreensaver(opts = {}) {
  const overlay = document.getElementById("kiosk-screensaver-overlay");
  kioskScreensaverRenderToken++;
  clearScreensaverTimers();

  if (kioskScreensaverActive) {
    kioskScreensaverActive = false;
    cleanupScreensaverStageMedia();
    if (overlay) {
      if (opts.instant) {
        clearTimeout(kioskScreensaverWakeTimer);
        overlay.classList.remove("is-waking");
        overlay.style.display = "none";
      } else {
        // 깨우는 터치가 아래 메뉴 카드를 누르지 않게 0.4초 동안 투명 덮개로 삼킨다.
        overlay.classList.add("is-waking");
        clearTimeout(kioskScreensaverWakeTimer);
        kioskScreensaverWakeTimer = setTimeout(() => {
          if (kioskScreensaverActive) return;
          overlay.style.display = "none";
          overlay.classList.remove("is-waking");
        }, 400);
      }
    }
    appendDebugLog("[월페이퍼] 해제", "INFO");
  } else if (overlay && opts.instant) {
    overlay.classList.remove("is-waking");
    overlay.style.display = "none";
  }

  if (qrSuspendedForScreensaver) {
    qrSuspendedForScreensaver = false;
    if (opts.transferQrSuspendToScreenOff) {
      qrSuspendedForScreenOff = true;
    } else if (!opts.skipQrResume) {
      if (document.hidden) {
        qrSuspendedForHidden = true;
      } else if (!kioskScreenOff) {
        startCameraScanner(true).then(() => {
          if (!isCameraScanning && !isQrStartPending()) reenableReaderAfterCamera();
        });
      }
    }
  }
  reportKioskRemoteState(false);
}

function onKioskScreensaverTouch(e) {
  if (e) { e.preventDefault(); e.stopPropagation(); }
  hideKioskScreensaver();
  markKioskActivity();
}

function evaluateKioskIdleAndNightSchedule() {
  if (!kioskRegistered) return;

  const curKstDate = getKstTimeParts().dateStr;
  if (lastScreensaverKstDate && curKstDate !== lastScreensaverKstDate) {
    loadKioskScreensaverConfig();
  }

  // 아침 종료 시각 도래 시, 야간 자동으로 꺼졌던 화면만 자동으로 다시 켠다(수동 화면 끄기는 유지).
  if (kioskScreenOff && kioskScreenOffSource === "night" && !isWithinKioskNightWindow(kioskScreensaverConfig)) {
    wakeKioskScreen();
    return;
  }
  if (kioskScreenOff) return;
  if (document.hidden || kioskTestMode) return;
  if (!isKioskIdleForScreensaver()) {
    markKioskActivity();
    return;
  }

  const idleMs = Math.max(15, Number(kioskScreensaverConfig.idle_sec) || 180) * 1000;
  if (Date.now() - kioskScreensaverLastTouchMs < idleMs) return;

  if (isWithinKioskNightWindow(kioskScreensaverConfig)) {
    if (Object.keys(cart).length > 0 || currentDefaultProductId) resetCart();
    turnOffKioskScreen({ source: "night" });
    return;
  }

  if (!kioskScreensaverActive && kioskServerOnline && kioskScreensaverConfig.enabled && (kioskScreensaverConfig.items || []).length > 0) {
    showKioskScreensaver();
  }
}

function initKioskScreensaver() {
  if (kioskScreensaverCheckTimer) return;
  markKioskActivity();
  const onUserAction = () => markKioskActivity();
  document.addEventListener("pointerdown", onUserAction, { passive: true });
  document.addEventListener("touchstart", onUserAction, { passive: true });
  document.addEventListener("change", onUserAction, { passive: true });
  window.addEventListener("keydown", () => {
    if (!kioskScreensaverActive && !kioskScreenOff) markKioskActivity();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !kioskScreensaverActive && !kioskScreenOff) markKioskActivity();
  });
  kioskScreensaverCheckTimer = setInterval(evaluateKioskIdleAndNightSchedule, 5000);
}

// 설정 진입 PIN 화면 숫자 키패드(#redesign) - 위 등록 화면 키패드(initKioskRegisterPinKeypad)와
// 동일한 패턴.
function initKioskPinKeypad() {
  const keypad = document.getElementById("kiosk-pin-keypad");
  if (!keypad) return;
  keypad.querySelectorAll(".pin-key[data-digit]").forEach(btn => {
    btn.addEventListener("click", () => appendKioskPinDigit("kiosk-pin-input", btn.dataset.digit));
  });
  document.getElementById("kiosk-pin-backspace")?.addEventListener("click", () => removeKioskPinDigit("kiosk-pin-input"));
}

// 설정 진입 방식(#admin-account) - "pin"이면 PIN 키패드, "account"면 관리자 권한 회원의 QR·NFC 태그.
// 서버(/api/auth-config?device_uuid= kiosk)가 이 키오스크 설정값으로 고르며(관리자 앱 키오스크 상세에서
// 키오스크마다 선택), 관리자 권한 회원이 없으면 "pin"을 준다.
let kioskAdminAuthMode = "pin";

function isKioskCardAuthPending() {
  const modal = document.getElementById("kiosk-pin-modal");
  return kioskAdminAuthMode === "account" && !!modal && modal.style.display !== "none";
}

async function openKioskAdminPinModal() {
  let mode = "pin";
  try {
    const res = await fetch(`${API_BASE}/auth-config?device_uuid=${encodeURIComponent(currentDeviceUuid || "")}`);
    if (res.ok) mode = (await res.json()).kiosk || "pin";
  } catch (e) { /* 서버 연결 실패 - PIN 창으로 두고, 인증 시 오류 안내 */ }
  kioskAdminAuthMode = mode;
  const card = mode === "account";
  document.getElementById("kiosk-card-auth-section").style.display = card ? "" : "none";
  document.getElementById("kiosk-pin-auth-section").style.display = card ? "none" : "";
  document.getElementById("kiosk-pin-submit-btn").style.display = card ? "none" : "";
  const desc = document.getElementById("kiosk-auth-desc");
  desc.innerText = "키오스크 설정을 변경하려면 PIN을 입력하세요.";
  desc.style.display = card ? "none" : "";
  const status = document.getElementById("kiosk-card-auth-status");
  if (status) status.innerText = "";

  if (card) {
    // QR을 읽으려면 카메라가 켜져 있어야 한다 - 꺼져 있었으면 이 창이 떠 있는 동안만 켠다(닫을 때
    // resumeQrAfterSettings가 이 기기의 원래 켜짐 상태로 되돌림). 이때 읽힌 QR/NFC는 결제가 아니라
    // 인증으로 간다(triggerKioskPayment 맨 위).
    if (!isCameraScanning) startCameraScanner(true);
  } else if (isCameraScanning) {
    // 설정 화면에 있는 동안엔 QR이 켜져 있으면 꺼둔다(설정 중에 QR이 비쳐 결제가 나가지 않게). 켜짐
    // 상태 기억(somang_kiosk_qr_enabled)은 그대로 두고, PIN 취소/설정 닫기 때 resumeQrAfterSettings()가
    // 다시 켠다(2026-11-07 - 예전엔 꺼진 채로 남아 배지를 다시 탭해야 했다).
    stopCameraScanner();
  }

  // 설정 화면은 매번 다시 인증해야 한다 - 이전엔 sessionStorage에 인증 여부를
  // 저장해뒀다가 같은 세션이면 바로 열어줬는데, 키오스크 단말기 특성상
  // 브라우저 세션이 며칠씩 유지되는 경우가 많아 사실상 최초 1회 인증 이후로는
  // 아무나 설정에 들어갈 수 있는 문제가 있었다.
  kioskShowModal("kiosk-pin-modal");
  const input = document.getElementById("kiosk-pin-input");
  if (input) { input.value = ""; if (!card) input.focus(); }
}

let kioskCardAuthBusy = false;

async function verifyKioskAdminCard(cardUid) {
  if (kioskCardAuthBusy || !cardUid) return;
  kioskCardAuthBusy = true;
  const status = document.getElementById("kiosk-card-auth-status");
  if (status) { status.style.color = "var(--text-muted)"; status.innerText = "확인 중…"; }
  try {
    const res = await fetch(`${API_BASE}/admin/verify-auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card_uid: cardUid, surface: "kiosk", device_uuid: currentDeviceUuid })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.token) {
      appendDebugLog(`[ADMIN] ${data.admin_name || "관리자"} QR·NFC로 설정 진입`, "SUCCESS");
      enterKioskAdminSettings(data.token);
    } else {
      if (status) { status.style.color = "var(--icon-danger)"; status.innerText = data.detail || "인증하지 못했어요."; }
      appendDebugLog(`[ADMIN] 설정 진입 거절: ${data.detail || res.status}`, "WARN");
      if (res.status === 400) openKioskAdminPinModal(); // 방식이 PIN으로 바뀐 경우
    }
  } catch (err) {
    console.error("Kiosk admin card auth error:", err);
    if (status) { status.style.color = "var(--icon-danger)"; status.innerText = "서버에 연결하지 못했어요."; }
  } finally {
    setTimeout(() => { kioskCardAuthBusy = false; }, 1500);
  }
}

// 인증 성공 → 설정 화면. 설정 화면에선 QR로 결제가 나가지 않게 카메라를 끈다(닫을 때 원래대로).
function enterKioskAdminSettings(token) {
  kioskAdminToken = token;
  sessionStorage.setItem("kiosk_admin_token", kioskAdminToken);
  kioskHideModal("kiosk-pin-modal");
  if (isCameraScanning) stopCameraScanner();
  openKioskAdminModal();
}

function closeKioskPinModal() {
  kioskHideModal("kiosk-pin-modal");
  resumeQrAfterSettings();
}

// 설정(PIN 창/설정 화면)을 나올 때 - 테스트 모드면 시뮬레이션 화면을, 아니면 이 기기에서 켜 두었던
// 실제 QR 스캐너를 다시 켠다(openKioskAdminPinModal()이 진입 시 꺼둔 것).
function resumeQrAfterSettings() {
  if (kioskTestMode) {
    if (!isCameraScanning) startCameraScanner();
  } else if (isCameraScanning && !kioskQrSavedOn()) {
    stopCameraScanner(); // QR·NFC 인증 창 때문에 잠깐 켰던 카메라
  } else {
    restoreKioskQrScanner();
  }
}

async function verifyKioskAdminPin() {
  const pinInput = document.getElementById("kiosk-pin-input");
  const pin = pinInput ? pinInput.value.trim() : "";
  if (!pin) return;

  try {
    const res = await fetch(`${API_BASE}/admin/verify-pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pin, surface: "kiosk", device_uuid: currentDeviceUuid })
    });
    const data = await res.json().catch(() => ({}));

    if (res.ok && data.token) {
      // closeKioskPinModal()을 쓰면 설정 화면으로 넘어가는 순간 QR이 다시 켜진다 - 창만 닫는다.
      enterKioskAdminSettings(data.token);
      appendDebugLog("[ADMIN] 단말기 관리자 모드 진입 성공", "SUCCESS");
    } else if (res.status === 400 && data.detail) {
      alert(data.detail); // 방식이 QR·NFC로 바뀐 경우
      openKioskAdminPinModal();
    } else if (res.status === 429) {
      alert(data.detail || "PIN 시도 횟수를 초과했습니다. 잠시 후 다시 시도하세요.");
    } else {
      alert("PIN 번호가 올바르지 않습니다.");
      appendDebugLog("[ADMIN] 잘못된 PIN 입력 시도", "ERROR");
      if (pinInput) pinInput.value = "";
    }
  } catch (err) {
    console.error("Kiosk admin PIN auth error:", err);
    alert("서버 연결 오류. 잠시 후 다시 시도하세요.");
  }
}

// 화면 방향 강제 전환.
// Android 네이티브 래퍼 안에서는 Screen Orientation API의 lock()이 전체화면(Fullscreen API)
// 상태가 아니면 지원되지 않아 항상 실패하므로, AndroidInterface.setOrientation()으로
// 네이티브 Activity.setRequestedOrientation()을 직접 호출한다 (설치 여부와 무관하게 동작).
// 일반 브라우저(홈 화면에 설치된 PWA 등)에서는 기존처럼 Screen Orientation API를 사용한다.
function setKioskOrientation(mode) {
  if (window.AndroidInterface && typeof window.AndroidInterface.setOrientation === "function") {
    try {
      window.AndroidInterface.setOrientation(mode);
      appendDebugLog(`[화면 방향] ${mode === "portrait" ? "세로" : "가로"} 모드로 전환 요청 (Android 네이티브)`, "SUCCESS");
      updateKioskOrientationButtonsUI(mode);
    } catch (e) {
      appendDebugLog(`[화면 방향] Android 네이티브 전환 실패: ${e}`, "ERROR");
    }
    return;
  }

  if (!screen.orientation || typeof screen.orientation.lock !== "function") {
    appendDebugLog("[화면 방향] 이 환경에서는 화면 방향 고정을 지원하지 않습니다.", "WARN");
    alert("화면 방향 전환은 홈 화면에 설치된 앱 상태에서만 지원됩니다.");
    return;
  }

  screen.orientation.lock(mode).then(() => {
    appendDebugLog(`[화면 방향] ${mode === "portrait" ? "세로" : "가로"} 모드로 전환되었습니다.`, "SUCCESS");
    updateKioskOrientationButtonsUI(mode);
  }).catch(err => {
    appendDebugLog(`[화면 방향] 전환 실패: ${err.name} - ${err.message}`, "ERROR");
    alert(`화면 방향 전환에 실패했습니다. (${err.name})\n홈 화면에 설치된 앱 상태인지 확인해주세요.`);
  });
}

// #redesign - 화면 테마와 동일한 .seg-control 패턴으로.
function updateKioskOrientationButtonsUI(activeMode) {
  const portraitBtn = document.getElementById("k-orientation-portrait-btn");
  const landscapeBtn = document.getElementById("k-orientation-landscape-btn");
  [[portraitBtn, "portrait"], [landscapeBtn, "landscape"]].forEach(([btn, mode]) => {
    if (!btn) return;
    btn.classList.toggle("is-on", mode === activeMode);
  });
}

function openKioskAdminModal() {
  kioskShowModal("kiosk-admin-modal");
  updateKioskTestModeUI();
  updateKioskOrientationButtonsUI(screen.orientation ? screen.orientation.type.split("-")[0] : null);
}

function closeKioskAdminModal() {
  kioskHideModal("kiosk-admin-modal");
  resumeQrAfterSettings();
}

function switchKioskAdminTab(tabName) {
  const menuSec = document.getElementById("kiosk-admin-menu-sec");
  const debugSec = document.getElementById("kiosk-admin-debug-sec");
  const btnMenu = document.getElementById("kiosk-tab-btn-menu");
  const btnDebug = document.getElementById("kiosk-tab-btn-debug");

  const isMenu = tabName === 'menu';
  menuSec.style.display = isMenu ? "block" : "none";
  debugSec.style.display = isMenu ? "none" : "block";
  // #redesign - .seg-control(style.css)로 교체, 활성 탭만 .is-on.
  btnMenu.classList.toggle("is-on", isMenu);
  btnDebug.classList.toggle("is-on", !isMenu);
}

// 이 단말기에 노출할 메뉴 그리드 (전체 카탈로그 기준 - 메뉴 자체는 어느 단말기에서든
// 추가/수정/삭제 가능하고, 여기서는 "이 단말기에 보여줄지"만 정한다) - admin.js의 단말기별
// 메뉴 배정 화면(.kiosk-menu-assign-grid, renderKioskDetail)과 동일한 카드형 UI/동작으로
// 통일했다: 카드를 누르면 즉시 assigned 상태가 뒤집히고(체크박스 없이) 바로 저장된다.
function renderKioskAssignedChecklist() {
  const container = document.getElementById("k-assigned-products-checklist");
  if (!container) return;
  container.innerHTML = "";

  if (products.length === 0) {
    container.innerHTML = `<span style="font-size: 0.8rem; color: var(--text-muted);">등록된 메뉴가 없습니다.</span>`;
    return;
  }

  container.innerHTML = products.map(p => `
    <div class="menu-card ${currentAssignedProducts.includes(p.id) ? 'assigned' : ''}" data-product-id="${p.id}" onclick="toggleKioskAssignedProduct(${p.id})">
      <span class="menu-toggle-badge"><svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 6 6L20 6"/></svg></span>
      <div>
        <div class="menu-name">${p.name}</div>
        <div class="menu-price">일반 ${p.price_general.toLocaleString()}원</div>
        <div class="menu-price-senior">시니어·어린이 ${p.price_senior.toLocaleString()}원</div>
      </div>
    </div>
  `).join("");
}

// 카드 클릭 시 즉시 시각적으로 토글하고(admin.js toggleKioskProduct와 동일한 즉각 피드백
// 느낌) 바로 저장 - 별도 체크박스/저장 버튼 없이 한 번의 클릭으로 끝난다.
function toggleKioskAssignedProduct(productId) {
  const card = document.querySelector(`#k-assigned-products-checklist .menu-card[data-product-id="${productId}"]`);
  if (card) card.classList.toggle("assigned");
  saveKioskDeviceSettings();
}

function playSpeech(text) {
  // 1순위: Android Native JavascriptInterface TTS (가장 안정적)
  if (window.AndroidInterface && typeof window.AndroidInterface.speakText === 'function') {
    try {
      window.AndroidInterface.speakText(text);
      return;
    } catch (e) {
      console.warn('AndroidInterface.speakText failed:', e);
    }
  }
  // 2순위: Web SpeechSynthesis API
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ko-KR';
      utterance.rate = 1.0;
      utterance.volume = 1.0;
      // Android WebView 첫 utterance 묵음 버그 우회: 빈 발화 후 실 발화
      const dummy = new SpeechSynthesisUtterance('');
      dummy.onend = () => window.speechSynthesis.speak(utterance);
      window.speechSynthesis.speak(dummy);
    } catch (e) {
      console.warn('speechSynthesis failed:', e);
    }
  }
}

function switchAdminTab(tabName) {
  const menuTab = document.getElementById("admin-tab-menu");
  const cardTab = document.getElementById("admin-tab-card");
  const logTab = document.getElementById("admin-tab-log");

  if (menuTab) menuTab.style.display = tabName === "menu" ? "block" : "none";
  if (cardTab) cardTab.style.display = tabName === "card" ? "block" : "none";
  if (logTab) logTab.style.display = tabName === "log" ? "block" : "none";

  if (tabName === "card") {
    loadKioskUsersForCardIssue();
  }
}

async function loadKioskUsersForCardIssue() {
  const select = document.getElementById("kiosk-card-user-select");
  if (!select) return;

  try {
    const res = await kioskAdminFetch(`${API_BASE}/users`);
    if (res.ok) {
      const users = await res.json();
      select.innerHTML = '<option value="">-- 어르신/회원 선택 --</option>' + users.map(u => `<option value="${u.id}">[${u.user_type === 'SENIOR' ? '시니어' : u.user_type === 'CHILD' ? '어린이' : '일반'}] ${u.name} (${u.phone || u.account_number || '연락처없음'})</option>`).join("");
    }
  } catch (e) {
    console.error("loadKioskUsersForCardIssue error:", e);
  }
}

async function issueKioskCardToUser() {
  const userId = document.getElementById("kiosk-card-user-select").value;
  const cardUid = document.getElementById("kiosk-scanned-card-uid").value.trim();

  if (!userId) {
    alert("발급 대상 회원을 선택해 주세요.");
    return;
  }
  if (!cardUid) {
    alert("실물 카드를 단말기에 대시거나 카드 번호(UID)를 입력해 주세요.");
    return;
  }
  if (isPhonePayToken(cardUid)) {
    alert(PHONE_CARD_REJECT_MSG);
    return;
  }

  try {
    const res = await kioskAdminFetch(`${API_BASE}/admin/cards`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        card_uid: cardUid,
        card_name: "키오스크 현장 대리 발급 실물 카드",
        card_type: "NFC",
        user_id: parseInt(userId)
      })
    });

    if (res.ok) {
      alert(`🎉 [현장 실물 카드 발급 완료!]\n카드 UID: ${cardUid}\n선택하신 회원 계정에 1:1 발급되었습니다.`);
      document.getElementById("kiosk-scanned-card-uid").value = "";
      appendDebugLog(`💳 [현장 대리 발급 성공] UID: ${cardUid}`, "SUCCESS");
    } else {
      const errData = await res.json();
      alert(`발급 실패: ${errData.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("Issue card error:", err);
    alert("서버 통신 중 에러가 발생했습니다.");
  }
}

// 결제 결과 팝업(#redesign) - 예전엔 이 함수를 어디서도 호출하지 않아 죽은 코드였다: 실제
// 결제 성공/실패는 화면 가장자리 글로우 + 음성 안내뿐이었는데, 시끄러운 매장이라 음성을
// 놓치거나 볼륨이 꺼져 있으면 실패 사유를 알 방법이 전혀 없었다(맨 위 triggerKioskPayment의
// "결과 팝업이 열려 있으면 태깅 무시" 가드도 이 모달을 전제로 짜여 있었다 - 실제로는 한 번도
// 안 열려서 항상 무효였음). triggerKioskPayment/simulateKioskPayment에서 다시 연결하면서,
// 라이트 테마에서 안 보이던 하드코딩 다크 전용 색(성공 박스 rgba(15,23,42,.8), 실패 글자
// #f8fafc - 실패 사유가 안 읽히는 버그였다)도 테마 토큰으로 바꿨다.
// data: 성공 시 결제 API 응답 그대로({user_type,user_name,total_amount,balance_after}),
// 실패 시 {title, message} - 유형별 안내(잔액 부족/미등록 카드/기타)는 호출부에서 결정한다.
//
// #redesign(2026-09-03) - 폰 가로모드(예: 844x390)에서 성공 모달 내용이 .modal-box-large의
// max-height:86vh + overflow:hidden에 걸려 "결제 차감 금액"/안내문이 통째로 안 보이게
// 잘리던 버그를 발견 - #modal-box에 overflow-y:auto를 얹어 잘리는 대신 스크롤되게 했다
// (style.css 참고). 동시에 사용자 피드백 반영: 닫기 버튼 제거하고 오버레이 어디를 눌러도
// 닫히게(kiosk.html #payment-modal의 onclick="closeModal()"), 자동 닫힘 5초→3초로 단축,
// "N초 후 자동 전환" 카운트다운 안내문 제거.
function showModal(isSuccess, data) {
  const modal = document.getElementById("payment-modal");
  const modalBox = document.getElementById("modal-box");
  if (modal) {
    modal.style.display = 'flex';
    modal.classList.add("active");
  }

  clearTimeout(window._kioskModalAutoCloseTimer);

  if (isSuccess) {
    modalBox.style.borderColor = "var(--accent-emerald)";
    modalBox.innerHTML = `
      <div class="modal-result-icon" style="color: var(--accent-emerald);" data-icon="check"></div>
      <h1 class="modal-result-title" style="color: var(--text-main);">결제 승인 완료</h1>
      <div class="modal-result-name-row">
        <span class="badge-tag ${data.user_type === '시니어' || data.user_type === '어린이' ? 'badge-senior' : 'badge-general'}">${data.user_type}</span>
        <strong class="modal-result-name" style="color: var(--text-main);">${data.user_name}님</strong>
      </div>
      <!-- #redesign - 차감 금액을 먼저(위), 남은 잔액을 그 아래에 둔다. 세로 공간이 부족해
           스크롤이 필요한 화면(폰 가로모드 등)에서는 .modal-amount-box가 좌/우 2열로 바뀌고
           글자 크기/여백도 vh에 비례해 함께 줄어들어(style.css .modal-result-*/.modal-amount-*
           clamp 참고) 어떤 높이든 스크롤 없이 다 보이게 한다 - 그때도 순서는 그대로 유지
           (차감 금액 좌측, 잔액 우측). -->
      <div class="modal-amount-box">
        <div class="modal-amount-col">
          <div class="modal-amount-label">결제 금액</div>
          <div class="modal-amount-value">${data.total_amount.toLocaleString()}원</div>
        </div>
        <div class="modal-amount-col">
          <div class="modal-amount-label">결제 후 남은 잔액</div>
          <div class="modal-amount-value-hero">${data.balance_after.toLocaleString()}원</div>
        </div>
      </div>
    `;
    hydrateIconPlaceholders(modalBox);
  } else {
    modalBox.style.borderColor = "var(--accent-rose)";
    modalBox.innerHTML = `
      <div class="modal-result-icon" style="color: var(--accent-rose);" data-icon="alert"></div>
      <h1 class="modal-result-title" style="color: var(--accent-rose);">${data.title}</h1>
      <p class="modal-result-message">${data.message}</p>
    `;
    hydrateIconPlaceholders(modalBox);
  }

  // 자동 닫힘(#redesign) - 손님이 못 눌러도(또는 안 눌러도) 다음 손님을 위해 화면이 저절로
  // 복귀한다. 성공/실패 공통 3초.
  window._kioskModalAutoCloseTimer = setTimeout(closeModal, 3000);
}

function closeModal() {
  clearTimeout(window._kioskModalAutoCloseTimer);
  const modal = document.getElementById("payment-modal");
  if (modal) {
    modal.style.display = 'none';
    modal.classList.remove("active");
  }
  resetCart(); // 결제 결과 팝업 닫힘 시 기본 자동 결제 메뉴로 장바구니 자동 복원
}

function triggerKioskDetectionFeedback() {
  // 1. 진동 피드백
  if (navigator.vibrate) {
    try {
      navigator.vibrate(100);
      navigator.vibrate([100]);
    } catch (e) {
      console.log("Vibration not allowed or supported yet:", e);
    }
  }

  // 2. 오디오 피드백 (800Hz 삑 소리)
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } catch (e) {
    console.log("Audio feedback context block:", e);
  }
}

// 실제 NFC 스캔 가동 핵심 함수 - initWebNFC()의 자동 재시도, toggleKioskNfcReader()의 수동 탭
// 양쪽에서 호출된다.
async function startKioskNfcScan() {
  if (kioskNdefReader) return; // 이미 실행 중

  // 내장 NFC(폰 자체 NFC)와 카메라(QR)는 실기기 테스트로 동시 사용이 안 되는 게 확인됐다(#34
  // 후속). QR 켤 때 내장 NFC를 끄는 반대 방향은 이미 있었으니(shouldPauseReaderForCamera()),
  // 이 방향도 대칭으로 처리 - NFC를 켜기 직전에 QR이 돌고 있으면 먼저 끈다. initWebNFC()의
  // 자동 재시도 경로(페이지 로드 시 "QR 스캐너 켜기" 상시모드가 먼저 카메라를 켠 경우 포함)와
  // 수동 탭 양쪽 모두 이 함수를 거치므로 여기 한 곳에서 처리하면 충분하다.
  if (isCameraScanning) {
    stopCameraScanner();
    appendDebugLog("[Web NFC] QR 스캐너가 켜져 있어 먼저 껐습니다 (내장 NFC와 동시 사용 불가).", "INFO");
  }

  let scanTimeoutId = null;

  // 실패/타임아웃 시 항상 비활성 상태로 복구
  const resetNfcStatus = () => updateNfcReaderStatusUI("NONE");

  try {
    kioskNdefReader = new NDEFReader();
    kioskNfcAbortController = new AbortController();

    // NDEF 규격 카드 감지 리스너 (scan() 호출 전에 사전 등록)
    kioskNdefReader.addEventListener("reading", event => {
      if (kioskNfcScanCooldown) return;
      kioskNfcScanCooldown = true;
      setTimeout(() => { kioskNfcScanCooldown = false; }, 1000);

      // admin.js의 Web NFC 카드 등록 경로는 serialNumber를 대문자로 강제하는데(brower 자체는
      // 소문자 콜론 헥스로 내려줌) 여기는 그대로 흘려보내고 있어서, 등록 때와 결제 스캔 때
      // 문자열 대소문자가 달라 같은 카드가 "등록되지 않은 식별자"로 오판되는 원인이 됐다.
      const serialNum = (event.serialNumber || "RAW_HCE_NO_SERIAL").toUpperCase();

      // 1. 디버그 로그 및 피드백 최우선 실행 (NDEF 레코드 파싱 예외로 인한 로그 누락 차단)
      appendDebugLog(`📡 [Web NFC] 실물 NFC/스마트폰 스캔 원시 데이터 감지!`, "SUCCESS");
      appendDebugLog(`  ├─ 💳 보안 HCE 시리얼 번호 (UID): ${serialNum}`, "WARN");
      appendDebugLog(`  └─ ⏱️ 감지 시각: ${new Date(event.timeStamp || Date.now()).toLocaleTimeString()}`, "INFO");

      try {
        triggerKioskDetectionFeedback();
      } catch (e) {
        console.warn("NFC feedback error:", e);
      }

      // 2. NDEF 레코드 안전 디코딩
      let recordsDetails = [];
      try {
        if (event.message && event.message.records) {
          for (const record of event.message.records) {
            let textData = "Binary/HEX Payload";
            if (record.data) {
              try {
                const textDecoder = new TextDecoder(record.encoding || "utf-8");
                textData = textDecoder.decode(record.data);
              } catch (e) { }
            }
            recordsDetails.push(`[Type: ${record.recordType || 'unknown'}, Payload: ${textData}]`);
          }
        }
      } catch (err) {
        console.warn("NDEF records decode error:", err);
      }

      if (recordsDetails.length > 0) {
        appendDebugLog(`  └─ 📑 NDEF 레코드 토큰: ${recordsDetails.join(" / ")}`, "INFO");
      }

      triggerKioskPayment(serialNum);
    });

    // 비NDEF/스마트폰 HCE 접촉 감지 리스너 (scan() 호출 전에 사전 등록)
    kioskNdefReader.addEventListener("readingerror", event => {
      if (kioskNfcScanCooldown) return;
      kioskNfcScanCooldown = true;
      setTimeout(() => { kioskNfcScanCooldown = false; }, 1000);

      const rawHceToken = `HCE_EVENT_TOKEN_${Math.floor(event.timeStamp || Date.now())}`;

      // 디버그 로그 및 피드백 최우선 실행
      appendDebugLog(`⚡ [Web NFC] 스마트폰 HCE 접촉 감지! (미등록/보안 가상 카드)`, "WARN");
      appendDebugLog(`  ├─ 💳 원시 HCE 식별 토큰: ${rawHceToken}`, "WARN");
      appendDebugLog(`  └─ 💡 미등록 폰인 경우 위 토큰(${rawHceToken})을 회원 계정에 등록하시면 즉시 구별 결제됩니다!`, "INFO");

      try {
        triggerKioskDetectionFeedback();
      } catch (e) {
        console.warn("NFC feedback error:", e);
      }

      triggerKioskPayment(rawHceToken);
    });

    // scan()이 하드웨어 미지원이나 권한 대화상자 먹통 등으로 영영 응답하지 않을 경우를 대비한 안전장치.
    // 8초 안에 성공/실패 응답이 없으면 타임아웃으로 간주하고 버튼을 복구한다.
    const timeoutPromise = new Promise((_, reject) => {
      scanTimeoutId = setTimeout(() => reject(Object.assign(new Error("NFC 권한 요청 응답 시간 초과"), { name: "TimeoutError" })), 8000);
    });

    await Promise.race([
      kioskNdefReader.scan({ signal: kioskNfcAbortController.signal }),
      timeoutPromise
    ]);
    clearTimeout(scanTimeoutId);

    currentReaderMode = "WEB_NFC";
    appendDebugLog("🎉 [Web NFC] 안드로이드 NFC 센서 권한 허용 및 스캔 가동 성공!", "SUCCESS");
    updateNfcReaderStatusUI("WEB_NFC");
  } catch (err) {
    clearTimeout(scanTimeoutId);
    kioskNdefReader = null;
    kioskNfcAbortController = null;
    if (err.name === 'AbortError') {
      // 카메라 사용을 위해 의도적으로 중단시킨 경우 - 에러로 취급하지 않음
      appendDebugLog("[Web NFC] 카메라 사용을 위해 일시 중단되었습니다.", "INFO");
      resetNfcStatus();
    } else if (err.name === 'TimeoutError') {
      appendDebugLog("[Web NFC] NFC 권한 요청이 응답 없이 시간 초과되었습니다. 기기의 NFC 지원 여부/설정을 확인해주세요.", "ERROR");
      resetNfcStatus();
    } else if (err.name === 'NotAllowedError' || String(err).includes('permission')) {
      // 조용히 실패 → 비활성 상태로 복구만 하고 알림 없음 (스캐너/권한이 준비되면 다음 자동 시도에서 가동됨)
      appendDebugLog("[Web NFC] NFC 권한이 허용되지 않았습니다. 리더 연결 상태를 확인해주세요.", "INFO");
      resetNfcStatus();
    } else {
      appendDebugLog(`[Web NFC] 오류: ${err}`, "ERROR");
      console.error("NFC scan error:", err);
      resetNfcStatus();
    }
  }
}

// 카메라 사용을 위해 진행 중인 Web NFC 스캔을 중단 (내장 센서 전용 - 외부 리더에는 영향 없음)
function stopKioskNfcScan() {
  if (kioskNfcAbortController) {
    kioskNfcAbortController.abort();
  }
  kioskNdefReader = null;
  kioskNfcAbortController = null;
}


// Android 네이티브 브릿지에 현재 리더 모드를 동기 조회 (getCurrentReaderMode 미지원 구버전 APK 대비 방어)
function queryAndroidReaderMode() {
  if (window.AndroidInterface && typeof window.AndroidInterface.getCurrentReaderMode === "function") {
    try {
      return window.AndroidInterface.getCurrentReaderMode();
    } catch (e) {
      appendDebugLog(`⚠️ [Android Native] 리더 상태 조회 실패: ${e}`, "WARN");
    }
  }
  return "UNKNOWN";
}

function initWebNFC() {
  // Android 네이티브 앱 환경 감지 (AndroidInterface 존재 여부)
  // WebView는 Web NFC scan()을 지원 안 함 — 하드웨어 NFC 전용
  if (window.AndroidInterface) {
    const mode = queryAndroidReaderMode();
    currentReaderMode = mode;
    updateNfcReaderStatusUI(mode);
    appendDebugLog(`🎉 [Android Native App] 네이티브 하드웨어 리더 가동 완료! 현재 모드: ${mode}`, "SUCCESS");
    return;
  }

  if (!('NDEFReader' in window)) {
    appendDebugLog("[Web NFC] 모바일 브라우저 NFC 미지원 (시뮬레이션 모드 활성화)", "INFO");
    return;
  }

  // 권한이 "이미" 허용된 상태라면(과거에 아래 toggleKioskNfcReader()로 한 번 허용받은
  // 뒤 재방문한 경우) scan()이 사용자 제스처 없이도 조용히 성공한다 - 자동 재가동 시도.
  // 아직 한 번도 허용받은 적 없다면 브라우저가 permission prompt 자체를 띄우지 않고
  // NotAllowedError로 즉시 실패한다(#34 후속 - Web NFC scan()은 스펙상 최초 권한 요청 시
  // "user gesture(transient activation)" 안에서 호출돼야만 브라우저가 프롬프트를 띄운다;
  // DOMContentLoaded 같은 자동 실행 컨텍스트에서는 절대 권한 창이 뜨지 않는다). 최초 허용은
  // 아래 nfc-activate-btn 탭 → toggleKioskNfcReader()에서만 가능하다.
  appendDebugLog("[Web NFC] NFC 센서 자동 가동 시도 중... (이미 허용된 경우에만 성공)", "INFO");
  startKioskNfcScan();
}

// nfc-activate-btn 탭 핸들러 - 켜져 있으면 끄고, 꺼져 있으면 켠다.
// 켤 때: Web NFC의 최초 권한 프롬프트는 user gesture 안에서 호출된 scan()에서만 뜨므로,
// initWebNFC()의 자동 시도만으로는 최초 허용이 불가능하다 - 이 클릭 이벤트 자체가 user
// gesture가 되어 scan()이 실제 권한 대화상자를 띄운다.
// 끌 때: currentReaderMode를 명시적으로 "NONE"으로 남겨야 한다 - startCameraScanner()가
// 카메라 사용 중 리더를 일시정지시킬 때는 mode를 안 건드리고 kioskNdefReader만 비우는데
// (카메라 종료 후 "원래 켜져 있었으니 재가동" 판단 기준이 mode이므로), 여기서도 mode를
// 안 건드리면 사용자가 수동으로 껐어도 다음 카메라 온/오프 사이클에서 되살아나 버린다.
function toggleKioskNfcReader() {
  if (window.AndroidInterface) {
    // 네이티브 앱은 하드웨어 리더를 자동 관리하지만, USB 권한 창이 화면 고정 안내와 겹쳐 닫히거나 거절되면
    // 리더가 꺼진 채로 남는다 - 칩을 누르면 권한 창을 다시 띄우고 리더 세션을 새로 연다(2026-11-24).
    // 끄는 동작은 없다(키오스크에서 리더를 끌 일이 없음). 구버전 APK엔 이 메서드가 없어 예전처럼 표시만 한다.
    if (typeof window.AndroidInterface.retryCardReader === "function") {
      appendDebugLog("[카드 리더] 탭으로 리더 재연결 요청", "INFO");
      updateNfcReaderStatusUI("NONE");
      try {
        window.AndroidInterface.retryCardReader();
      } catch (e) {
        appendDebugLog(`⚠️ [카드 리더] 재연결 요청 실패: ${e}`, "WARN");
      }
    }
    return;
  }
  if (!('NDEFReader' in window)) return; // 브라우저가 Web NFC 자체를 미지원

  if (kioskNdefReader) {
    stopKioskNfcScan();
    currentReaderMode = "NONE";
    updateNfcReaderStatusUI("NONE");
    appendDebugLog("[Web NFC] 탭으로 NFC 스캔을 껐습니다.", "INFO");
  } else {
    appendDebugLog("[Web NFC] 탭으로 NFC 권한 요청 시작...", "INFO");
    startKioskNfcScan();
  }
}

// qr-status-indicator 탭 핸들러 - 켜져 있으면 끄고, 꺼져 있으면 켠다. QR을 켜고 끄는 유일한
// 방법이라 결제/모달 흐름이 끝나도 자동으로 다시 켜지지 않는다 - 다음에도 쓰려면 다시 탭한다.
// 켜고 끈 상태는 이 기기에 기억해 두고, 앱을 다시 켜면 그대로 복원한다(restoreKioskQrScanner,
// 2026-11-07 사용자 요청 "한번 활성화한 디바이스는 켤 때 자동으로").
const KIOSK_QR_ENABLED_KEY = "somang_kiosk_qr_enabled";

function saveKioskQrEnabled(on) {
  try { localStorage.setItem(KIOSK_QR_ENABLED_KEY, on ? "1" : "0"); } catch (e) { /* 저장 불가 기기 - 자동 복원만 안 됨 */ }
}

function toggleKioskQrScanner() {
  qrSuspendedForRemote = false;
  // 카메라를 여는 중(권한/장치 대기)에 다시 탭하면 "끄기"로 본다 - 배지가 아직 비활성으로 보여도 곧 켜질
  // 참이었으므로, 다시 켜기를 겹쳐 부르지 않고 진행 중인 시도를 무효로 만든다.
  if (isCameraScanning || isQrStartPending()) {
    stopCameraScanner();
    saveKioskQrEnabled(false);
    appendDebugLog("[QR 스캐너] 탭으로 카메라를 껐습니다.", "INFO");
  } else {
    appendDebugLog("[QR 스캐너] 탭으로 카메라 권한 요청 시작...", "INFO");
    saveKioskQrEnabled(true);
    startCameraScanner();
  }
}

// 이 기기에서 마지막으로 QR 스캐너를 켜 둔 채였으면 시작할 때 다시 켠다. 실패해도(카메라 권한
// 아직 없음 등) 알림창 없이 디버그 로그만 남긴다 - 그때는 배지를 탭해 직접 켜면 된다.
function kioskQrSavedOn() {
  try { return localStorage.getItem(KIOSK_QR_ENABLED_KEY) === "1"; } catch (e) { return false; }
}

function restoreKioskQrScanner() {
  if (!kioskQrSavedOn() || isCameraScanning) return;
  appendDebugLog("[QR 스캐너] 이 기기에서 켜 두었던 QR 스캐너를 자동으로 다시 켭니다.", "INFO");
  startCameraScanner(true);
}

// USB NFC-X 리더 응답 원문(APK가 UID와 함께 넘김) - 7바이트 UID 카드를 앞 4바이트만 읽는 문제 진단용.
window.onAndroidReaderRaw = function (hexUid, rawHex) {
  appendDebugLog(`🔎 [리더 원문] UID ${hexUid} / 응답 ${rawHex}`, "INFO");
};

// Android Native App Hardware ReaderMode Direct Receiver
window.onAndroidNfcScanned = function (rawHexUid) {
  // 카메라 사용 중이고, 리더와 카메라 동시사용이 허용되지 않은 상태라면 태깅을 무시
  // (내장 NFC는 이미 하드웨어 단에서 일시정지되지만, 외부 CCID 리더는 계속 폴링되므로 여기서 한 번 더 막는다)
  if (isCameraScanning && shouldPauseReaderForCamera() && !isKioskCardAuthPending()) {
    appendDebugLog(`⚡ [카드 리더] 카메라 사용 중이라 태깅 무시됨: ${rawHexUid}`, "WARN");
    return;
  }

  // 1초 하드웨어 쿨다운 (flickering 방지)
  if (kioskNfcScanCooldown) {
    appendDebugLog(`⚡ [Android Native NFC] 쿨다운 중 — 태깅 무시됨 (1초 내 중복)`, "WARN");
    return;
  }
  kioskNfcScanCooldown = true;
  setTimeout(() => { kioskNfcScanCooldown = false; }, 1000);

  // 결제 API 응답(네트워크 왕복)을 기다리지 않고, 태그 인식 즉시 진동+삑 소리로 피드백
  triggerKioskDetectionFeedback();
  rememberHceTag(rawHexUid);

  appendDebugLog(`⚡ [Android Native App] 하드웨어 레벨 NFC 태그 스캔 성공!`, "SUCCESS");
  appendDebugLog(`  ├─ 💳 원시 하드웨어 UID (Raw Hex): ${rawHexUid}`, "WARN");
  appendDebugLog(`  └─ ⏱️ 수신 시각: ${new Date().toLocaleTimeString()}`, "INFO");

  // If Admin Modal Card Tab is open, autofill UID
  const cardUidInput = document.getElementById("kiosk-scanned-card-uid");
  const cardTab = document.getElementById("admin-tab-card");
  if (cardTab && cardTab.style.display !== "none" && cardUidInput) {
    if (isPhonePayToken(rawHexUid)) {
      appendDebugLog(`💳 [현장 대리 발급] ${PHONE_CARD_REJECT_MSG}`, "WARN");
      alert(PHONE_CARD_REJECT_MSG);
      return;
    }
    cardUidInput.value = rawHexUid;
    appendDebugLog(`💳 [현장 대리 발급] 실물 카드 UID (${rawHexUid}) 자동 입력됨`, "SUCCESS");
    return;
  }

  triggerKioskPayment(rawHexUid);
};

// Android Native App Card Reader Unavailable Notice (USB/내장 NFC 모두 없음)
window.onKioskReaderError = function (message) {
  appendDebugLog(`⚠️ [Android Native] 카드 리더 사용 불가: ${message}`, "ERROR");
  currentReaderMode = "NONE";
  updateNfcReaderStatusUI("NONE");
};

// Check Native App Environment on Load
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    appendDebugLog("🟢 [Android Native App] 네이티브 하드웨어 NFC 리더 가동 완료! (카드를 갖다 대세요)", "SUCCESS");
  }, 1000);
});
