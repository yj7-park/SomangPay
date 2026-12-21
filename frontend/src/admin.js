const API_BASE = "/api";

// ============ 아이콘 (인스타그램류의 단색 라인 아이콘) ============
// 컬러풀한 이모지 대신 currentColor 스트로크의 단순한 선 아이콘을 쓴다. width/height를
// 1em으로 둬서 담는 요소의 font-size를 그대로 아이콘 크기로 쓴다(별도 크기 CSS 불필요).
const ICON_SVGS = {
  home: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1H9a1 1 0 0 0 1-1v-4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V20a1 1 0 0 0 1 1h2.5a1 1 0 0 0 1-1V9.5"/></svg>',
  search: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
  bell: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  monitor: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  settings: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
  bank: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M4 10h16v9H4z"/><path d="M4 19h16M8 13v4M12 13v4M16 13v4"/></svg>',
  receipt: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12v19l-3-2-3 2-3-2-3 2Z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
  camera: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8a2 2 0 0 1 2-2h1.2l1-1.5h7.6l1 1.5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  nfc: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16a6 6 0 0 1 0-8"/><path d="M4 19a10.5 10.5 0 0 1 0-14"/><circle cx="15" cy="12" r="2"/><path d="M15 6a6 6 0 0 1 0 12"/></svg>',
  check: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 6 6L20 6"/></svg>',
  edit: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  lock: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  card: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/></svg>',
  user: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>',
  users: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="7.5" r="3.2"/><path d="M2.5 20c1-3.5 3.4-5.4 6-5.4s5 1.9 6 5.4"/><circle cx="17" cy="8.2" r="2.5"/><path d="M15.3 11.9c2.2.4 3.9 2.1 4.7 4.9"/></svg>',
  refresh: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.3-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.3L3 16"/><path d="M3 21v-5h5"/></svg>',
  "chevron-down": '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  "arrow-left": '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  backspace: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8Z"/><path d="M14.5 9.5l4 5M18.5 9.5l-4 5"/></svg>',
  trash: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/><path d="M10 11v6M14 11v6"/></svg>',
  // 필터 접기/펴기 버튼(2026-12-10) - 슬라이더 모양.
  sliders: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2" fill="var(--surface-1, #fff)"/><circle cx="15" cy="17" r="2.2" fill="var(--surface-1, #fff)"/></svg>',
  x: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  plus: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>',
  copy: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  alert: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.7 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.7a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>',
  // "개발자 메뉴" 헤더 - 예전엔 🔔(벨) 아이콘이라 은유가 안 맞았다(#settings-redesign, 리뷰 지적).
  wrench: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94Z"/></svg>',
  // 앱 다운로드 리스트 행 우측 화살표(#settings-redesign) - 풀폭 pill 버튼 3개 대신.
  download: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><path d="m7 11 5 5 5-5"/><path d="M5 21h14"/></svg>',
  photo: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 16-5-5-4 4-3-3-6 6"/></svg>',
  moon: '<svg class="icon-line" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
};
function icon(name) {
  return ICON_SVGS[name] || "";
}
// admin.html에 <span data-icon="home"></span> 형태로 심어둔 자리에 위 아이콘을 채워 넣는다.
// 뱃지 등 자식 요소를 가진 아이콘 자리는 안전하게 건드리지 않도록 innerHTML을 통째로
// 지우지 않고 아이콘 span 자신만 채운다.
function hydrateIconPlaceholders(root) {
  (root || document).querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = icon(el.dataset.icon);
  });
}

// 설정 탭 "앱 다운로드" 행의 버전/용량 텍스트(#settings-redesign, 리뷰 지적: "풀폭 pill 3개
// → 플랫폼 · 버전 · 용량 리스트") - href/download 속성 자체는 release-apk.yml이 릴리스마다
// sed로 직접 덮어쓰는 값이라 여기서 건드리지 않고, download="SomangPayKiosk-1.0.40.apk"
// 형태에서 버전만 정규식으로 뽑아 쓴다. 용량은 정적 파일 HEAD 요청의 Content-Length로
// 구한다 - 실패해도(오프라인 등) 버전 텍스트는 남는다.
async function hydrateApkDownloadMeta() {
  const rows = document.querySelectorAll(".settings-dl-row");
  for (const row of rows) {
    const metaEl = row.querySelector(".settings-dl-meta");
    if (!metaEl) continue;
    const m = /-(.+)\.apk$/.exec(row.getAttribute("download") || "");
    const version = m ? m[1] : null;
    metaEl.textContent = version ? `버전 ${version}` : "";
    try {
      const res = await fetch(row.getAttribute("href"), { method: "HEAD", cache: "no-store" });
      const len = res.headers.get("Content-Length");
      if (len) {
        const mb = (parseInt(len, 10) / (1024 * 1024)).toFixed(1);
        metaEl.textContent = version ? `버전 ${version} · ${mb}MB` : `${mb}MB`;
      }
    } catch (err) {
      // 오프라인 등 - 버전만 표시된 채로 둔다
    }
  }
}

// 설정 "앱 정보" 카드의 "웹 버전" 행(admin.html) - 네이티브 APK 버전(update-widget-root,
// 네이티브 브리지 있을 때만 채워짐)과 별개로, 지금 이 화면이 실제로 받아서 실행 중인 코드가
// 몇 버전인지 확인할 방법이 필요하다는 요청으로 추가했다(kiosk.js hydrateKioskWebVersionText와
// 동일). 새 배포마다 올리는 캐시버스팅 쿼리(<script src="src/admin.js?v=YYYYMMDD_HHMM">)를
// 그대로 읽어서 보여준다.
function hydrateAdminWebVersionText() {
  const el = document.getElementById("admin-web-version-text");
  if (!el) return;
  const scriptEl = document.querySelector('script[src*="admin.js"]');
  const m = scriptEl && /[?&]v=([^&]+)/.exec(scriptEl.src);
  el.textContent = m ? m[1] : "-";
}

// 외부(수신 문자 본문 등 신뢰할 수 없는) 텍스트를 innerHTML에 꽂을 때 XSS를 막는 이스케이프.
function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

// 입금자명/회원명이 길면(동명이인 구분용으로 "홍길동B" 이상 붙이는 경우 등) 표 폭을 넓혀버려서
// 5자까지만 그대로 보여주고, 그보다 길면 4자+"..."로 줄인다. 전체 이름은 title 속성으로 유지해
// 길게 눌러/마우스 올려서 확인할 수 있다.
function renderTruncatedName(name) {
  const safe = name || "";
  const display = safe.length <= 5 ? safe : `${safe.slice(0, 4)}...`;
  return `<span title="${escapeHtml(safe)}">${escapeHtml(display)}</span>`;
}

let users = [];
let products = [];
let cards = [];
let bankTransactions = [];
let isAdminAuthenticated = false;
let adminToken = null;

// 요청 진행 중 버튼을 비활성화해 두 번 눌러서 중복 충전/중복 등록되는 걸 막는다.
async function withButtonLock(btn, fn) {
  if (!btn) return fn();
  if (btn.disabled) return; // 이미 처리 중이면 무시
  const originalText = btn.innerText;
  btn.disabled = true;
  btn.style.opacity = "0.6";
  btn.style.cursor = "not-allowed";
  try {
    await fn();
  } finally {
    btn.disabled = false;
    btn.style.opacity = "";
    btn.style.cursor = "";
    btn.innerText = originalText;
  }
}

// 관리자 전용 API 호출 공통 헬퍼 - Authorization 헤더를 자동으로 붙이고,
// 토큰이 만료/무효화(401)됐으면 세션을 초기화하고 PIN 재인증을 요구한다.
async function adminFetch(url, options = {}) {
  const headers = Object.assign({}, options.headers || {}, adminToken ? { "Authorization": `Bearer ${adminToken}` } : {});
  const res = await fetch(url, Object.assign({}, options, { headers }));
  if (res.status === 401) {
    adminToken = null;
    isAdminAuthenticated = false;
    disconnectAdminWebSocket();
    localStorage.removeItem("admin_auth");
    localStorage.removeItem("admin_token");
    showAlertModal("관리자 세션이 끝났어요. 다시 로그인해 주세요.");
    showAdminLoginModal();
  }
  return res;
}

// 모달 show/hide 헬퍼 (인라인 style + .active 클래스 동시 제어)
function showModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = 'flex';
    el.classList.add("active");
  }
}
function hideModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.style.display = 'none';
    el.classList.remove("active");
  }
}

// ============ 공용 알림/확인 모달 (alert()/confirm() 대체) ============
let _alertModalResolve = null;
let _confirmModalResolve = null;

function showAlertModal(message, title = "알림") {
  document.getElementById("generic-alert-title").innerText = title;
  document.getElementById("generic-alert-message").innerText = message;
  showModal("generic-alert-modal");
  return new Promise(resolve => { _alertModalResolve = resolve; });
}
function _resolveAlertModal() {
  hideModal("generic-alert-modal");
  if (_alertModalResolve) { _alertModalResolve(); _alertModalResolve = null; }
}
function showConfirmModal(message, title = "확인") {
  document.getElementById("generic-confirm-title").innerText = title;
  document.getElementById("generic-confirm-message").innerText = message;
  showModal("generic-confirm-modal");
  return new Promise(resolve => { _confirmModalResolve = resolve; });
}
function _resolveConfirmModal(result) {
  hideModal("generic-confirm-modal");
  if (_confirmModalResolve) { _confirmModalResolve(result); _confirmModalResolve = null; }
}

// 목록/상세 표시용 - 저장값은 숫자만(01012345678)이라 읽기 쉽게 하이픈을 넣는다(#admin-b).
// 11자리 휴대폰 번호가 아니면 손대지 않고 그대로 돌려준다.
function formatPhoneDisplay(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  return d.length === 11 ? `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}` : (phone || "");
}

// 전화번호 입력 필드에 실시간으로 하이픈을 자동 삽입한다 (010-1234-5678 형태).
function formatPhoneInput(input) {
  const digits = input.value.replace(/\D/g, "").slice(0, 11);
  let formatted = digits;
  if (digits.length > 3 && digits.length <= 7) {
    formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
  } else if (digits.length > 7) {
    formatted = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  input.value = formatted;
}

document.addEventListener("DOMContentLoaded", () => {
  hydrateIconPlaceholders();
  hydrateAdminWebVersionText();
  updateFixedViewLayoutMetrics(); // PIN 인증 전에도 --header-h/뷰 높이를 미리 맞춰 둔다
  initAdminTheme();

  // APK 다운로드 링크는 웹 브라우저에서만 의미가 있다 - 이미 설치된 네이티브 앱
  // 안(AndroidInterface 있음)에서는 굳이 보여줄 필요가 없어 숨긴다.
  if (window.AndroidInterface) {
    const downloadSection = document.getElementById("app-download-links");
    if (downloadSection) downloadSection.style.display = "none";

    // 앱 안에서만: 처음 설치해서 PIN 모달을 처음 보는 순간부터 "로그인 = 실시간 자동감지 켜짐"
    // 이라는 걸 안내한다 - 웹 브라우저 세션에서는 백그라운드 자동감지 자체가 의미 없어 숨긴다.
    const detectNotice = document.getElementById("admin-pin-detect-notice");
    if (detectNotice) detectNotice.style.display = "block";
  } else {
    hydrateApkDownloadMeta();
  }

  // admin_token/admin_auth는 (sessionStorage가 아니라) localStorage에 저장한다 - 입금 문자/알림
  // 자동감지는 관리자가 화면을 보고 있지 않아도 계속 동작해야 하는데, sessionStorage는 앱
  // 프로세스가 죽었다가(백그라운드에서 OS가 회수, 최근 앱에서 스와이프 등) 다시 뜨면 비워져서
  // 매번 PIN을 다시 입력하기 전까지 감지가 멈춰버렸다. 토큰 자체도 백엔드
  // ADMIN_TOKEN_TTL_SECONDS가 사실상 무기한(10년)이라, 한 번 로그인하면 관리자가 직접
  // 로그아웃하지 않는 한 앱이 재시작돼도 인증 상태가 계속 유지된다(그래도 서버가 401을 주는
  // 경우 - 시크릿 키 교체 등 - 는 여전히 정상적으로 다시 PIN을 요구한다. 위 adminFetch의 401
  // 처리 참고).
  const savedToken = localStorage.getItem("admin_token");
  if (savedToken && localStorage.getItem("admin_auth") === "true") {
    adminToken = savedToken;
    isAdminAuthenticated = true;
    hideModal("admin-pin-modal");
    initAdminDashboard();
    syncAdminTokenToNative();
    checkNativeNotificationDeepLink();
  } else {
    showAdminLoginModal();
  }
});

// ============ 화면 테마(시스템/라이트/다크) - kiosk.js와 동일한 패턴 ============
const ADMIN_THEME_KEY = "admin_theme_pref";

function setAdminTheme(pref) {
  // body에 건다 - 모달들이 .admin-shell의 자식이 아니라 body 바로 아래 형제로 마크업돼
  // 있어서, 래퍼에만 스코프를 걸면 모달 내부가 테마를 안 탄다.
  if (pref === "system") {
    localStorage.removeItem(ADMIN_THEME_KEY);
    document.body.removeAttribute("data-theme");
  } else {
    localStorage.setItem(ADMIN_THEME_KEY, pref);
    document.body.setAttribute("data-theme", pref);
  }
  updateAdminThemeButtonsUI(pref);
  updateAdminThemeColorMeta();
}

function initAdminTheme() {
  updateAdminThemeButtonsUI(localStorage.getItem(ADMIN_THEME_KEY) || "system");
  updateAdminThemeColorMeta();
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", updateAdminThemeColorMeta);
  }
}

function updateAdminThemeColorMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  // 홈 화면에 설치된 PWA(WebAPK)에서는 실제 상태바 배경색이 설치 시점 매니페스트의
  // theme_color(검정)로 고정돼 이후 여기서 밝은 값을 줘도 안 바뀌는데, OS는 이 메타
  // 태그 값만 보고 아이콘 밝기(시계/배터리)를 어둡게 골라버려 검정 배경 위 검정
  // 아이콘이 되어 완전히 안 보이는 버그가 생긴다(wifi adb로 실기기 재현/검증 완료).
  // 일반 브라우저 탭(주소창 틴트)에서는 실제로 밝은 배경이 되므로 거기서만 라이트
  // 테마를 따라간다.
  const isStandalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  if (isStandalone) {
    meta.setAttribute("content", "#000000");
    return;
  }
  const pref = localStorage.getItem(ADMIN_THEME_KEY) || "system";
  const isLight = pref === "light" || (pref === "system" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
  meta.setAttribute("content", isLight ? "#eef1f7" : "#000000");
}

function updateAdminThemeButtonsUI(activePref) {
  const buttons = {
    system: document.getElementById("a-theme-system-btn"),
    light: document.getElementById("a-theme-light-btn"),
    dark: document.getElementById("a-theme-dark-btn"),
  };
  Object.entries(buttons).forEach(([pref, btn]) => {
    if (!btn) return;
    btn.classList.toggle("is-on", pref === activePref);
  });
}

// ============ 푸시 알림 구독 (항목별 on/off) ============
// user.js의 푸시 구독 로직과 거의 같지만, 관리자는 3가지 카테고리를 개별로 켜고 끌 수 있다
// (app/services/push.py의 ADMIN_CATEGORY_COLUMNS와 이름을 맞춤).
const ADMIN_PUSH_CATEGORIES = ["deposit_error", "deposit_credited", "payment"];

function adminPushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window;
}

// 네이티브 앱(AndroidInterface 있음)이나 홈 화면에 설치된 PWA(display-mode: standalone)에서만
// true. 일반 브라우저 탭은 설치된 PWA와 완전히 같은 origin+scope의 서비스워커/푸시 구독을
// 공유해서, 한쪽에서 알림을 켜고 끄면 다른 쪽 구독까지 같이 흔들리는 충돌이 있었다 - 그래서
// 일반 브라우저 탭에서는 푸시 알림 UI 자체를 숨겨 애초에 두 곳에서 켤 수 없게 한다.
function isInstalledAdminAppContext() {
  if (window.AndroidInterface) return true;
  if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
  if (window.navigator.standalone === true) return true; // iOS Safari 홈 화면 추가
  return false;
}

// user.js의 USER_PUSH_ENABLED_KEY와 동일한 목적 - "켜짐" 의도를 저장해두고, 로그인/화면복귀
// 시마다 ensureAdminPushSubscriptionFresh()가 조용히 재구독을 시도해 만료를 스스로 복구한다.
const ADMIN_PUSH_ENABLED_KEY = "admin_push_enabled";

function urlBase64ToUint8ArrayAdmin(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

// 알림 항목 3개(#a-push-cat-*)는 원래 <input type="checkbox">였는데(#settings-redesign,
// 리뷰 지적: "이모지 푸시 버튼 + 맨 체크박스 3개 → 스위치 행 그룹") USER 프로필 push
// 토글과 같은 .switch-toggle 버튼으로 통일했다 - .checked 대신 "is-on" 클래스로 켜짐/꺼짐을
// 표시한다.
function readAdminPushCategoryCheckboxes() {
  const result = {};
  ADMIN_PUSH_CATEGORIES.forEach((cat) => {
    const el = document.getElementById(`a-push-cat-${cat}`);
    result[`notify_${cat}`] = el ? el.classList.contains("is-on") : true;
  });
  return result;
}

function setAdminPushCategoryCheckboxesEnabled(enabled) {
  const wrap = document.getElementById("a-push-categories");
  if (wrap) wrap.style.opacity = enabled ? "1" : "0.5";
  ADMIN_PUSH_CATEGORIES.forEach((cat) => {
    const el = document.getElementById(`a-push-cat-${cat}`);
    if (el) el.disabled = !enabled;
  });
}

// 버튼은 HTML에 항상 is-on으로 박혀 있어서, 서버에 저장된 실제 값으로 동기화해주지
// 않으면 새로고침할 때마다 이전에 꺼둔 항목이 다시 켜진 것처럼 보인다.
function writeAdminPushCategoryCheckboxes(categories) {
  ADMIN_PUSH_CATEGORIES.forEach((cat) => {
    const el = document.getElementById(`a-push-cat-${cat}`);
    const value = categories[`notify_${cat}`];
    if (el && value !== undefined) {
      el.classList.toggle("is-on", !!value);
      el.setAttribute("aria-checked", value ? "true" : "false");
    }
  });
}

// 알림 항목 스위치 하나를 탭했을 때 - 즉시 시각 상태를 뒤집고 전체 상태를 저장한다
// (updateAdminPushCategories가 readAdminPushCategoryCheckboxes로 현재 3개 상태를 전부 다시
// 읽어 PUT하므로 여기선 클래스만 뒤집으면 된다).
function toggleAdminPushCategory(cat) {
  const el = document.getElementById(`a-push-cat-${cat}`);
  if (!el || el.disabled) return;
  const next = !el.classList.contains("is-on");
  el.classList.toggle("is-on", next);
  el.setAttribute("aria-checked", next ? "true" : "false");
  updateAdminPushCategories();
}

async function getCurrentAdminPushSubscription() {
  if (!adminPushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

async function refreshAdminPushButtonUI() {
  const section = document.getElementById("a-push-section");
  const groupLabel = document.getElementById("a-push-group-label"); // 설정 그룹 캡션(#redesign) - 카드와 함께 숨김
  if (!isInstalledAdminAppContext()) {
    if (section) section.style.display = "none";
    if (groupLabel) groupLabel.style.display = "none";
    return;
  }
  if (section) section.style.display = "";
  if (groupLabel) groupLabel.style.display = "";

  // user.js의 refreshPushButtonUI()와 동일 - 화면을 열 때마다 먼저 자가복구를 한 번 시도한다.
  // 구독이 이미 살아있으면 스로틀에 걸려 즉시 반환되어 비용이 없고, 새로고침/버전업 등으로
  // 끊겨 있었다면 여기서 바로 복구된다.
  await ensureAdminPushSubscriptionFresh();

  const btn = document.getElementById("a-push-toggle-btn");
  const status = document.getElementById("a-push-status");
  if (!btn) return;
  if (!adminPushSupported()) {
    btn.disabled = true;
    btn.classList.remove("is-on");
    btn.setAttribute("aria-checked", "false");
    if (status) status.innerText = "미지원 브라우저";
    setAdminPushCategoryCheckboxesEnabled(false);
    return;
  }
  const sub = await getCurrentAdminPushSubscription();
  btn.disabled = false;
  if (status) status.innerText = "";
  btn.classList.toggle("is-on", !!sub);
  btn.setAttribute("aria-checked", sub ? "true" : "false");
  setAdminPushCategoryCheckboxesEnabled(!!sub);
  if (sub) {
    try {
      let res = await adminFetch(`${API_BASE}/admin/push/subscribe/categories?endpoint=${encodeURIComponent(sub.endpoint)}`);
      if (res.status === 404 && await syncAdminPushSubscriptionToServer(sub, true)) {
        // 서버에 이 기기 행이 없던 상태(토글은 켜졌는데 알림이 안 오던 원인) - 재등록 후 다시 조회
        res = await adminFetch(`${API_BASE}/admin/push/subscribe/categories?endpoint=${encodeURIComponent(sub.endpoint)}`);
      }
      if (res.ok) writeAdminPushCategoryCheckboxes(await res.json());
    } catch (err) {
      console.error("관리자 푸시 항목 설정 조회 오류:", err);
    }
  }
}

async function toggleAdminPushNotifications() {
  const btn = document.getElementById("a-push-toggle-btn");
  const status = document.getElementById("a-push-status");
  if (btn) btn.disabled = true;
  if (status) status.innerText = "처리 중…";
  try {
    const sub = await getCurrentAdminPushSubscription();
    if (sub) {
      await unsubscribeAdminPush(sub);
    } else {
      await subscribeAdminPush();
    }
  } catch (err) {
    console.error("관리자 푸시 알림 토글 오류:", err);
    await showAlertModal(`푸시 알림 처리 중 오류가 발생했습니다.\n(${err && err.message ? err.message : err})`);
  }
  refreshAdminPushButtonUI();
}

async function subscribeAdminPush() {
  if (!adminPushSupported()) {
    await showAlertModal("이 브라우저는 푸시 알림을 지원하지 않습니다.");
    return;
  }
  if (Notification.permission === "denied") {
    await showAlertModal("알림이 차단되어 있습니다. 브라우저 주소창 왼쪽 아이콘(사이트 설정)에서 알림 권한을 허용으로 바꾼 뒤 다시 시도해주세요.");
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      await showAlertModal("알림 권한이 허용되지 않았습니다. 다시 켜기를 눌러 권한을 허용해주세요.");
      return;
    }
    const keyRes = await fetch(`${API_BASE}/push/vapid-public-key`);
    if (!keyRes.ok) throw new Error(`vapid-public-key ${keyRes.status}`);
    const { publicKey } = await keyRes.json();
    if (!publicKey) throw new Error("서버에 VAPID 공개키가 설정되어 있지 않습니다.");
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8ArrayAdmin(publicKey),
    });
    const subJson = sub.toJSON();
    const res = await adminFetch(`${API_BASE}/admin/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign(
        { endpoint: subJson.endpoint, keys: subJson.keys },
        readAdminPushCategoryCheckboxes(),
      )),
    });
    if (!res.ok) throw new Error(`admin/push/subscribe ${res.status}`);
    localStorage.setItem(ADMIN_PUSH_ENABLED_KEY, "true");
  } catch (err) {
    console.error("관리자 푸시 구독 오류:", err);
    await showAlertModal(`푸시 알림 등록에 실패했습니다.\n(${err && err.message ? err.message : err})`);
  }
}

// getSubscription()이 뭔가를 돌려준다고 해서 실제로 유효한 건 아니다(user.js의
// ensurePushSubscriptionFresh() 설명 참고) - 먼저 해지한 뒤 다시 구독해 강제로 새 유효한
// 구독을 받아온다. 항목별 on/off는 여기서 같이 보내지 않는다 - 서버가 None(미전송)을
// "기존 값 유지"로 처리하므로, 체크박스 DOM 상태가 아직 서버 값과 동기화되기 전이라도
// 저장된 설정이 실수로 기본값(전체 on)으로 덮어써지지 않는다.
const ADMIN_PUSH_REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6시간
const ADMIN_PUSH_LAST_REFRESH_KEY = "admin_push_last_refresh_at";

// user.js의 _userPushRefreshInFlight와 동일한 이유 - initAdminDashboard와 adminRealtime의
// onResume이 첫 로드 시 거의 동시에 발화해서 이 함수가 중복 호출되면 해지→재구독이 서로
// 경쟁하게 된다. 실제 production에서 이것 때문에 짧게는 몇 초, 운 나쁘면 그보다 길게
// 관리자 구독이 통째로 사라지는 게 로그로 확인됨(POST/DELETE가 연달아 여러 번 찍히고
// 마지막이 DELETE로 끝나버림) - 그 사이 결제 알림이 와도 보낼 대상 자체가 없어서 조용히
// 유실됐던 것. 진행 중인 실행이 있으면 그 결과를 그대로 기다리게 해서 항상 한 번에 하나만.
let _adminPushRefreshInFlight = null;

// 토글은 브라우저의 getSubscription()만 보고 켜지므로, 서버 DB에서 이 기기 endpoint 행이 사라져도
// (발송 404/410 정리, resubscribe 404 등) "켜짐"인 채 알림만 안 오게 된다. 현재 브라우저 구독을
// 서버에 upsert 해서 둘을 맞춘다 - 항목별 on/off는 안 보내므로(None) 기존 설정은 유지된다.
const ADMIN_PUSH_SYNC_MIN_GAP_MS = 60 * 1000;
let _adminPushLastSyncAt = 0;
async function syncAdminPushSubscriptionToServer(sub, force) {
  if (!force && Date.now() - _adminPushLastSyncAt < ADMIN_PUSH_SYNC_MIN_GAP_MS) return true;
  try {
    const subJson = sub.toJSON();
    const res = await adminFetch(`${API_BASE}/admin/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subJson.endpoint, keys: subJson.keys }),
    });
    if (res.ok) _adminPushLastSyncAt = Date.now();
    return res.ok;
  } catch (err) {
    console.error("관리자 푸시 서버 동기화 오류:", err);
    return false;
  }
}

// 로그인 직후/화면 복귀(resume) 시마다 호출.
function ensureAdminPushSubscriptionFresh() {
  if (!_adminPushRefreshInFlight) {
    _adminPushRefreshInFlight = _doEnsureAdminPushSubscriptionFresh().finally(() => {
      _adminPushRefreshInFlight = null;
    });
  }
  return _adminPushRefreshInFlight;
}

async function _doEnsureAdminPushSubscriptionFresh() {
  if (!isInstalledAdminAppContext() || !adminPushSupported()) return;
  if (Notification.permission !== "granted") return;
  const existingSub = await getCurrentAdminPushSubscription();
  if (localStorage.getItem(ADMIN_PUSH_ENABLED_KEY) !== "true" && !existingSub) return;

  // user.js의 _doEnsurePushSubscriptionFresh()와 동일 - 스로틀은 이미 살아있는 구독을 너무
  // 자주 갈아치우지 않기 위함이지, 구독이 아예 없는 상태를 6시간 동안 방치하라는 뜻이 아니다.
  const lastRefresh = Number(localStorage.getItem(ADMIN_PUSH_LAST_REFRESH_KEY) || 0);
  if (existingSub && Date.now() - lastRefresh < ADMIN_PUSH_REFRESH_INTERVAL_MS) {
    // 갈아치울 시점은 아니어도 서버가 이 endpoint를 아직 갖고 있는지는 매번 보장한다.
    if (adminToken) await syncAdminPushSubscriptionToServer(existingSub);
    return;
  }

  try {
    const oldEndpoint = existingSub ? existingSub.endpoint : null;
    if (existingSub) await existingSub.unsubscribe();
    const keyRes = await fetch(`${API_BASE}/push/vapid-public-key`);
    if (!keyRes.ok) return;
    const { publicKey } = await keyRes.json();
    if (!publicKey) return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8ArrayAdmin(publicKey),
    });
    const subJson = sub.toJSON();
    // 등록 실패를 조용히 넘기면 브라우저만 새 구독이고 서버는 비게 된다 - 실패하면 예외로 던져
    // LAST_REFRESH를 갱신하지 않아, 다음 화면 복귀 때 위의 sync 경로가 다시 등록을 시도한다.
    const postRes = await adminFetch(`${API_BASE}/admin/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subJson.endpoint, keys: subJson.keys }),
    });
    if (!postRes.ok) throw new Error(`admin push subscribe ${postRes.status}`);
    _adminPushLastSyncAt = Date.now();
    if (oldEndpoint && oldEndpoint !== subJson.endpoint) {
      adminFetch(`${API_BASE}/admin/push/subscribe`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: oldEndpoint }),
      }).catch(() => {});
    }
    localStorage.setItem(ADMIN_PUSH_ENABLED_KEY, "true");
    localStorage.setItem(ADMIN_PUSH_LAST_REFRESH_KEY, String(Date.now()));
  } catch (err) {
    console.error("관리자 푸시 구독 갱신 오류:", err);
  }
}

// user.js의 registerPeriodicPushRefresh()와 동일 - 지원 브라우저에서는 앱을 안 열어도
// sw.js의 periodicsync 핸들러가 주기적으로 구독을 갱신해준다. best-effort라 실패해도 무시.
async function registerAdminPeriodicPushRefresh() {
  if (!isInstalledAdminAppContext() || !adminPushSupported()) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!("periodicSync" in reg)) return;
    const status = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (status.state !== "granted") return;
    await reg.periodicSync.register("push-subscription-refresh", {
      minInterval: 12 * 60 * 60 * 1000,
    });
  } catch (err) {
    console.error("Periodic Background Sync 등록 실패(미지원이거나 조건 미충족):", err);
  }
}

async function unsubscribeAdminPush(sub) {
  localStorage.removeItem(ADMIN_PUSH_ENABLED_KEY);
  try {
    await adminFetch(`${API_BASE}/admin/push/subscribe`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });
    await sub.unsubscribe();
  } catch (err) {
    console.error("관리자 푸시 구독 해지 오류:", err);
  }
}

// 체크박스 하나 바꿀 때마다 - 아직 구독 전이면(체크박스가 비활성 상태라 사실 못 누르지만
// 방어적으로) 아무것도 안 하고, 구독 중이면 서버에 항목별 on/off만 갱신한다(재구독 불필요).
async function updateAdminPushCategories() {
  const sub = await getCurrentAdminPushSubscription();
  if (!sub) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/push/subscribe/categories`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ endpoint: sub.endpoint }, readAdminPushCategoryCheckboxes())),
    });
    if (!res.ok) throw new Error(`categories update ${res.status}`);
  } catch (err) {
    console.error("관리자 푸시 항목 설정 오류:", err);
    await showAlertModal("알림 항목 설정 저장에 실패했습니다.");
  }
}

// 네이티브 앱 안(DepositAutoDetector)이 웹뷰 없이도 입금을 직접 등록할 수 있도록 로그인 토큰을
// SharedPreferences로도 미러링한다 - 로그인 직후와, 저장돼 있던 토큰으로 자동 로그인됐을 때
// (위 DOMContentLoaded) 둘 다 호출한다. 일반 브라우저에서는 AndroidInterface가 없어 아무 일도
// 안 한다.
function syncAdminTokenToNative() {
  if (window.AndroidInterface && typeof window.AndroidInterface.saveAdminToken === "function") {
    window.AndroidInterface.saveAdminToken(adminToken);
  }
}

// 관리자 알림(AdminAlertService의 네이티브 알림, 또는 PWA/브라우저 웹푸시)을 탭해 앱이 열렸을
// 때 처리 화면 정보를 가져와 해당 화면으로 이동한다. 세 경로 모두 여기로 모인다:
//  1) 네이티브 APK 콜드 스타트/이미 켜져 있던 경우 - AndroidInterface.consumePendingDeepLink()
//     (MainActivity.java 참고, 이미 켜져 있던 경우엔 네이티브가 직접 이 함수를 호출)
//  2) PWA/브라우저 콜드 스타트 - sw.js가 새 탭을 열 때 실어보낸 URL 쿼리스트링
//     (?category=&entity_id=, send_push_to_admins()가 붙인다)
// 로그인 완료 시점(자동 로그인/PIN 성공)에 1)+2)를 확인한다. 일반 브라우저에는 AndroidInterface가
// 없어 1)은 조용히 건너뛴다.
// 3) PWA에서 이미 열려있던 탭을 sw.js가 새로고침 없이 포커스만 한 경우는 아래
//    navigator.serviceWorker "message" 리스너가 별도로 처리한다(로그인 여부와 무관하게 그
//    시점에 이미 로그인돼 있어야 의미가 있으므로 리스너 안에서 다시 isAdminAuthenticated를 본다).
window.checkNativeNotificationDeepLink = function () {
  if (!isAdminAuthenticated) return;
  const link = consumeNativeDeepLink() || consumeUrlDeepLink();
  if (link) routeNotificationDeepLink(link.category, link.entityId);
};

function consumeNativeDeepLink() {
  if (!window.AndroidInterface || typeof window.AndroidInterface.consumePendingDeepLink !== "function") return null;
  let raw;
  try {
    raw = window.AndroidInterface.consumePendingDeepLink();
  } catch (err) {
    return null;
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return { category: parsed.category, entityId: parsed.entityId != null ? parsed.entityId : null };
  } catch (err) {
    return null;
  }
}

function consumeUrlDeepLink() {
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  if (!category) return null;
  const rawEntityId = params.get("entity_id");
  // 새로고침해도 같은 화면으로 계속 되돌아가지 않도록 쿼리스트링은 소비 즉시 지운다.
  history.replaceState(null, "", location.pathname);
  return { category, entityId: rawEntityId != null ? Number(rawEntityId) : null };
}

async function routeNotificationDeepLink(category, entityId) {
  if (category === "deposit_error" || category === "deposit_credited") {
    await loadBankTransactions();
    const target = entityId != null ? bankTransactions.find(t => t.id === entityId) : null;
    const errFilter = target && isDepositReport(target) ? "REPORT" : "ERROR";
    switchAdminView("inbox", category === "deposit_error" ? errFilter : "ALL");
    if (entityId != null) openDepositDetailModal(entityId);
  } else if (category === "payment" && entityId != null) {
    await loadAdminUsers();
    openMemberDetail(entityId);
  } else if (category === "sms_sender") {
    switchAdminView("settings");
  } else if (category === "kiosk") {
    switchAdminView("kiosk");
  } else if (category === "family") {
    switchAdminView("home");
    await loadFamilyRequests();
    openFamilyRequestsModal();
  }
}

// PWA 탭이 이미 열려있어 sw.js의 notificationclick이 새로 열지 않고 포커스만 한 경우 -
// 쿼리스트링을 다시 읽을 새로고침이 없으므로 sw.js가 postMessage로 직접 전달해준다.
if (window.navigator && navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    if (!isAdminAuthenticated) return;
    if (event.data && event.data.type === "admin-notification-deeplink") {
      routeNotificationDeepLink(event.data.category, event.data.entityId);
    }
  });
}

// 로그인 오류는 입력칸 아래 한 줄(#admin-account-error)로(#admin-b) - 회원 앱 로그인의
// showLoginError/clearLoginError와 같은 방식.
function showAdminPinError(message) {
  const el = document.getElementById("admin-account-error");
  if (!el) return;
  el.textContent = message;
  el.style.display = "";
}

function clearAdminPinError() {
  ["admin-account-error"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.style.display = "none"; el.textContent = ""; }
  });
}

// ============ 관리자 로그인 (#admin-account) ============
// 관리자 앱은 관리자 권한 회원의 휴대폰 번호 + 회원 앱과 같은 비밀번호로만 들어온다(2026-12-08 PIN 로그인 없앰 -
// PIN은 키오스크 설정 진입에만 남았다).
async function showAdminLoginModal() {
  clearAdminPinError();
  showModal("admin-pin-modal");
}

function completeAdminLogin(token) {
  adminToken = token;
  localStorage.setItem("admin_auth", "true");
  localStorage.setItem("admin_token", adminToken);
  isAdminAuthenticated = true;
  hideModal("admin-pin-modal");
  initAdminDashboard();
  syncAdminTokenToNative();
  checkNativeNotificationDeepLink();
  // 이 기기에서 처음 로그인하면 관리자 편 가이드 영상 화면을 한 번 띄운다(src/guide-help.js)
  if (window.maybeShowGuideOnFirstLogin) maybeShowGuideOnFirstLogin();
}

// 비밀번호 보기/숨기기(회원 앱 로그인 toggleLoginPasswordVisibility와 같음)
function toggleAdminLoginPasswordVisibility() {
  const input = document.getElementById("admin-login-password");
  const btn = document.getElementById("admin-login-password-toggle");
  if (!input || !btn) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  btn.textContent = show ? "숨기기" : "보기";
  btn.setAttribute("aria-pressed", String(show));
  btn.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
}

async function submitAdminAccountLogin(btn) {
  const phone = (document.getElementById("admin-login-phone").value || "").replace(/\D/g, "");
  const pwInput = document.getElementById("admin-login-password");
  const password = pwInput.value;
  if (!phone || !password) {
    showAdminPinError("휴대폰 번호와 비밀번호를 입력하세요.");
    return;
  }
  const run = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        pwInput.value = "";
        completeAdminLogin(data.token);
      } else {
        const detail = typeof data.detail === "string" ? data.detail : "로그인하지 못했어요. 다시 시도해 주세요.";
        showAdminPinError(detail);
      }
    } catch (err) {
      console.error("Admin account login error:", err);
      showAdminPinError("서버에 연결하지 못했어요. 잠시 후 다시 시도하세요.");
    }
  };
  if (btn) await withButtonLock(btn, run); else await run();
}

// ============ 로그인 화면 "비밀번호를 잊어버렸어요"(2026-12-13) ============
// 회원 앱(user.js startActivation)과 같은 서버 흐름: /users/login/check → /users/activation/request(reset) →
// status 폴링(관리자 APK가 문자를 실제로 보낸 순간부터 1분) → verify → complete(새 비밀번호) → 그 비밀번호로 /admin/login.
let _adminAct = null; // { phone, requestId, token, pollTimer, tickTimer, expiresAt, sendingSince }

function setAdminActError(message, id = "admin-act-error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message || "";
  el.hidden = !message;
}

function setAdminActTimer(text, warn = false) {
  const el = document.getElementById("admin-act-timer");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("is-warn", !!warn);
}

function showAdminLoginStep(step) {
  document.getElementById("admin-account-login-section").style.display = step === "login" ? "" : "none";
  document.getElementById("admin-act-verify").style.display = step === "verify" ? "" : "none";
  document.getElementById("admin-act-password").style.display = step === "password" ? "" : "none";
}

function stopAdminActTimers() {
  if (!_adminAct) return;
  clearInterval(_adminAct.pollTimer);
  clearInterval(_adminAct.tickTimer);
  _adminAct.pollTimer = _adminAct.tickTimer = null;
}

async function startAdminForgotPassword() {
  const phone = (document.getElementById("admin-login-phone").value || "").replace(/\D/g, "");
  if (!phone) {
    showAdminPinError("휴대폰 번호를 먼저 입력해 주세요.");
    document.getElementById("admin-login-phone").focus();
    return;
  }
  clearAdminPinError();
  let next;
  try {
    const res = await fetch(`${API_BASE}/users/login/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showAdminPinError(typeof data.detail === "string" ? data.detail : "휴대폰 번호를 확인하지 못했어요.");
      return;
    }
    next = data.next;
  } catch (e) {
    showAdminPinError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    return;
  }
  stopAdminActTimers();
  _adminAct = { phone, reset: next !== "verify", requestId: null, token: null, pollTimer: null, tickTimer: null, expiresAt: 0, sendingSince: 0 };
  document.getElementById("admin-act-phone-masked").textContent = phone.length === 11 ? `${phone.slice(0, 3)}-****-${phone.slice(7)}` : phone;
  document.getElementById("admin-act-code").value = "";
  setAdminActError("");
  showAdminLoginStep("verify");
  requestAdminActCode();
}

async function requestAdminActCode() {
  if (!_adminAct) return;
  stopAdminActTimers();
  setAdminActError("");
  document.getElementById("admin-act-resend-btn").disabled = true;
  document.getElementById("admin-act-verify-btn").disabled = false;
  setAdminActTimer("인증 문자를 보내는 중이에요…");
  try {
    const res = await fetch(`${API_BASE}/users/activation/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _adminAct.phone, reset: _adminAct.reset }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAdminActTimer("");
      setAdminActError(data.detail || "인증 문자를 보내지 못했어요.");
      document.getElementById("admin-act-resend-btn").disabled = false;
      return;
    }
    if (data.phone_masked) document.getElementById("admin-act-phone-masked").textContent = data.phone_masked;
    _adminAct.requestId = data.request_id;
    _adminAct.sendingSince = Date.now();
    pollAdminActStatus();
    _adminAct.pollTimer = setInterval(pollAdminActStatus, 2000);
  } catch (e) {
    setAdminActTimer("");
    setAdminActError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    document.getElementById("admin-act-resend-btn").disabled = false;
  }
}

async function pollAdminActStatus() {
  if (!_adminAct || !_adminAct.requestId) return;
  try {
    const res = await fetch(`${API_BASE}/users/activation/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _adminAct.phone, request_id: _adminAct.requestId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !_adminAct) return;
    if (data.state === "sending") {
      if (Date.now() - _adminAct.sendingSince > 20000) setAdminActTimer("문자 발송이 늦어지고 있어요. 조금만 기다려 주세요…");
      return;
    }
    clearInterval(_adminAct.pollTimer);
    _adminAct.pollTimer = null;
    if (data.state === "sent") {
      _adminAct.expiresAt = Date.now() + data.expires_in * 1000;
      tickAdminActTimer();
      _adminAct.tickTimer = setInterval(tickAdminActTimer, 500);
      document.getElementById("admin-act-code").focus();
    } else {
      setAdminActTimer(data.state === "expired" ? "인증 시간이 지났어요." : "인증 문자를 보내지 못했어요. 다시 받아 주세요.", true);
      document.getElementById("admin-act-resend-btn").disabled = false;
    }
  } catch (e) { /* 다음 폴링에서 다시 */ }
}

function tickAdminActTimer() {
  if (!_adminAct) return;
  const left = Math.max(0, Math.ceil((_adminAct.expiresAt - Date.now()) / 1000));
  if (left <= 0) {
    clearInterval(_adminAct.tickTimer);
    _adminAct.tickTimer = null;
    setAdminActTimer("인증 시간(1분)이 지났어요. 인증번호를 다시 받아 주세요.", true);
    document.getElementById("admin-act-resend-btn").disabled = false;
    return;
  }
  setAdminActTimer(`남은 시간 0:${String(left).padStart(2, "0")}`, left <= 10);
}

async function submitAdminActCode() {
  if (!_adminAct || !_adminAct.requestId) return;
  const code = document.getElementById("admin-act-code").value.trim();
  if (code.length !== 6) { setAdminActError("인증번호 6자리를 입력해 주세요."); return; }
  const btn = document.getElementById("admin-act-verify-btn");
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/users/activation/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _adminAct.phone, request_id: _adminAct.requestId, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAdminActError(data.detail || "인증번호를 확인하지 못했어요.");
      if (/다시 받아/.test(data.detail || "")) document.getElementById("admin-act-resend-btn").disabled = false;
      else btn.disabled = false;
      return;
    }
    stopAdminActTimers();
    _adminAct.token = data.activation_token;
    document.getElementById("admin-act-pw").value = "";
    document.getElementById("admin-act-pw2").value = "";
    setAdminActError("", "admin-act-pw-error");
    showAdminLoginStep("password");
    document.getElementById("admin-act-pw").focus();
  } catch (e) {
    setAdminActError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    btn.disabled = false;
  }
}

async function submitAdminActPassword() {
  if (!_adminAct || !_adminAct.token) return;
  const pw = document.getElementById("admin-act-pw").value.trim();
  const pw2 = document.getElementById("admin-act-pw2").value.trim();
  if (pw.length < 4) { setAdminActError("비밀번호는 4자 이상으로 정해 주세요.", "admin-act-pw-error"); return; }
  if (pw !== pw2) { setAdminActError("두 비밀번호가 서로 달라요. 다시 확인해 주세요.", "admin-act-pw-error"); return; }
  const btn = document.getElementById("admin-act-complete-btn");
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/users/activation/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activation_token: _adminAct.token, new_password: pw }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAdminActError(data.detail || "비밀번호를 정하지 못했어요.", "admin-act-pw-error");
      return;
    }
    // 새 비밀번호로 바로 관리자 로그인(관리자 권한이 없으면 로그인 화면에 그 안내가 뜬다).
    const phone = _adminAct.phone;
    _adminAct = null;
    showAdminLoginStep("login");
    document.getElementById("admin-login-phone").value = formatPhoneDisplay ? formatPhoneDisplay(phone) : phone;
    document.getElementById("admin-login-password").value = pw;
    await submitAdminAccountLogin(null);
  } catch (e) {
    setAdminActError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.", "admin-act-pw-error");
  } finally {
    btn.disabled = false;
  }
}

function cancelAdminAct() {
  stopAdminActTimers();
  _adminAct = null;
  setAdminActError("");
  showAdminLoginStep("login");
}

function logoutAdmin() {
  adminToken = null;
  isAdminAuthenticated = false;
  disconnectAdminWebSocket();
  localStorage.removeItem("admin_auth");
  localStorage.removeItem("admin_token");
  syncAdminTokenToNative();
  showAdminLoginModal();
}

function initAdminDashboard() {
  updateFixedViewLayoutMetrics(); // 첫 로드 시 기본 활성 뷰(홈)는 switchAdminView를 안 거치므로 직접 호출
  loadAdminUsers();
  loadAdminProducts();
  loadAdminCards();
  loadBankTransactions();
  loadStatsSummary();
  loadSmsDetectSettings();
  loadKiosks();
  loadScreensaverItems();
  loadFamilyRequests();
  connectAdminWebSocket();
  setupActivityFeedInfiniteScroll();
  ensureAdminPushSubscriptionFresh();
  registerAdminPeriodicPushRefresh();
}

// ============ 실시간 갱신 (WebSocket) ============
// DB가 바뀌면(다른 관리자 세션, 회원의 충전 신청, 키오스크 결제 등) 서버가 "이 범위가
// 바뀌었다"는 신호만 보내고, 실제 반영은 이미 있는 REST 로드 함수를 그대로 재사용한다.
// 재연결/화면복귀(resume) 로직 자체는 src/ws-client.js에 공유돼 있고(user.js/kiosk.js와
// 동일), 여기서는 admin 전용 설정(URL/인증 상태/메시지 처리/강제 재조회)만 주입한다.
const adminRealtime = createRealtimeClient({
  buildUrl: () => {
    if (!adminToken) return null;
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${location.host}/ws/admin?token=${encodeURIComponent(adminToken)}`;
  },
  shouldReconnect: () => isAdminAuthenticated, // 로그아웃/세션만료로 인한 정상 종료면 재연결 안 함
  onMessage: (data) => {
    if (data.type !== "refresh") return;
    handleAdminRefreshEvent(data.scopes || []).catch(err => console.error("Refresh event error:", err));
  },
  onResume: () => {
    handleAdminRefreshEvent(["users", "cards", "deposit_queue", "stats", "deposits", "family", "screensaver"])
      .catch(err => console.error("Resume refresh error:", err));
    ensureAdminPushSubscriptionFresh();
  },
  // 실시간 연결 상태(#redesign) - 예전엔 상단 고정 바가 있었을 때만 보이던 정보였는데,
  // 지금은 탭바가 유일한 전 화면 공용 요소라 거기 점 하나로 옮겼다(updateAdminWsStatusDot).
  onStatusChange: (status) => updateAdminWsStatusDot(status),
});

function updateAdminWsStatusDot(status) {
  const dot = document.getElementById("admin-ws-status-dot");
  if (!dot) return;
  dot.className = `ws-status-dot ws-status-${status}`;
  dot.title = status === "open" ? "실시간 연결됨" : status === "connecting" ? "연결 중..." : "실시간 연결 끊김 - 재연결 시도 중";
}

function connectAdminWebSocket() { adminRealtime.connect(); }
function disconnectAdminWebSocket() { adminRealtime.disconnect(); }

async function handleAdminRefreshEvent(scopes) {
  const tasks = [];
  if (scopes.includes("users")) tasks.push(loadAdminUsers());
  if (scopes.includes("cards")) tasks.push(loadAdminCards());
  if (scopes.includes("deposit_queue")) tasks.push(loadBankTransactions());
  if (scopes.includes("family")) {
    tasks.push(loadFamilyRequests());
    if (currentDetailUserId) renderDetailFamily();
  }
  if (scopes.includes("sms") && document.getElementById("admin-view-settings")?.classList.contains("active")) {
    tasks.push(loadSmsOutbox());
  }
  if (scopes.includes("stats")) {
    tasks.push(loadStatsSummary());
    tasks.push(loadBankTransactions());
    // 키오스크 목록 전체(loadKiosks)는 단말기당 매출 집계가 붙어 무겁다 - 키오스크 탭을
    // 실제로 보고 있을 때만(kioskListPollTimer가 살아 있음) 전체를 다시 부르고, 그 외에는
    // 온라인 점만 갱신하는 경량 호출로 끝낸다.
    tasks.push(kioskListPollTimer ? loadKiosks() : loadKioskStatuses());
  }
  if (scopes.includes("screensaver")) {
    tasks.push(loadScreensaverItems());
  }
  await Promise.all(tasks);

  // 지금 열려 있는 회원 상세도 최신 데이터(users/cards/deposits)로 다시 그린다.
  if (currentDetailUserId && (scopes.includes("users") || scopes.includes("cards") || scopes.includes("deposits"))) {
    renderMemberDetail();
  }
}

// ============ 상단 고정 바 (#redesign) ============
// 뷰마다 제목/뒤로가기/우측 액션이 다르므로 정적 마크업 대신 switchAdminView가 뷰를 바꿀
// 때마다 여기서 다시 채운다. member-detail/kiosk-detail은 제목이 동적(회원 이름/키오스크
// 이름)이라 여기 없고 각각 renderMemberDetail()/renderKioskDetail()이 따로 채운다
// (#admin-header-title 직접 갱신).
const ADMIN_HEADER_CONFIG = {
  home: { title: "소망페이 관리자" },
  search: {
    title: "사용자 관리",
    actions: [
      { icon: "nfc", label: "NFC/QR 검색", onclick: "openScannerModal('SEARCH')" },
      { icon: "plus", label: "회원 등록", onclick: "openProxyRegisterModal()" },
    ],
  },
  inbox: { title: "충전함 관리" },
  kiosk: { title: "키오스크 관리" },
  settings: { title: "설정" },
  "member-detail": { back: true },
  "kiosk-detail": { back: true },
};

function updateAdminHeader(viewName) {
  const config = ADMIN_HEADER_CONFIG[viewName] || {};

  const titleEl = document.getElementById("admin-header-title");
  if (titleEl && config.title !== undefined) titleEl.innerText = config.title;

  const backBtn = document.getElementById("admin-header-back-btn");
  if (backBtn) backBtn.classList.toggle("is-visible", !!config.back);

  const actionsEl = document.getElementById("admin-header-actions");
  if (actionsEl) {
    actionsEl.innerHTML = (config.actions || []).map(a =>
      `<button type="button" class="admin-page-title-action" onclick="${a.onclick}" title="${a.label}" aria-label="${a.label}"><span data-icon="${a.icon}"></span></button>`
    ).join("");
    hydrateIconPlaceholders(actionsEl);
    if (window.mountTextScaleButton) mountTextScaleButton(); // 글자 크기 버튼은 늘 맨 오른쪽(src/text-size.js)
    if (window.mountGuideHelpButton) mountGuideHelpButton(); // 그 왼쪽에 도움말(물음표) 버튼(src/guide-help.js)
  }
}

// 뒤로가기 버튼(#admin-header-back-btn) 하나를 모든 상세 화면이 같이 쓰므로, 지금 열린
// 상세가 어느 목록으로 돌아가야 하는지는 이 핸들러로 넘긴다 - open*Detail()이 진입할 때
// 자기 close 함수로 갈아끼운다.
let currentBackHandler = closeMemberDetail;
function adminHeaderBack() {
  if (currentBackHandler) currentBackHandler();
}

// ============ 탭 내비게이션 (트위터 스타일) ============
let currentDetailUserId = null;
let detailReturnView = "search";

function switchAdminView(viewName, inboxFilter) {
  stopKioskListPolling(); // 키오스크 탭을 벗어나면 목록 폴링을 멈춘다 (아래에서 kiosk 탭이면 다시 켬)
  document.querySelectorAll(".admin-view").forEach(el => el.classList.remove("active"));
  const target = document.getElementById(`admin-view-${viewName}`);
  if (target) target.classList.add("active");
  updateAdminHeader(viewName);

  const tabViews = ["home", "search", "inbox", "kiosk", "settings"];
  if (tabViews.includes(viewName)) {
    document.querySelectorAll(".admin-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    if (viewName === "search") { renderMemberFeed(); updateFixedViewLayoutMetrics(); }
    if (viewName === "kiosk") { renderKioskList(); loadKiosks(); loadScreensaverItems(); startKioskListPolling(); }
    if (viewName === "settings") { refreshAdminPushButtonUI(); refreshSmsSettings(); loadAdminAuthSettings(); }
    if (viewName === "inbox") {
      if (inboxFilter) inboxDepositFilter = inboxFilter === "ALL" ? "" : inboxFilter;
      activityFeedLimit = ACTIVITY_PAGE_SIZE;
      renderInboxActivityFeed();
      updateFixedViewLayoutMetrics();
    }
  }
}

// 회원 관리 탭 전용: "헤더/하단 탭바를 제외한 나머지 공간"만 차지하고 그 안에서만 스크롤되는
// 레이아웃(style.css의 #admin-view-search.active)에 필요한 실제 렌더된 높이를 잰다. 뷰가
// display:none이면 getBoundingClientRect가 0을 주므로 활성 상태인 뷰만 계산한다.
//
// 충전함/키오스크 탭도 한때 같은 방식(전용 스크롤 박스 + 고정 높이)을 썼는데, 이 높이
// 계산이 탭 전환 시점의 스크롤 위치나 뷰포트 변화에 따라 미세하게 어긋나면 바깥 페이지
// 스크롤과 안쪽 목록 스크롤이 동시에 생기는 "2단 스크롤"이 됐다(#redesign3, 사용자 리포트).
// 회원 상세/키오스크 상세처럼 전용 스크롤 박스 없이 그냥 window(페이지 전체)가 스크롤되게
// 바꿔서 애초에 이중 스크롤 컨테이너가 생길 여지를 없앴다 - 아래 목록은 이제 이 함수가
// 다루지 않는다.
//
// 하단 여백은 탭바 높이를 따로 재지 않고 .admin-main의 padding-bottom을 그대로 쓴다 -
// 그 값 자체가 이미 "모바일은 하단 고정 탭바에 안 가리게 5.5rem, 데스크톱(>=900px)은
// 탭바가 왼쪽 사이드바로 바뀌어 1.5rem"로 튜닝되어 있어(style.css 참고), 탭바 높이를 따로
// 재서 빼면 이 padding-bottom과 이중으로 겹쳐 계산되어 실제로는 페이지가 그만큼 더 길어져
// 바깥 스크롤이 살짝 생기는 문제가 있었다(테스트 렌더로 확인).
const FIXED_HEIGHT_VIEWS = [
  { id: "admin-view-search", cssVar: "--search-view-h" },
  { id: "admin-view-inbox", cssVar: "--inbox-view-h" },
];

function updateFixedViewLayoutMetrics() {
  // .app-header는 .admin-shell 바깥의 형제 요소라 style.css가 --header-h로 실제 높이를
  // 받아써야 .admin-shell의 min-height(고정 헤더 아래 남은 전체 화면 높이)가 정확해진다 -
  // 하드코딩된 추정치(60px)는 safe-area-inset-top이 있는 기기 등에서 어긋나 아래 admin-main이
  // (flex:1로) 필요 이상 늘어나 바깥 스크롤이 생기는 원인이었다.
  const header = document.querySelector(".app-header");
  if (header) {
    document.documentElement.style.setProperty("--header-h", `${header.getBoundingClientRect().height}px`);
  }

  const main = document.querySelector(".admin-main");
  const mainPaddingBottom = main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0;
  FIXED_HEIGHT_VIEWS.forEach(({ id, cssVar }) => {
    const view = document.getElementById(id);
    if (!view || !view.classList.contains("active")) return;
    const top = view.getBoundingClientRect().top;
    const available = Math.max(280, window.innerHeight - top - mainPaddingBottom);
    view.style.setProperty(cssVar, `${available}px`);
  });
}

window.addEventListener("resize", () => {
  clearTimeout(window._fixedViewLayoutResizeTimer);
  window._fixedViewLayoutResizeTimer = setTimeout(updateFixedViewLayoutMetrics, 150);
});

let adminScanMode = "NFC";
let adminCameraScanning = false;
let adminVideoStream = null;
let adminAnimFrameId = null;
let adminFacingMode = "user"; // 기본 전면 카메라
let adminQrCooldown = false; // 연속 스캔 방지 쿨다운
let adminNfcCooldown = false; // NFC 연속 태깅 방지 쿨다운
let adminNdefReader = null; // 중복 NDEFReader 생성 방지용 글로벌 레퍼런스

// 현재 활성화된 카드 리더 종류: "WEB_NFC" | "BUILTIN_NFC" | "USB_CCID" | "USB_VENDOR_HID_NFC" | "USB_HID_KEYBOARD" | "NONE" | "UNKNOWN"
// kiosk.js와 동일한 브릿지 - Android 래퍼 안에서는 window.onCardReaderModeChanged가, 일반 브라우저에서는 Web NFC 성공 시 직접 갱신한다.
let currentReaderMode = "UNKNOWN";
let adminHidBuffer = ""; // USB 키보드 에뮬레이션형 리더용 입력 버퍼
let adminHidTimeout = null;

function switchAdminScanMode(mode) {
  adminScanMode = mode;
  const nfcBtn = document.getElementById("admin-mode-nfc-btn");
  const qrBtn = document.getElementById("admin-mode-qr-btn");
  const nfcView = document.getElementById("admin-nfc-scan-view");
  const qrView = document.getElementById("admin-qr-scan-view");
  const nativeGuide = document.getElementById("admin-qr-native-guide");

  if (mode === "NFC") {
    nfcBtn.className = "btn-action btn-primary";
    qrBtn.className = "btn-action";
    qrBtn.style.background = "var(--surface-1)";
    qrBtn.style.color = "var(--text-main)";
    nfcView.style.display = "block";
    qrView.style.display = "none";
    if (nativeGuide) nativeGuide.style.display = "none";
    stopAdminCameraScanner();
    stopNativeQrScanIfActive();
    initAdminNfcReader();
  } else {
    qrBtn.className = "btn-action btn-primary";
    nfcBtn.className = "btn-action";
    nfcBtn.style.background = "var(--surface-1)";
    nfcBtn.style.color = "var(--text-main)";
    qrView.style.display = "block";
    nfcView.style.display = "none";

    const nativePanel = document.getElementById("admin-qr-native-panel");
    const webPanel = document.getElementById("admin-qr-web-panel");
    if (hasNativeQrBridge()) {
      // http로 접속하는 관리자/회원 앱은 비보안 컨텍스트라 브라우저 getUserMedia(카메라)가
      // OS 권한을 이미 줬어도 아예 막힌다 - 대신 네이티브 카메라를 이 점선 박스 안(전체화면이
      // 아님)에 그대로 겹쳐서 띄운다(window.onAndroidQrScanned로 결과가 돌아옴). "카메라 켜기"
      // 버튼 없이 QR 모드로 전환하는 즉시 카메라가 뜨게 한다.
      if (nativePanel) nativePanel.style.display = "block";
      if (webPanel) webPanel.style.display = "none";
      if (nativeGuide) nativeGuide.style.display = "block";
      startNativeQrScanForCurrentViewport();
    } else {
      if (nativePanel) nativePanel.style.display = "none";
      if (webPanel) webPanel.style.display = "block";
      if (nativeGuide) nativeGuide.style.display = "none";
      // "카메라 켜기" 버튼을 따로 누르지 않아도 QR 모드로 전환하는 즉시 카메라가 켜지게 한다.
      if (!adminCameraScanning) startAdminCameraScanner();
    }
  }
}

// 관리자 앱 안(AndroidInterface에 startQrScan이 있는 경우)인지 판별 - 일반 브라우저는
// 이 메서드 자체가 없으므로 기존 getUserMedia 경로를 그대로 쓴다.
function hasNativeQrBridge() {
  return !!(window.AndroidInterface && typeof window.AndroidInterface.startQrScan === "function");
}

// 네이티브 카메라 프리뷰를 #admin-qr-native-camera-slot과 정확히 같은 화면 위치/크기에 겹쳐
// 띄운다 - getBoundingClientRect()는 CSS px(WebView에서는 Android dp와 동일) 기준이라, 실 픽셀
// 변환(density 곱셈)은 네이티브(MainActivity.startNativeQrScan) 쪽에서 처리한다.
function startNativeQrScanForCurrentViewport() {
  if (!hasNativeQrBridge()) return;
  const slot = document.getElementById("admin-qr-native-camera-slot");
  if (!slot) return;
  const rect = slot.getBoundingClientRect();
  window.AndroidInterface.startQrScan(rect.left, rect.top, rect.width, rect.height);
}

function stopNativeQrScanIfActive() {
  if (window.AndroidInterface && typeof window.AndroidInterface.stopQrScan === "function") {
    window.AndroidInterface.stopQrScan();
  }
}

// 화면 회전 등으로 슬롯 위치/크기가 바뀌면 네이티브 카메라 프리뷰도 다시 맞춰준다.
window.addEventListener("resize", () => {
  const modal = document.getElementById("card-scanner-modal");
  if (!modal || !modal.classList.contains("active") || adminScanMode !== "QR") return;
  startNativeQrScanForCurrentViewport();
});

let adminCheckTimeout = null;

function triggerDetectionFeedback() {
  // 1. 진동 피드백 (모바일 지원 환경: 단일 숫자 및 배열 둘 다 지원)
  if (navigator.vibrate) {
    try {
      navigator.vibrate(100);
      navigator.vibrate([100]);
    } catch (e) {
      console.log("Vibration not allowed or supported yet:", e);
    }
  }

  // 1-2. 보조 사운드 피드백 (브라우저 진동 제한 시 보조)
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, audioCtx.currentTime); // 800Hz 소프트 삑소리
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
  } catch (e) {
    console.log("Audio feedback context block:", e);
  }

  // 2. 입력란 옆 초록색 체크표시 시각 피드백
  const check = document.getElementById("admin-detect-check");
  if (check) {
    check.style.display = "inline-block";

    if (adminCheckTimeout) {
      clearTimeout(adminCheckTimeout);
    }

    adminCheckTimeout = setTimeout(() => {
      check.style.display = "none";
    }, 2000);
  }

  maybeAutoConfirmDetection();
}

// ---------------- 자동 식별 (검색 모드에서 스캔 즉시 "검색하기"를 누른 것처럼 동작) ----------------
// 단말기(브라우저)별로 켜둔 상태를 기억한다 - 기본값은 켜짐.
const ADMIN_AUTO_DETECT_KEY = "admin_auto_detect_enabled";

function loadAdminAutoDetectPref() {
  const toggle = document.getElementById("admin-auto-detect-toggle");
  if (!toggle) return;
  const stored = localStorage.getItem(ADMIN_AUTO_DETECT_KEY);
  toggle.checked = stored === null ? true : stored === "true";
}

function saveAdminAutoDetectPref(checked) {
  localStorage.setItem(ADMIN_AUTO_DETECT_KEY, checked ? "true" : "false");
}

// 회원 찾기(SEARCH) 모드에 한해 - 카드 등록(REGISTER)은 실수로 잘못된 카드를 회원에게
// 잘못 등록할 위험이 있어 자동 식별 대상에서 제외하고 항상 수동 확인을 받는다.
function maybeAutoConfirmDetection() {
  if (scannerMode !== "SEARCH") return;
  const modal = document.getElementById("card-scanner-modal");
  if (!modal || !modal.classList.contains("active")) return;
  const toggle = document.getElementById("admin-auto-detect-toggle");
  if (!toggle || !toggle.checked) return;
  handleScannerConfirm();
}

// kiosk.js의 initWebNFC()와 동일한 판단 순서: Android 네이티브 래퍼(AndroidInterface) 안이면
// WebView가 Web NFC scan()을 지원하지 않으므로 그쪽은 시도하지 않고 네이티브 브릿지에 위임한다.
// 일반 브라우저면 Web NFC를 시도하고, 그마저 없으면 USB_HID_KEYBOARD(키보드 에뮬레이션형
// USB 리더)나 카메라 QR, 데모 시뮬레이션 버튼으로 자연스럽게 대체된다.
async function initAdminNfcReader() {
  if (window.AndroidInterface) {
    if (typeof window.AndroidInterface.getCurrentReaderMode === "function") {
      try {
        currentReaderMode = window.AndroidInterface.getCurrentReaderMode();
      } catch (e) {
        currentReaderMode = "UNKNOWN";
      }
    }
    console.log("Android Native App 카드 리더 브릿지 감지됨. 현재 모드:", currentReaderMode);
    return;
  }

  if (!("NDEFReader" in window)) return;

  // 이미 싱글톤 인스턴스가 존재하면 중복 생성 및 .scan() 중복 트리거를 차단하여 크래시 방지
  if (adminNdefReader) {
    console.log("NFC Reader already active.");
    return;
  }

  try {
    adminNdefReader = new NDEFReader();

    // NDEF 규격 카드 감지 리스너 (scan() 호출 전에 바인딩)
    adminNdefReader.addEventListener("reading", ({ serialNumber }) => {
      if (serialNumber && !adminNfcCooldown) {
        adminNfcCooldown = true;
        const uid = serialNumber.toUpperCase();
        document.getElementById("admin-card-uid-input").value = uid;
        triggerDetectionFeedback();

        // 1초 동안 동일 혹은 연속 접촉으로 인한 중복 동작 방지
        setTimeout(() => {
          adminNfcCooldown = false;
        }, 1000);
      }
    });

    // 비NDEF/스마트폰 HCE 접촉 감지 리스너
    adminNdefReader.addEventListener("readingerror", () => {
      if (adminNfcCooldown) return;
      adminNfcCooldown = true;
      setTimeout(() => {
        adminNfcCooldown = false;
      }, 1000);

      const rawHceToken = `HCE_EVENT_TOKEN_${Math.floor(Date.now())}`;
      document.getElementById("admin-card-uid-input").value = rawHceToken;
      triggerDetectionFeedback();
    });

    await adminNdefReader.scan();
    currentReaderMode = "WEB_NFC";
    console.log("Web NFC Auto Scan Activated.");
  } catch (e) {
    console.log("Web NFC Access/Scan Error:", e);
    adminNdefReader = null; // 실패 시 재시도 가능하게 초기화
  }
}

// ============ Android 네이티브 카드 리더 브릿지 (kiosk.js와 동일한 훅) ============
// 네이티브 앱이 evaluateJavascript로 이 이름 그대로 호출하므로 함수명을 바꾸면 안 된다.

window.onCardReaderModeChanged = function (mode) {
  currentReaderMode = mode;
  console.log("🔧 [카드 리더] 활성 모드 변경:", mode);
};

const PHONE_CARD_REJECT_MSG = "휴대폰은 카드로 등록할 수 없어요. 실물 카드를 대 주세요.";
function isPhonePayToken(v) { return /^SP1\./i.test((v || "").trim()); }

window.onAndroidNfcScanned = function (rawHexUid) {
  // 카드 스캐너 모달이 열려 있을 때만 반영 - 모달이 닫혀 있으면 관리자가 스캔을 기다리는
  // 상황이 아니므로 스탠바이 상태의 실수 태깅을 조용히 무시한다.
  const modal = document.getElementById("card-scanner-modal");
  if (!modal || !modal.classList.contains("active")) return;
  if (adminNfcCooldown) return;
  adminNfcCooldown = true;
  setTimeout(() => { adminNfcCooldown = false; }, 1000);

  // 등록 화면에선 휴대폰 결제 토큰(SP1.…)을 카드 번호 칸에 넣지 않는다(검색은 SP1 허용)
  if (scannerMode === "REGISTER" && isPhonePayToken(rawHexUid)) {
    showAlertModal(PHONE_CARD_REJECT_MSG);
    return;
  }
  document.getElementById("admin-card-uid-input").value = rawHexUid;
  triggerDetectionFeedback();
  console.log("⚡ [Android Native App] 하드웨어 카드 리더 스캔 성공:", rawHexUid);
};

window.onKioskReaderError = function (message) {
  console.log("⚠️ [Android Native] 카드 리더 사용 불가:", message);
  currentReaderMode = "NONE";
};

// 네이티브 QR 스캔(startNativeQrScan) 결과 콜백 - MainActivity.onNativeQrDecoded가 호출한다.
// 함수명을 바꾸면 안 된다. 카메라가 계속 켜져 있는 채로 프레임마다 계속 디코딩되므로(예전
// 전체화면 1회성 스캔과 달리), 웹 카메라 경로(scanAdminQrFrame)와 동일한 쿨다운을 공유해
// 같은 QR을 반복 인식해 진동/사운드가 연달아 울리지 않게 한다.
window.onAndroidQrScanned = function (text) {
  const modal = document.getElementById("card-scanner-modal");
  if (!modal || !modal.classList.contains("active") || adminQrCooldown) return;
  adminQrCooldown = true;
  if (scannerMode === "REGISTER" && isPhonePayToken(text)) {
    showAlertModal(PHONE_CARD_REJECT_MSG);
    setTimeout(() => { adminQrCooldown = false; }, 2000);
    return;
  }
  document.getElementById("admin-card-uid-input").value = text;
  triggerDetectionFeedback();
  console.log("⚡ [Android Native App] 네이티브 QR 스캔 성공:", text);
  setTimeout(() => { adminQrCooldown = false; }, 2000);
};

// USB 키보드 에뮬레이션형 리더(드라이버 불필요, 태그 시 UID를 키 입력처럼 전송) 지원.
// 카드 스캐너 모달이 열려 있을 때만 버퍼링해서, 검색창 등 다른 입력 중에는 간섭하지 않는다.
window.addEventListener("keydown", (e) => {
  const modal = document.getElementById("card-scanner-modal");
  if (!modal || !modal.classList.contains("active")) return;
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;

  if (e.key === "Enter") {
    if (adminHidBuffer.length >= 4) {
      const scannedUid = adminHidBuffer.trim();
      currentReaderMode = "USB_HID_KEYBOARD";
      if (scannerMode === "REGISTER" && isPhonePayToken(scannedUid)) {
        showAlertModal(PHONE_CARD_REJECT_MSG);
        adminHidBuffer = "";
        return;
      }
      document.getElementById("admin-card-uid-input").value = scannedUid;
      triggerDetectionFeedback();
      console.log("📇 [USB HID 키보드 리더] 스캔 감지:", scannedUid);
    }
    adminHidBuffer = "";
  } else if (e.key.length === 1) {
    adminHidBuffer += e.key;
    if (adminHidTimeout) clearTimeout(adminHidTimeout);
    adminHidTimeout = setTimeout(() => { adminHidBuffer = ""; }, 300);
  }
});

async function toggleAdminCameraScanner() {
  if (adminCameraScanning) {
    stopAdminCameraScanner();
  } else {
    await startAdminCameraScanner();
  }
}

async function startAdminCameraScanner(facingMode) {
  const videoBox = document.getElementById("admin-camera-video-box");
  const video = document.getElementById("admin-qr-video");
  const toggleBtn = document.getElementById("admin-camera-toggle-btn");
  const flipBtn = document.getElementById("admin-camera-flip-btn");
  const fm = facingMode || adminFacingMode;

  // 전면 카메라일 때만 .mirror-mode 클래스로 좌우반전 적용
  if (video) {
    if (fm === "user") {
      video.classList.add("mirror-mode");
    } else {
      video.classList.remove("mirror-mode");
    }
  }

  try {
    adminVideoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: fm } });
    video.srcObject = adminVideoStream;
    video.setAttribute("playsinline", true);
    await video.play();

    // 카메라 사용 중에는 외부 리더(USB CCID/벤더 HID)와의 동시 폴링 충돌을 피하기 위해
    // 네이티브 래퍼에 일시정지를 요청한다 (kiosk.js와 동일 패턴). 내장 Web NFC는 카메라와
    // 무관하게 계속 동작해도 문제없어 별도 처리하지 않는다.
    if (window.AndroidInterface && typeof window.AndroidInterface.pauseReaderForCamera === "function") {
      window.AndroidInterface.pauseReaderForCamera();
    }

    adminCameraScanning = true;
    adminFacingMode = fm;
    if (videoBox) videoBox.style.display = "block";
    if (toggleBtn) {
      toggleBtn.innerText = "카메라 끄기";
      toggleBtn.style.background = "rgba(239,68,68,0.3)";
      toggleBtn.style.color = "#fca5a5";
    }
    // 카메라가 켜지면 전환 버튼 표시
    if (flipBtn) flipBtn.style.display = "inline-flex";

    scanAdminQrFrame();
  } catch (err) {
    console.error("Camera access error:", err);
    await showAlertModal("카메라에 접근할 수 없습니다. 카메라 권한을 확인하거나 NFC 태깅을 이용해 주세요.");
  }
}

async function flipAdminCamera() {
  // 전/후면 전환
  const newFacing = (adminFacingMode === "user") ? "environment" : "user";
  // 현재 스트림 정지 (애님 멈완하지 않고 실태만 없애움)
  if (adminAnimFrameId) { cancelAnimationFrame(adminAnimFrameId); adminAnimFrameId = null; }
  if (adminVideoStream) { adminVideoStream.getTracks().forEach(t => t.stop()); adminVideoStream = null; }
  adminCameraScanning = false;
  // 새 카메라로 재시작
  await startAdminCameraScanner(newFacing);
}

function stopAdminCameraScanner() {
  if (adminAnimFrameId) {
    cancelAnimationFrame(adminAnimFrameId);
    adminAnimFrameId = null;
  }
  if (adminVideoStream) {
    adminVideoStream.getTracks().forEach(track => track.stop());
    adminVideoStream = null;
  }
  adminCameraScanning = false;

  const videoBox = document.getElementById("admin-camera-video-box");
  const toggleBtn = document.getElementById("admin-camera-toggle-btn");
  const flipBtn = document.getElementById("admin-camera-flip-btn");
  if (videoBox) videoBox.style.display = "none";
  if (flipBtn) flipBtn.style.display = "none"; // 카메라 끌면 전환 버튼 숨김
  if (toggleBtn) {
    toggleBtn.innerText = "카메라 켜기";
    toggleBtn.style.background = "rgba(103,129,192,0.2)";
    toggleBtn.style.color = "var(--accent-cyan)";
  }

  // 카메라 드라이버 완전 해제 후 지연을 두고 외부 리더 재활성화 (kiosk.js와 동일 패턴)
  setTimeout(() => {
    if (window.AndroidInterface && typeof window.AndroidInterface.reenableNfcReader === "function") {
      window.AndroidInterface.reenableNfcReader();
      console.log("⚡ [Android Native App] 네이티브 카드 리더 재활성화 호출 완료.");
    }
  }, 500);
}

function scanAdminQrFrame() {
  if (!adminCameraScanning) return;

  const video = document.getElementById("admin-qr-video");
  const canvas = document.getElementById("admin-qr-canvas");
  if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) {
    adminAnimFrameId = requestAnimationFrame(scanAdminQrFrame);
    return;
  }

  const ctx = canvas.getContext("2d");
  canvas.height = video.videoHeight;
  canvas.width = video.videoWidth;
  // 전면 카메라일 때만 좌우반전 보정 (후면은 정방향)
  if (adminFacingMode === "user") {
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    ctx.restore();
  } else {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  if (window.jsQR) {
    const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth"
    });

    if (code && code.data && !adminQrCooldown) {
      adminQrCooldown = true;
      const detectedQr = code.data.trim();
      document.getElementById("admin-card-uid-input").value = detectedQr;
      triggerDetectionFeedback();

      // 2초 동안 동일 혹은 신규 스캔으로 인한 연속 스캔 방지
      setTimeout(() => {
        adminQrCooldown = false;
      }, 2000);
    }
  }

  adminAnimFrameId = requestAnimationFrame(scanAdminQrFrame);
}

// ============ 카드 스캐너 모달 (검색 모드 / 등록 모드 공용) ============
let scannerMode = "SEARCH"; // SEARCH | REGISTER
let scannerContext = null; // REGISTER 모드일 때 { userId, cardType }

function openScannerModal(mode, context) {
  scannerMode = mode;
  scannerContext = context || null;

  const title = document.getElementById("scanner-modal-title");
  const desc = document.getElementById("scanner-modal-desc");
  const confirmBtn = document.getElementById("scanner-confirm-btn");
  document.getElementById("admin-card-uid-input").value = "";
  loadAdminAutoDetectPref();
  const autoDetectRow = document.getElementById("admin-auto-detect-row");
  if (autoDetectRow) autoDetectRow.style.display = mode === "SEARCH" ? "flex" : "none";
  // REGISTER는 이제 NFC 카드 전용(QR은 자동 발급) - 카메라 QR 모드 토글은 회원 검색
  // 때만 의미가 있으므로 등록 모드에서는 숨긴다.
  const qrModeBtn = document.getElementById("admin-mode-qr-btn");
  if (qrModeBtn) qrModeBtn.style.display = mode === "SEARCH" ? "" : "none";

  if (mode === "SEARCH") {
    title.innerHTML = `${icon("card")} NFC/QR 태그로 회원 찾기`;
    desc.innerHTML = "회원의 <strong>NFC 카드를 태그</strong>하거나 <strong>QR 코드를 카메라에 비추면</strong> 해당 회원 상세 페이지로 바로 이동합니다.";
    confirmBtn.innerText = "검색하기";
    switchAdminScanMode("NFC");
  } else {
    title.innerHTML = `${icon("card")} NFC 카드 등록`;
    desc.innerHTML = `<strong>NFC 카드</strong>를 태그하면 이 회원에게 등록(또는 교체)됩니다.`;
    confirmBtn.innerText = "등록하기";
    switchAdminScanMode("NFC");
  }

  showModal("card-scanner-modal");
}

function closeScannerModal() {
  stopAdminCameraScanner();
  stopNativeQrScanIfActive();
  hideModal("card-scanner-modal");
}

async function handleScannerConfirm() {
  const cardUid = document.getElementById("admin-card-uid-input").value.trim();
  if (!cardUid) {
    await showAlertModal("NFC 카드를 태그하시거나 QR 코드를 카메라에 스캔해 주세요.");
    return;
  }

  if (scannerMode === "SEARCH") {
    // 회원 앱 결제 QR(매번 바뀜)은 서버에서 회원을 찾는다
    if (/^SP1\./i.test(cardUid)) {
      try {
        const res = await adminFetch(`${API_BASE}/admin/qr/resolve`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload: cardUid }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { await showAlertModal(data.detail || "QR을 확인하지 못했어요."); return; }
        closeScannerModal();
        openMemberDetail(data.user_id);
      } catch (err) {
        await showAlertModal("서버 연결에 실패했습니다.");
      }
      return;
    }
    const card = cards.find(c => c.card_uid === cardUid && c.card_type !== "QR_CODE");
    if (!card) {
      await showAlertModal("등록되지 않은 카드입니다.");
      return;
    }
    closeScannerModal();
    openMemberDetail(card.user_id);
    return;
  }

  // REGISTER 모드 (NFC 카드 전용 - QR은 회원가입 시 자동 발급되며 유출 시 "재발급" 버튼으로만 교체)
  if (isPhonePayToken(cardUid)) {
    await showAlertModal(PHONE_CARD_REJECT_MSG);
    return;
  }
  const { userId } = scannerContext;
  try {
    const res = await adminFetch(`${API_BASE}/admin/cards`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card_uid: cardUid, card_type: "NFC", user_id: userId })
    });

    if (res.ok) {
      closeScannerModal();
      await loadAdminCards();
      if (currentDetailUserId === userId) renderDetailCardSlots();
      await showAlertModal("🎉 NFC 카드가 등록(또는 교체)되었습니다.");
    } else {
      const errData = await res.json().catch(() => ({}));
      await showAlertModal(`등록 실패: ${errData.detail || "오류 발생"}`);
    }
  } catch (err) {
    console.error("Register card error:", err);
    await showAlertModal("서버 통신 중 에러가 발생했습니다.");
  }
}

// ============ 데이터 로드 ============

async function loadAdminUsers() {
  try {
    const res = await adminFetch(`${API_BASE}/users`);
    if (!res.ok) return;
    users = await res.json();
    renderMemberFeed();
    renderSuspendedUserList();
  } catch (err) {
    console.error("Failed to load users:", err);
  }
}

// 전체 메뉴 카탈로그 - 키오스크 탭의 "노출 메뉴 배정" 체크리스트와 "메뉴 관리" 모달을
// 그리는 데 쓰인다. 메뉴 자체의 CRUD(추가/삭제)도 이 카탈로그를 대상으로 여기서 이뤄진다.
async function loadAdminProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    products = await res.json();
    renderKioskList();
  } catch (err) {
    console.error("Failed to load products:", err);
  }
}

async function loadAdminCards() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/cards`);
    if (!res.ok) return;
    cards = await res.json();
  } catch (err) {
    console.error("Failed to load cards:", err);
  }
}

async function loadStatsSummary() {
  loadHomeRecentPayments(); // 결제가 생기면 stats 신호가 오므로 홈 "최근 결제"도 같이 갱신
  try {
    const res = await adminFetch(`${API_BASE}/admin/stats/summary`);
    if (!res.ok) return;
    renderDashboard(await res.json());
  } catch (err) {
    console.error("Failed to load stats summary:", err);
  }
}

// 홈 "최근 결제"(2026-11-22) - 모든 키오스크 성공 결제 최신 3건. 충전 행과 같은 마크업,
// 아래 줄은 시간 · 메뉴, 금액은 -로. 누르면 그 회원 상세.
async function loadHomeRecentPayments() {
  const box = document.getElementById("admin-recent-payment-list");
  if (!box) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/payments/recent?limit=3`);
    if (!res.ok) return;
    const { items } = await res.json();
    if (!items.length) {
      box.innerHTML = `<p class="admin-recent-empty">아직 결제 내역이 없어요.</p>`;
      return;
    }
    box.innerHTML = "";
    items.forEach(item => {
      const row = document.createElement("div");
      row.className = "activity-row admin-recent-row";
      if (item.user_id != null) row.onclick = () => openMemberDetail(item.user_id);
      const sub = formatDateTimeKST(item.event_time) + (item.product_details ? ` · ${escapeHtml(item.product_details)}` : "");
      row.innerHTML = `
        <span class="activity-icon">${icon("card")}</span>
        <div class="activity-info">
          <div class="activity-title-row"><span class="activity-title">${escapeHtml(item.user_name)}</span></div>
          <div class="activity-sub">${sub}</div>
        </div>
        <div class="activity-amount-col">
          <div class="activity-amount">-${Number(item.amount).toLocaleString()}원</div>
        </div>`;
      box.appendChild(row);
    });
  } catch (err) {
    console.error("Failed to load recent payments:", err);
  }
}

// 통계 숫자는 800 웨이트라 "5,400,000원"이 타일 폭을 넘으면 통째로 줄바꿈됐다 - 단위("원"/"명")를
// 작은 <small>로 떼어내고 CSS에서 nowrap/tabular-nums를 걸어 숫자 줄만 붙여 쓴다.
function statAmountHtml(value, unit = "원") {
  return `${Number(value).toLocaleString()}<small class="stat-unit">${unit}</small>`;
}

// 홈 기간 요약(#admin-b) - 오늘/이번 달을 토글 없이 표 한 장에 같이 그린다.
function renderHomePeriodStats(stats) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = statAmountHtml(v); };
  set("stat-today-deposit", stats.today.deposit_amount);
  set("stat-today-payment", stats.today.payment_amount);
  set("stat-month-deposit", stats.this_month.deposit_amount);
  set("stat-month-payment", stats.this_month.payment_amount);
}

function renderDashboard(stats) {
  const totalBalance = Number(stats.total_balance).toLocaleString();
  // 회원 수는 활성 회원 기준(2026-12-10 사용자 요청 - 전엔 잔액이 있는 회원 수)
  const memberCount = Number(stats.active_users ?? stats.users_with_balance).toLocaleString();
  document.getElementById("stat-total-balance").innerHTML = `${totalBalance}<span class="user-balance-unit">원</span>`;
  document.getElementById("stat-users-with-balance").innerText = memberCount;
  renderHomePeriodStats(stats);

  // 처리 대기(대기/오류)는 잔액 카드 자체를 초록 대기 상태로 바꿔 보여준다(#admin-b) - 회원 앱
  // 충전 대기 카드(user.js renderPendingDepositCard)와 같은 마크업/클래스. 0건이면 평소 카드.
  const pendingCount = stats.pending_deposit_count;
  const errorCount = stats.error_deposit_count;
  const totalCount = pendingCount + errorCount;
  const card = document.getElementById("admin-card-box");
  const slot = document.getElementById("admin-card-pending");
  if (card && slot) {
    card.classList.toggle("has-pending", totalCount > 0);
    if (totalCount > 0) {
      const subParts = [];
      if (pendingCount > 0) subParts.push(`대기 ${pendingCount}건`);
      if (errorCount > 0) subParts.push(`오류 ${errorCount}건`);
      slot.innerHTML = `
        <div class="ucp-top">
          <div class="ucp-when">${subParts.join(" · ")}</div>
          <div class="ucp-title">처리 대기 ${totalCount}건</div>
          <button type="button" class="ucp-btn" onclick="switchAdminView('inbox')">충전함에서 처리하기</button>
        </div>
        <div class="ucp-band">
          <span><span class="ucp-band-label">총 보유 잔액</span> <strong>${totalBalance}<small>원</small></strong></span>
          <span class="ucp-band-after">회원 <strong>${memberCount}명</strong></span>
        </div>`;
    } else {
      slot.innerHTML = "";
    }
  }

  const badgeCount = totalCount;
  const badge = document.getElementById("inbox-tab-badge");
  if (badge) {
    badge.style.display = badgeCount > 0 ? "flex" : "none";
    badge.innerText = badgeCount > 99 ? "99+" : String(badgeCount);
  }
}

// ============ 회원 검색 피드 (트위터 피드 스타일) ============

function renderMemberFeedCard(u) {
  const isActive = u.status === "ACTIVE";
  const dotClass = isActive ? "" : (u.status === "INACTIVE" ? "inactive" : "suspended");
  const div = document.createElement("div");
  div.className = "glass-container member-card";
  div.onclick = () => openMemberDetail(u.id);
  div.innerHTML = `
    <div class="member-card-info">
      <div class="member-card-name">
        <span class="status-dot ${dotClass}"></span>${u.name}
        ${isDiscountType(u.user_type) ? `<span class="badge-tag badge-senior" style="margin-left: 0.4rem;">${userTypeLabel(u.user_type)}</span>` : ''}
        ${u.status === 'INACTIVE' ? '<span class="badge-tag badge-inactive" style="margin-left: 0.4rem;">비활성</span>' : ''}
        ${u.is_admin ? '<span class="badge-tag badge-admin" style="margin-left: 0.4rem;">관리자</span>' : ''}
        ${u.family_head_id ? '<span class="badge-tag badge-inactive" style="margin-left: 0.4rem;">가족</span>' : ''}
      </div>
      <div class="member-card-sub">${u.phone ? formatPhoneDisplay(u.phone) : '연락처 없음'}${u.family_head_id ? ` · ${escapeHtml(u.family_head_name || "")}님 가족` : ''}</div>
    </div>
    <div class="member-card-balance">${u.family_head_id ? '<span style="font-size:0.75em;color:var(--text-muted);font-weight:500;">가족 </span>' : ''}${(u.family_head_id ? u.wallet_balance : u.credit_balance).toLocaleString()}원</div>
  `;
  return div;
}

// 필터 접기/펴기(2026-12-10 사용자 요청 "지저분하다") - 회원 목록·충전함 모두 검색창 오른쪽 "필터" 버튼으로 칩/날짜를 펼친다.
// 접혀 있어도 걸린 조건 수는 버튼 배지로, 결과는 목록 위 "필터 해제" 줄로 보인다.
function toggleFilterPanel(which, open) {
  const panel = document.getElementById(`${which}-filter-panel`);
  const btn = document.getElementById(`${which}-filter-toggle`);
  if (!panel) return;
  const next = open === undefined ? !panel.classList.contains("open") : open;
  panel.classList.toggle("open", next);
  btn?.classList.toggle("open", next);
  btn?.setAttribute("aria-expanded", String(next));
}
function setFilterBadge(which, n) {
  const badge = document.getElementById(`${which}-filter-badge`);
  if (badge) badge.textContent = n ? String(n) : "";
  document.getElementById(`${which}-filter-toggle`)?.classList.toggle("has-active", !!n);
}

function clearMemberFilters() {
  memberFilter = "";
  const input = document.getElementById("member-search-input");
  if (input) input.value = "";
  renderMemberFeed();
}

// 입력칸 오른쪽 X 버튼(#26) - 검색어를 지우고 목록/하이라이팅을 원래대로 되돌린다.
function clearMemberSearchInput() {
  const input = document.getElementById("member-search-input");
  if (!input) return;
  input.value = "";
  renderMemberFeed();
  input.focus();
}

// 회원 목록 필터 칩(2026-12-10 사용자 요청: 활성/비활성/시니어/어린이/미취학/관리자). 하나만 고르고, 다시 누르면 해제(전체).
// 미취학은 회원 유형이 따로 없어 생년월일로 센다 - 태어난 해 기준 한국 나이 7세 이하(어린이 8~13세 아래, member_age.py와 같은 기준).
let memberFilter = "";
const MEMBER_FILTERS = [
  ["ACTIVE", "활성", u => u.status === "ACTIVE"],
  ["INACTIVE", "비활성", u => u.status === "INACTIVE"],
  ["SENIOR", "시니어", u => u.user_type === "SENIOR"],
  ["CHILD", "어린이", u => u.user_type === "CHILD"],
  ["PRESCHOOL", "미취학", u => isPreschoolMember(u)],
  ["ADMIN", "관리자", u => !!u.is_admin],
];
function isPreschoolMember(u) {
  if (!u.birth_date) return false;
  const year = Number(String(u.birth_date).slice(0, 4));
  if (!year) return false;
  const koreanAge = new Date().getFullYear() - year + 1;
  return koreanAge >= 1 && koreanAge <= 7;
}
function selectMemberFilter(key) {
  memberFilter = memberFilter === key ? "" : key;
  renderMemberFeed();
}
function renderMemberFilterChips(pool) {
  const row = document.getElementById("member-filter-chips");
  if (!row) return;
  row.innerHTML = MEMBER_FILTERS.map(([key, label, fn]) => `
    <button type="button" class="filter-chip ${key === memberFilter ? "active" : ""}" onclick="selectMemberFilter('${key}')">
      ${label}<span class="filter-chip-count">${pool.filter(fn).length.toLocaleString()}</span>
    </button>`).join("");
}

// 정지 회원은 검색/목록에서 숨긴다(#28) - "개발자 메뉴" 안의 정지 유저 목록에서만 보인다.
function renderMemberFeed() {
  const feed = document.getElementById("search-member-feed");
  if (!feed) return;
  const query = (document.getElementById("member-search-input")?.value || "").trim().toLowerCase();
  document.getElementById("member-search-input-wrap")?.classList.toggle("has-value", !!query);

  const activeUsers = users.filter(u => u.status !== "SUSPENDED");
  const searched = !query ? activeUsers : activeUsers.filter(u => {
    const haystack = [u.name, u.phone].filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query);
  });
  // 칩 건수는 검색어까지 적용한 기준(검색 결과 안에서 몇 명인지)
  renderMemberFilterChips(searched);
  const chip = MEMBER_FILTERS.find(f => f[0] === memberFilter);
  setFilterBadge("member", chip ? 1 : 0);
  const filtered = chip ? searched.filter(chip[2]) : searched;

  // 필터가 걸려 있으면 목록 맨 위에 "필터 해제" 버튼을 둔다(#26) - 검색 패널을 다시 열지
  // 않고도 목록만 빠르게 전체로 되돌릴 수 있게.
  const clearFilterHtml = (query || chip)
    ? `<button type="button" class="member-search-clear-filter" onclick="clearMemberFilters()">필터 해제 (${filtered.length.toLocaleString()}명)</button>`
    : "";

  if (filtered.length === 0) {
    feed.innerHTML = clearFilterHtml + `<p style="text-align:center; color: var(--text-muted); padding: 2rem 0;">${(query || chip) ? '조건에 맞는 회원이 없습니다.' : '등록된 회원이 없습니다.'}</p>`;
    return;
  }
  feed.innerHTML = clearFilterHtml;
  filtered.forEach(u => feed.appendChild(renderMemberFeedCard(u)));
}

// "개발자 메뉴" 안의 정지 유저 목록 - renderMemberFeed에서 숨긴 정지 회원을 여기서만 보여준다.
// 카드를 누르면 기존 회원 상세(openMemberDetail)로 그대로 진입해 재활성화/삭제를 할 수 있다.
function renderSuspendedUserList() {
  const list = document.getElementById("suspended-user-list");
  if (!list) return;
  const suspended = users.filter(u => u.status === "SUSPENDED");

  const countEl = document.getElementById("suspended-user-count");
  if (countEl) countEl.innerText = suspended.length ? `(${suspended.length}건)` : "";

  if (suspended.length === 0) {
    list.innerHTML = `<p style="text-align:center; color: var(--text-muted); padding: 1rem 0; font-size: 0.85rem;">정지된 회원이 없습니다.</p>`;
    return;
  }
  list.innerHTML = "";
  suspended.forEach(u => list.appendChild(renderMemberFeedCard(u)));
}

// 홈 "최근 처리 내역" - 계좌 입금(bankTransactions) 전체를 시간순으로 보여주는 실시간
// 피드. 카드를 누르면 openDepositDetailModal로 상세/처리 모달이 뜬다(카드 자체에는
// 이름/시각+상태/금액만 보여준다). 회원상세/키오스크상세처럼 전용 스크롤 박스 없이
// window(페이지 전체)가 스크롤되고, 바닥에 가까워지면 setupActivityFeedInfiniteScroll이
// 다음 페이지를 이어서 그린다(#redesign3 - 예전엔 .activity-feed-scroll 안에서만 스크롤하는
// 고정 높이 레이아웃이었는데, "2단 스크롤" 문제가 있어 다른 상세 뷰들과 같은 방식으로 통일).
const ACTIVITY_PAGE_SIZE = 15;
let activityFeedLimit = ACTIVITY_PAGE_SIZE;
let activityFeedMergedCache = [];

const DEPOSIT_STATUS_META = {
  PENDING: { text: "대기", cls: "status-pending" },
  ERROR: { text: "오류", cls: "status-rejected" },
  CREDITED: { text: "완료", cls: "status-done" },
  CREDITED_MANUAL: { text: "완료(예외)", cls: "status-done" },
  OTHER: { text: "기타", cls: "status-other" },
  INACTIVE: { text: "비활성", cls: "status-inactive" },
};

// 충전함 제목 옆 필터 - 예전엔 키오스크 선택기와 같은 드롭다운(눌러야 펼쳐짐)이었는데(#26),
// 값이 3개뿐이라 펼치고 고르는 동작 자체가 불필요한 클릭이었다. 대기/오류처럼 "지금 몇 건
// 처리할 게 있는지"가 중요한 화면이라 각 칩에 건수를 같이 보여주는 상시 노출 칩 행으로
// 바꿨다(#redesign) - bankTransactions가 커서 없이 전체를 한 번에 불러오므로(loadBankTransactions)
// 로컬 배열 길이를 세는 것만으로 카운트가 정확하다.
// 완료는 회원 본인 확정(CREDITED)과 관리자 대신 처리(CREDITED_MANUAL)를 합쳐 센다. 비활성
// (INACTIVE, #inactive)은 비활성 회원과 매칭된 입금 - 아무 처리 없이 남겨 두는 건이라 오류와 따로 둔다.
// 관리자가 사유를 남겨 종결한 "기타"(OTHER)는 전체에서만 보인다.
// 신고(2026-12-10): 회원이 "내가 보낸 돈이 아니에요"로 돌려보낸 오류(member_report NOT_MINE) - 이름이 안 맞아 생긴
// 오류와 따로 본다(관리자가 실제로 보낸 사람을 찾아야 하는 건). 오류 칩엔 신고 건을 뺀다.
// 충전함 칩(2026-12-10, 사용자 관리와 같은 방식): 하나만 고르고 다시 누르면 해제(= 전체). "전체" 칩은 없고 기타도 칩으로 둔다.
// 신고 = 회원이 "내가 보낸 돈이 아니에요"로 돌려보낸 오류(member_report NOT_MINE) - 이름이 안 맞아 생긴 오류와 따로 본다.
const isDepositReport = t => t.status === "ERROR" && t.member_report === "NOT_MINE";
const INBOX_FILTERS = [
  ["PENDING", "대기", t => t.status === "PENDING", "amber"],
  ["ERROR", "오류", t => t.status === "ERROR" && !isDepositReport(t), "danger"],
  ["REPORT", "신고", isDepositReport, "danger"],
  ["DONE", "완료", t => t.status === "CREDITED" || t.status === "CREDITED_MANUAL", ""],
  ["OTHER", "기타", t => t.status === "OTHER", ""],
  ["INACTIVE", "비활성", t => t.status === "INACTIVE", ""],
];
// 상태 배지: 신고 건은 "신고", 회원이 충전 아님으로 뺀 기타는 "기타(회원)".
function depositStatusMeta(t) {
  if (isDepositReport(t)) return { text: "신고", cls: "status-rejected" };
  if (t.status === "OTHER" && t.member_report === "NOT_CHARGE") return { text: "기타(회원)", cls: "status-other" };
  return DEPOSIT_STATUS_META[t.status] || { text: t.status, cls: "status-pending" };
}
let inboxDepositFilter = ""; // "" = 전체(칩 안 고름). 예전 호출의 "ALL"도 전체로 본다.

function selectInboxFilter(filter) {
  inboxDepositFilter = inboxDepositFilter === filter ? "" : filter;
  activityFeedLimit = ACTIVITY_PAGE_SIZE;
  renderInboxActivityFeed();
}

// 검색어 + 날짜(KST, 입금 등록 시각 기준)까지 적용한 목록 - 칩 건수도 이 안에서 센다.
function kstDateStr(iso) {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }); // YYYY-MM-DD
}
function inboxSearchPool() {
  const q = (document.getElementById("inbox-search-input")?.value || "").trim().toLowerCase();
  const qDigits = q.replace(/[,원\s]/g, "");
  const from = document.getElementById("inbox-date-from")?.value || "";
  const to = document.getElementById("inbox-date-to")?.value || "";
  return bankTransactions.filter(t => {
    if (from || to) {
      const d = kstDateStr(t.created_at);
      if (from && d < from) return false;
      if (to && d > to) return false;
    }
    if (!q) return true;
    const hay = [t.depositor_name, t.matched_user_name, t.reported_by_user_name, t.resolution_memo].filter(Boolean).join(" ").toLowerCase();
    if (hay.includes(q)) return true;
    return /^\d+$/.test(qDigits) && String(t.amount).includes(qDigits);
  });
}

function renderInboxFilterSelector(pool = inboxSearchPool()) {
  const row = document.getElementById("inbox-filter-chips");
  if (!row) return;
  row.innerHTML = INBOX_FILTERS.map(([key, label, fn, tone]) => `
    <button type="button" class="filter-chip ${tone ? `filter-chip-${tone}` : ""} ${key === inboxDepositFilter ? "active" : ""}" onclick="selectInboxFilter('${key}')">
      ${label}<span class="filter-chip-count">${pool.filter(fn).length.toLocaleString()}</span>
    </button>`).join("");
}

function onInboxSearchInput() {
  activityFeedLimit = ACTIVITY_PAGE_SIZE;
  renderInboxActivityFeed();
}
function clearInboxSearchInput() {
  const input = document.getElementById("inbox-search-input");
  if (!input) return;
  input.value = "";
  onInboxSearchInput();
  input.focus();
}

// 날짜 빠른 선택 - 오늘/어제/7일/30일/이번 달. 고른 범위와 입력칸이 같으면 그 버튼이 눌린 상태로 보인다.
const INBOX_DATE_PRESETS = [["today", "오늘"], ["yesterday", "어제"], ["7d", "7일"], ["30d", "30일"], ["month", "이번 달"]];
function inboxPresetRange(key) {
  const today = kstDateStr(new Date().toISOString());
  const back = n => kstDateStr(new Date(Date.now() - n * 86400000).toISOString());
  if (key === "today") return [today, today];
  if (key === "yesterday") return [back(1), back(1)];
  if (key === "7d") return [back(6), today];
  if (key === "30d") return [back(29), today];
  if (key === "month") return [today.slice(0, 8) + "01", today];
  return ["", ""];
}
function selectInboxDatePreset(key) {
  const fromEl = document.getElementById("inbox-date-from");
  const toEl = document.getElementById("inbox-date-to");
  const [f, t] = inboxPresetRange(key);
  const same = fromEl.value === f && toEl.value === t;
  fromEl.value = same ? "" : f;
  toEl.value = same ? "" : t;
  onInboxDateChange();
}
function onInboxDateChange() {
  const fromEl = document.getElementById("inbox-date-from");
  const toEl = document.getElementById("inbox-date-to");
  if (fromEl.value && toEl.value && fromEl.value > toEl.value) toEl.value = fromEl.value;
  activityFeedLimit = ACTIVITY_PAGE_SIZE;
  renderInboxActivityFeed();
}
function renderInboxDatePresets() {
  const box = document.getElementById("inbox-date-presets");
  if (!box) return;
  const from = document.getElementById("inbox-date-from")?.value || "";
  const to = document.getElementById("inbox-date-to")?.value || "";
  box.innerHTML = INBOX_DATE_PRESETS.map(([key, label]) => {
    const [f, t] = inboxPresetRange(key);
    return `<button type="button" class="inbox-date-preset ${from && f === from && t === to ? "active" : ""}" onclick="selectInboxDatePreset('${key}')">${label}</button>`;
  }).join("");
}
function clearInboxFilters() {
  inboxDepositFilter = "";
  ["inbox-search-input", "inbox-date-from", "inbox-date-to"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
  activityFeedLimit = ACTIVITY_PAGE_SIZE;
  renderInboxActivityFeed();
}

function buildDepositEvents(filter = inboxDepositFilter, source = bankTransactions) {
  const chip = INBOX_FILTERS.find(f => f[0] === filter);
  return source
    .filter(t => !chip || chip[2](t))
    .map(t => {
    // "SIM_" 접두사(processDepositDetection 참고)는 수신 시뮬레이션 버튼으로 등록된 테스트
    // 건이다 - 실제 입금과 겉모습이 똑같으면 관리자가 실제 수신으로 착각할 수 있어(실제로
    // 겪은 문제) 목록에서부터 표시를 다르게 한다.
    const isSimulated = (t.external_txn_id || "").startsWith("SIM_");
    const meta = depositStatusMeta(t);
    const name = t.matched_user_name || t.depositor_name;
    return {
      id: t.id,
      time: t.created_at,
      icon: icon("bank"),
      title: name,
      isSimulated,
      amount: t.amount,
      status: meta.text,
      statusClass: meta.cls,
      isCredited: t.status === "CREDITED" || t.status === "CREDITED_MANUAL",
      needsAction: t.status === "PENDING" || t.status === "ERROR",
    };
  }).sort((a, b) => new Date(b.time) - new Date(a.time));
}

// 충전함 날짜 묶음(#inactive) - 한국 시각 기준 날짜 키("2026. 10. 23. (금)" 형태)와 머리말 문구.
function inboxDateKeyKST(iso) {
  return new Date(iso).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
}
function inboxDateLabelKST(iso) {
  const key = inboxDateKeyKST(iso);
  if (key === inboxDateKeyKST(new Date().toISOString())) return "오늘";
  if (key === inboxDateKeyKST(new Date(Date.now() - 86400000).toISOString())) return "어제";
  return new Date(iso).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "short" });
}

function renderActivityLine(ev) {
  // 대기/오류 배지는 이름 아래 줄이 아니라 이름 오른쪽에 나란히(#redesign) - 상태를 보려고
  // 시선을 아래로 옮길 필요가 없게. 오류는 이미 이 배지 + 행 왼쪽 빨간 스트립(is-error)으로
  // 표시되므로 이름 앞 ⚠️ 이모지는 중복이라 뺐고, 시뮬레이션 건 표시(구 🧪 이모지)도 같은
  // 자리에 텍스트 배지로 바꿔 이 앱의 단색 라인 아이콘 컨셉과 안 맞는 이모지를 없앴다.
  return `
    <span class="activity-icon">${ev.icon}</span>
    <div class="activity-info">
      <div class="activity-title-row">
        <span class="activity-title">${ev.title}</span>
        <span class="activity-status ${ev.statusClass}">${ev.status}</span>
        ${ev.isSimulated ? '<span class="activity-status status-other">테스트</span>' : ""}
      </div>
      <div class="activity-sub">${formatDateTimeKST(ev.time)}</div>
    </div>
    <div class="activity-amount-col">
      <div class="activity-amount${ev.isCredited ? " is-credited" : ""}">${ev.isCredited ? "+" : ""}${ev.amount.toLocaleString()}원</div>
    </div>
  `;
}

function renderActivityCard(ev) {
  const div = document.createElement("div");
  // 심각도를 형태로(#redesign) - 대기/오류는 왼쪽 색 스트립으로 눈에 띄게, 처리된
  // 건(완료/기타)은 살짝 흐리고 촘촘하게 묶어서 시선이 위쪽(처리 대기)에 먼저 가게 한다.
  const severityClass = !ev.needsAction ? "is-resolved"
    : ev.statusClass === "status-rejected" ? "is-error" : "is-pending";
  div.className = `glass-container activity-row ${severityClass}`;
  div.style.cursor = "pointer";
  div.onclick = () => openDepositDetailModal(ev.id);
  div.innerHTML = renderActivityLine(ev);
  return div;
}

// 홈 "최근 충전"(#admin-b, 옛 "최근 입금") - 충전함과 같은 행 마크업으로 시간순 최신 3건만. 처리 대기 정렬은
// 안 한다(대기/오류는 바로 위 배너가 이미 따로 알려준다).
function renderHomeRecentDeposits() {
  const box = document.getElementById("admin-recent-list");
  if (!box) return;
  const events = buildDepositEvents("ALL").slice(0, 3);
  if (events.length === 0) {
    box.innerHTML = `<p class="admin-recent-empty">아직 충전 내역이 없어요.</p>`;
    return;
  }
  box.innerHTML = "";
  events.forEach(ev => {
    const row = document.createElement("div");
    row.className = "activity-row admin-recent-row";
    row.onclick = () => openDepositDetailModal(ev.id);
    row.innerHTML = renderActivityLine(ev);
    // 평범한 "완료" 배지는 홈에선 뺀다 - 대부분이 완료라 이름만 좁아진다. 대기/오류/완료(예외)/
    // 테스트처럼 평소와 다른 상태만 남긴다.
    if (ev.status === "완료") row.querySelector(".activity-status.status-done")?.remove();
    box.appendChild(row);
  });
}

function renderInboxActivityFeed() {
  const feed = document.getElementById("inbox-activity-feed");
  if (!feed) return;
  const q = (document.getElementById("inbox-search-input")?.value || "").trim();
  document.getElementById("inbox-search-input-wrap")?.classList.toggle("has-value", !!q);
  const dateOn = !!(document.getElementById("inbox-date-from")?.value || document.getElementById("inbox-date-to")?.value);

  // 칩 건수는 검색어·날짜까지 적용한 기준. 모든 필터가 시간순(최신 먼저) + 날짜 머리말.
  const pool = inboxSearchPool();
  renderInboxFilterSelector(pool);
  renderInboxDatePresets();
  setFilterBadge("inbox", (dateOn ? 1 : 0) + (inboxDepositFilter ? 1 : 0));
  activityFeedMergedCache = buildDepositEvents(inboxDepositFilter, pool);

  feed.innerHTML = "";
  if (q || dateOn || inboxDepositFilter) {
    const total = activityFeedMergedCache.reduce((sum, ev) => sum + ev.amount, 0);
    feed.insertAdjacentHTML("beforeend",
      `<button type="button" class="member-search-clear-filter" onclick="clearInboxFilters()">필터 해제 (${activityFeedMergedCache.length.toLocaleString()}건 · ${total.toLocaleString()}원)</button>`);
  }
  if (activityFeedMergedCache.length === 0) {
    feed.insertAdjacentHTML("beforeend", `<p style="text-align:center; color: var(--text-muted); padding: 1rem 0;">${q || dateOn || inboxDepositFilter ? "조건에 맞는 입금이 없습니다." : "처리 내역이 없습니다."}</p>`);
    return;
  }

  const page = activityFeedMergedCache.slice(0, activityFeedLimit);
  let lastDateKey = null;
  page.forEach(ev => {
    const dateKey = inboxDateKeyKST(ev.time);
    if (dateKey !== lastDateKey) {
      const header = document.createElement("div");
      header.className = "activity-date-header";
      header.textContent = inboxDateLabelKST(ev.time);
      feed.appendChild(header);
      lastDateKey = dateKey;
    }
    feed.appendChild(renderActivityCard(ev));
  });
}

// 목록(#inbox-activity-feed) 안에서 바닥 80px 이내로 내려오면 다음 페이지를 이어 그린다 - 사용자 관리처럼
// 검색창·칩은 고정이고 목록만 스크롤된다(2026-12-10).
function setupActivityFeedInfiniteScroll() {
  const feed = document.getElementById("inbox-activity-feed");
  if (!feed || feed._infiniteWired) return;
  feed._infiniteWired = true;
  feed.addEventListener("scroll", () => {
    if (activityFeedLimit >= activityFeedMergedCache.length) return;
    if (feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 80) {
      const top = feed.scrollTop;
      activityFeedLimit += ACTIVITY_PAGE_SIZE;
      renderInboxActivityFeed();
      feed.scrollTop = top;
    }
  });
}

// ============ 회원 상세 페이지 ============

function openMemberDetail(userId) {
  const activeTab = document.querySelector(".admin-tab-btn.active");
  if (activeTab) detailReturnView = activeTab.dataset.view;

  currentDetailUserId = userId;
  currentBackHandler = closeMemberDetail;
  switchAdminView("member-detail");
  renderMemberDetail();
}

function closeMemberDetail() {
  currentDetailUserId = null;
  switchAdminView(detailReturnView);
}

function renderMemberDetail() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user) return;

  const isActive = user.status === "ACTIVE";
  document.getElementById("detail-member-name").innerText = user.name;
  document.getElementById("admin-header-title").innerText = user.name; // 상단 고정 바 제목(#redesign)
  // 기본값(일반/활성)은 배지로 안 띄운다(#admin-b, 회원 앱에서 "일반" 배지를 뺀 것과 같은
  // 원칙) - 시니어/정지처럼 평소와 다를 때만 보여야 눈에 들어온다.
  const badge = document.getElementById("detail-member-badge");
  badge.style.display = isDiscountType(user.user_type) ? "" : "none";
  badge.innerText = userTypeLabel(user.user_type);
  const statusEl = document.getElementById("detail-member-status");
  // 비활성(INACTIVE)은 이름 옆 스위치가 이미 보여주므로 칩은 정지일 때만 띄운다(#inactive).
  statusEl.style.display = user.status === "SUSPENDED" ? "" : "none";
  renderDetailActiveSwitch(user);
  loadDetailMemberPhoto(user);
  document.getElementById("detail-member-head-phone").innerText = user.phone ? formatPhoneDisplay(user.phone) : "연락처 없음";
  // 가족 구성원이면 대표자 잔액(함께 쓰는 잔액)을 보여준다 - 충전/차감도 그 잔액에 반영된다(backend family.lock_wallet).
  document.getElementById("detail-member-balance").innerText = `${(user.family_head_id ? user.wallet_balance : user.credit_balance).toLocaleString()}원`;
  document.getElementById("detail-member-balance-label").innerText =
    user.family_head_id ? `가족 잔액 (대표 ${user.family_head_name || ""})` : "현재 잔액";
  document.getElementById("detail-member-phone").innerText = user.phone ? formatPhoneDisplay(user.phone) : "-";
  document.getElementById("detail-member-birth-date").innerText = user.birth_date || "-";
  document.getElementById("detail-member-church").innerText =
    [user.church_position, user.church_group].filter(Boolean).join(" · ") || "-";
  // 앱 비밀번호를 직접 정했는지(#activation) - 안 정했으면 첫 로그인 때 문자 인증을 거친다.
  document.getElementById("detail-member-app-status").innerText = user.password_set ? "사용 중" : "아직 가입 전 (첫 로그인 때 문자 인증)";
  renderDetailAdminSwitch(user);

  renderDetailCardSlots();
  renderDetailFamily();
  renderDetailHistory();
}

// ============ 가족(2026-12-06, backend services/family.py) ============
// 대표자 잔액을 가족이 함께 쓴다. 관리자는 인증 없이 직권으로 묶기/빼기/대표자 바꾸기, 회원이 보낸 요청 승인/거절.
const FAMILY_TYPE_TAG = { SENIOR: "시니어", CHILD: "어린이" };
// 2026-12-07 이전 요청에 저장된 옛 문구도 새 문구로 보여준다.
function familyMemoText(memo) {
  return (memo || "").replace("휴대폰 번호가 없는 회원", "휴대폰 번호 없음");
}
let _detailFamily = null;
let _familyRequests = [];
let _familyAddMode = "link";      // link(이 회원 가족에 추가) | approve(요청 승인할 회원 고르기)
let _familyApproveInviteId = null;

async function renderDetailFamily() {
  const box = document.getElementById("detail-family-body");
  if (!box || !currentDetailUserId) return;
  const userId = currentDetailUserId;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${userId}/family`);
    if (!res.ok || userId !== currentDetailUserId) return;
    _detailFamily = await res.json();
  } catch (err) { console.error("가족 조회 오류:", err); return; }
  const f = _detailFamily;
  if (f.role === "none" && !(f.pending_invites || []).length) {
    box.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem; margin: 0.3rem 0 0;">가족이 없어요. "가족 추가"로 이 회원을 대표자로 가족을 묶을 수 있어요.</p>`;
    return;
  }
  const tag = p => FAMILY_TYPE_TAG[p.user_type] ? `<span class="family-type-tag">${FAMILY_TYPE_TAG[p.user_type]}</span>` : "";
  let html = "";
  if (f.head && f.role !== "none") {
    html += `<div class="admin-family-row"><span class="admin-family-name" onclick="openMemberDetail(${f.head.id})"><b>${escapeHtml(f.head.name)}</b>${tag(f.head)}<span class="admin-family-role">대표 · 잔액 ${Number(f.wallet_balance).toLocaleString()}원</span></span></div>`;
    f.members.forEach(m => {
      html += `<div class="admin-family-row"><span class="admin-family-name" onclick="openMemberDetail(${m.id})">${escapeHtml(m.name)}${tag(m)}${m.status !== "ACTIVE" ? '<span class="admin-family-role">비활성</span>' : ''}</span>
        <button type="button" class="family-row-action" onclick="adminFamilyMakeHead(${m.id})">대표로</button>
        <button type="button" class="family-row-remove" onclick="adminFamilyUnlink(${m.id})">삭제</button></div>`;
    });
  }
  (f.pending_invites || []).forEach(inv => {
    const st = inv.status === "PENDING_CODE" ? "인증번호 대기" : "관리자 확인 요청";
    html += `<div class="admin-family-row"><span class="admin-family-name">${escapeHtml(inv.name)} <span class="family-pending-tag">${st}</span>
      <span class="admin-family-role">${escapeHtml(inv.birth_date || "")}${inv.memo ? " · " + escapeHtml(familyMemoText(inv.memo)) : ""}</span></span>
      <button type="button" class="family-row-action" onclick="openFamilyApprove(${inv.id})">승인</button>
      <button type="button" class="family-row-action family-row-muted" onclick="adminFamilyReject(${inv.id})">거절</button></div>`;
  });
  box.innerHTML = html;
}

async function adminFamilyPost(url, method = "POST", body = null) {
  const res = await adminFetch(url, {
    method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { await showAlertModal(typeof data.detail === "string" ? data.detail : "처리하지 못했어요."); return null; }
  await loadAdminUsers();
  if (currentDetailUserId) renderMemberDetail();
  loadFamilyRequests();
  return data;
}

async function adminFamilyUnlink(memberId) {
  const m = users.find(u => u.id === memberId);
  if (!(await showConfirmModal(`${m ? m.name : "이 회원"}님을 가족에서 삭제할까요?`))) return;
  await adminFamilyPost(`${API_BASE}/admin/family/members/${memberId}`, "DELETE");
}

async function adminFamilyMakeHead(memberId) {
  const m = users.find(u => u.id === memberId);
  if (!(await showConfirmModal(`${m ? m.name : "이 회원"}님을 가족 대표자로 바꿀까요?\n가족 잔액도 새 대표자에게 옮겨요.`))) return;
  await adminFamilyPost(`${API_BASE}/admin/family/members/${memberId}/make-head`);
}

async function adminFamilyReject(inviteId) {
  if (!(await showConfirmModal("이 가족 등록 요청을 거절할까요?"))) return;
  await adminFamilyPost(`${API_BASE}/admin/family/requests/${inviteId}/reject`, "POST", {});
}

function openFamilyAddModal(mode, inviteId = null) {
  _familyAddMode = mode;
  _familyApproveInviteId = inviteId;
  const title = document.getElementById("family-add-title");
  const help = document.getElementById("family-add-help");
  const search = document.getElementById("family-add-search");
  if (mode === "approve") {
    const inv = _familyRequests.find(r => r.id === inviteId) || ((_detailFamily && _detailFamily.pending_invites) || []).find(r => r.id === inviteId);
    title.innerText = "요청 승인 - 회원 고르기";
    help.innerText = inv ? `${inv.head_name}님이 요청한 가족: ${inv.name} (${inv.birth_date || "생년월일 없음"})\n가족으로 등록할 회원을 골라 주세요.` : "";
    search.value = inv ? inv.name.replace(/[A-Z]$/, "") : ""; // 동명이인 꼬리(A/B)를 떼고 검색해야 후보가 다 나온다
  } else {
    const me = users.find(u => u.id === currentDetailUserId);
    const headName = me ? (me.family_head_id ? me.family_head_name : me.name) : "";
    title.innerText = "가족 추가";
    help.innerText = `${headName}님 가족으로 등록할 회원을 골라 주세요. 인증 없이 바로 등록돼요.\n그 회원 잔액은 대표자 잔액으로 합쳐져요.`;
    search.value = "";
  }
  renderFamilyAddResults();
  showModal("family-add-modal");
  setTimeout(() => search.focus(), 50);
}

function renderFamilyAddResults() {
  const box = document.getElementById("family-add-results");
  const q = document.getElementById("family-add-search").value.trim();
  if (!q) { box.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">이름을 입력하면 회원이 나와요.</p>`; return; }
  const list = users.filter(u => u.role !== "ADMIN" && u.id !== currentDetailUserId && (u.name || "").includes(q)).slice(0, 30);
  if (!list.length) { box.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">찾는 회원이 없어요.</p>`; return; }
  box.innerHTML = list.map(u => `
    <div class="admin-family-row" style="cursor: pointer;" onclick="pickFamilyMember(${u.id})">
      <span class="admin-family-name">${escapeHtml(u.name)}${FAMILY_TYPE_TAG[u.user_type] ? `<span class="family-type-tag">${FAMILY_TYPE_TAG[u.user_type]}</span>` : ""}
        <span class="admin-family-role">${escapeHtml(u.birth_date || "생년월일 없음")}${u.family_head_id ? ` · ${escapeHtml(u.family_head_name || "")}님 가족` : ""}</span></span>
      <span class="user-list-chev">›</span>
    </div>`).join("");
}

async function pickFamilyMember(userId) {
  const u = users.find(x => x.id === userId);
  if (_familyAddMode === "approve") {
    if (!(await showConfirmModal(`${u ? u.name : "이 회원"}님을 가족으로 등록할까요?`))) return;
    const ok = await adminFamilyPost(`${API_BASE}/admin/family/requests/${_familyApproveInviteId}/approve`, "POST", { target_user_id: userId });
    if (ok) { hideModal("family-add-modal"); renderFamilyRequestsList(); }
    return;
  }
  const me = users.find(x => x.id === currentDetailUserId);
  if (!me) return;
  const headId = me.family_head_id || me.id;
  if (!(await showConfirmModal(`${u ? u.name : "이 회원"}님을 ${me.family_head_id ? me.family_head_name : me.name}님 가족으로 등록할까요?`))) return;
  const ok = await adminFamilyPost(`${API_BASE}/admin/family/link`, "POST", { head_id: headId, member_id: userId });
  if (ok) hideModal("family-add-modal");
}

// 요청 승인 - 대상이 하나로 정해져 있으면 바로 확인, 아니면(명단에서 못 찾음/동명이인) 회원을 고르게 한다.
async function openFamilyApprove(inviteId) {
  const inv = _familyRequests.find(r => r.id === inviteId) || ((_detailFamily && _detailFamily.pending_invites) || []).find(r => r.id === inviteId);
  if (inv && inv.target_user_id) {
    if (!(await showConfirmModal(`${inv.head_name}님 가족으로 ${inv.target_name}님을 등록할까요?`))) return;
    const ok = await adminFamilyPost(`${API_BASE}/admin/family/requests/${inviteId}/approve`, "POST", {});
    if (ok) renderFamilyRequestsList();
    return;
  }
  openFamilyAddModal("approve", inviteId);
}

async function loadFamilyRequests() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/family/requests`);
    if (!res.ok) return;
    _familyRequests = await res.json();
  } catch (err) { console.error("가족 요청 조회 오류:", err); return; }
  const card = document.getElementById("admin-family-requests-card");
  if (card) card.style.display = _familyRequests.length ? "" : "none";
  const cnt = document.getElementById("admin-family-requests-count");
  if (cnt) cnt.innerText = _familyRequests.length;
  if (document.getElementById("family-requests-modal")?.classList.contains("active")) renderFamilyRequestsList();
}

function openFamilyRequestsModal() {
  renderFamilyRequestsList();
  showModal("family-requests-modal");
}

function renderFamilyRequestsList() {
  const box = document.getElementById("family-requests-list");
  if (!box) return;
  if (!_familyRequests.length) { box.innerHTML = `<p style="color: var(--text-muted);">처리할 요청이 없어요.</p>`; return; }
  box.innerHTML = _familyRequests.map(r => `
    <div class="admin-family-row" style="align-items: flex-start;">
      <span class="admin-family-name">
        <b>${escapeHtml(r.name)}</b> <span class="admin-family-role">${escapeHtml(r.birth_date || "")}</span>
        <div class="admin-family-role" style="margin: 0.15rem 0 0;">요청: ${escapeHtml(r.head_name || "")} · ${escapeHtml(familyMemoText(r.memo))}</div>
      </span>
      <button type="button" class="family-row-action" onclick="openFamilyApprove(${r.id})">승인</button>
      <button type="button" class="family-row-action family-row-muted" onclick="adminFamilyReject(${r.id})">거절</button>
    </div>`).join("");
}

// #27: 정지/삭제가 정보수정 모달 안으로 옮겨가면서, 계정 정지 버튼 상태(라벨/색/비활성화)는
// 모달을 열 때(openEditUserModal)와 정지 토글 성공 직후(모달을 닫지 않고 바로 반영) 둘 다에서
// 갱신해야 해 별도 함수로 뺐다.
function renderEditModalStatusButton(user) {
  const statusBtn = document.getElementById("edit-user-status-btn");
  if (!statusBtn) return;
  // 정지(SUSPENDED) 전용 버튼 - 활성/비활성 전환은 회원 상세 이름 옆 스위치가 맡는다(#inactive).
  const isActive = user.status !== "SUSPENDED";
  const isAdminUser = user.role === "ADMIN";
  statusBtn.innerText = isActive ? "계정 정지" : "정지 해제";
  statusBtn.style.background = isActive ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)";
  statusBtn.style.color = isActive ? "var(--icon-danger)" : "var(--accent-emerald)";
  statusBtn.disabled = isActive && isAdminUser;
  statusBtn.style.opacity = statusBtn.disabled ? "0.4" : "1";
  statusBtn.title = statusBtn.disabled ? "관리자 계정은 정지할 수 없습니다." : "";
}

// 잔액이 남아있거나 결제/입금/충전 이력이 있는 회원은 삭제할 수 없다
// (자금 손실 방지 및 FK 정합성, admin_delete_user 참고) - 그런 경우 "정지"를 대신 안내받는다.
async function deleteDetailUser() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user) return;
  if (!(await showConfirmModal(`${user.name}님을 정말 삭제하시겠습니까? 되돌릴 수 없습니다.\n(잔액이 남아있거나 결제/입금/충전 이력이 있는 회원은 삭제할 수 없습니다 - 그런 경우 "정지"를 이용하세요.)`))) return;

  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${currentDetailUserId}`, { method: "DELETE" });
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      closeEditUserModal();
      closeMemberDetail();
      await loadAdminUsers();
      await loadStatsSummary();
      showToast(`✅ ${data.message || "회원을 삭제했습니다."}`);
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`삭제 실패: ${data.detail || "오류 발생"}`);
    }
  } catch (err) {
    console.error("deleteDetailUser error:", err);
    await showAlertModal("서버 연결에 실패했습니다.");
  }
}

function renderDetailCardSlots() {
  renderCardSlot("NFC", "detail-card-nfc-slot", `${icon("card")} NFC 카드`);
  renderQrCardSlot("detail-card-qr-slot", `${icon("camera")} 결제 QR`);
}

function renderCardSlot(cardType, containerId, label) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const card = cards.find(c => c.user_id === currentDetailUserId && c.card_type === cardType);

  if (card) {
    container.innerHTML = `
      <div class="card-slot">
        <div>
          <div class="card-slot-type">${label}</div>
          <div class="card-slot-uid">${card.card_uid}</div>
        </div>
        <div style="display:flex; gap:0.4rem;">
          <button class="btn-action" style="width:auto; padding:0.4rem 0.7rem; font-size:0.82rem; background: var(--accent-danger-glow); color: var(--icon-danger);" onclick="deleteDetailCard(${card.id})">삭제</button>
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="card-slot">
        <div class="card-slot-type" style="color: var(--text-muted);">${label} - 미등록</div>
        <button class="btn-action btn-primary" style="width:auto; padding:0.4rem 0.9rem; font-size:0.82rem;" onclick="openScannerModal('REGISTER', {userId: currentDetailUserId, cardType: '${cardType}'})">등록하기</button>
      </div>
    `;
  }
}

// 결제 QR은 매번 바뀐다(2026-12-07, backend services/dynamic_qr.py) - 회원 앱이 기기마다 받은 키로 30초마다
// 새 코드를 만든다. 여기선 쓰는 기기 수/마지막 사용만 보여주고, 휴대폰 분실 등엔 "QR 초기화"(모든 기기 키 폐기).
async function renderQrCardSlot(containerId, label) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const userId = currentDetailUserId;
  let info = null;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${userId}/qr-keys`);
    if (res.ok) info = await res.json();
  } catch (err) { /* 표시만 생략 */ }
  if (userId !== currentDetailUserId) return;
  const sub = !info ? "" : info.device_count
    ? `기기 ${info.device_count}대${info.last_used_at ? ` · 마지막 사용 ${formatDateTimeKST(info.last_used_at)}` : ""}`
    : `<span style="color: var(--text-muted);">아직 회원 앱에서 열지 않음</span>`;
  container.innerHTML = `
    <div class="card-slot">
      <div>
        <div class="card-slot-type">${label}</div>
        <div class="card-slot-uid" style="font-family: inherit;">${sub}</div>
      </div>
      ${info && info.device_count ? `<button class="btn-action btn-primary" style="width:auto; padding:0.4rem 0.9rem; font-size:0.82rem;" onclick="resetUserQr(${userId})">QR 초기화</button>` : ""}
    </div>
  `;
}

async function resetUserQr(userId) {
  if (!(await showConfirmModal("이 회원의 결제 QR을 초기화할까요?\n지금 쓰는 모든 기기의 QR이 바로 막히고, 회원 앱을 다시 열면 새 QR이 만들어져요."))) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${userId}/qr-reset`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { await showAlertModal(`초기화 실패: ${data.detail || "오류 발생"}`); return; }
    renderDetailCardSlots();
    await showAlertModal(data.message || "초기화했어요.");
  } catch (err) {
    console.error("resetUserQr error:", err);
    await showAlertModal("서버 통신 중 에러가 발생했습니다.");
  }
}

async function deleteDetailCard(cardId) {
  if (!(await showConfirmModal("이 카드를 삭제하시겠습니까? 삭제된 식별자는 즉시 결제에 사용할 수 없게 됩니다."))) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/cards/${cardId}`, { method: "DELETE" });
    if (res.ok) {
      await loadAdminCards();
      renderDetailCardSlots();
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`삭제 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("deleteDetailCard error:", err);
  }
}

// 회원 상세 이름 옆 활성/비활성 스위치(#inactive). 비활성 회원은 로그인/결제/입금 처리/문자가
// 전부 막힌다(서버 models.User.status). 관리자 계정과 정지 회원은 스위치를 숨긴다.
function renderDetailActiveSwitch(user) {
  const wrap = document.getElementById("detail-member-active-wrap");
  if (!wrap) return;
  const show = user.role !== "ADMIN" && user.status !== "SUSPENDED";
  wrap.style.display = show ? "" : "none";
  if (!show) return;
  const on = user.status === "ACTIVE";
  const btn = document.getElementById("detail-member-active-toggle");
  btn.classList.toggle("is-on", on);
  btn.setAttribute("aria-checked", on ? "true" : "false");
  document.getElementById("detail-member-active-label").innerText = on ? "활성" : "비활성";
}

// 관리자 권한 스위치(#admin-account) - 권한이 있는 회원은 계정 방식일 때 관리자 앱(휴대폰+회원 비밀번호)과
// 키오스크 설정(본인 QR/NFC)으로 들어올 수 있다. PIN용 관리자 계정(role=ADMIN)엔 행을 숨긴다.
function renderDetailAdminSwitch(user) {
  const row = document.getElementById("detail-member-admin-row");
  if (!row) return;
  row.style.display = user.role === "ADMIN" ? "none" : "";
  const on = !!user.is_admin;
  const btn = document.getElementById("detail-member-admin-toggle");
  btn.classList.toggle("is-on", on);
  btn.setAttribute("aria-checked", on ? "true" : "false");
  document.getElementById("detail-member-admin-label").innerText = on ? "있음" : "없음";
}

// 회원 상세 "비밀번호 초기화"(2026-12-13) - 비밀번호만 지워 가입 전 상태로(다음 로그인 때 문자 인증 → 새 비밀번호).
async function resetDetailUserPassword() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user) return;
  const msg = `${user.name}님 비밀번호를 초기화할까요?\n다음 로그인 때 문자 인증을 받고 새 비밀번호를 정하게 돼요.\n잔액·상태·권한은 그대로예요.`;
  if (!(await showConfirmModal(msg))) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${user.id}/password-reset`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast(data.message || "비밀번호를 초기화했어요.");
      await loadAdminUsers();
      renderMemberDetail();
    } else if (res.status !== 401) {
      await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("resetDetailUserPassword error:", err);
    await showAlertModal("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
}

async function toggleDetailUserAdmin() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user) return;
  const grant = !user.is_admin;
  const msg = grant
    ? `${user.name}님에게 관리자 권한을 줄까요?\n관리자 앱과 키오스크 설정에 들어갈 수 있게 됩니다.`
    : `${user.name}님의 관리자 권한을 회수할까요?\n이 회원으로 로그인한 관리자 화면은 바로 로그아웃됩니다.`;
  if (!(await showConfirmModal(msg))) return;
  const btn = document.getElementById("detail-member-admin-toggle");
  btn.disabled = true;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${user.id}/admin-privilege`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_admin: grant })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showToast(data.message || "변경했습니다.");
      await loadAdminUsers();
      renderMemberDetail();
      loadAdminAuthSettings();
    } else if (res.status !== 401) {
      await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("toggleDetailUserAdmin error:", err);
  } finally {
    btn.disabled = false;
  }
}

// ============ 설정 > 관리자 인증 (#admin-account) ============

async function loadAdminAuthSettings() {
  if (!isAdminAuthenticated) return;
  try {
    const [res, meRes] = await Promise.all([
      adminFetch(`${API_BASE}/admin/auth-settings`),
      adminFetch(`${API_BASE}/admin/me`),
    ]);
    if (res.ok) renderAdminAuthSettings(await res.json());
    if (meRes.ok) {
      const me = await meRes.json();
      const el = document.getElementById("a-auth-me");
      if (el) el.innerText = me.is_member ? `${me.name}님으로 로그인 중` : "관리자 PIN으로 로그인 중";
    }
  } catch (err) {
    console.error("loadAdminAuthSettings error:", err);
  }
}

function renderAdminAuthSettings(data) {
  // 관리자 앱 로그인은 계정 방식뿐(2026-12-08) - 관리자 목록만 보여 준다. 키오스크 설정 진입 방식은 키오스크 상세.
  const admins = data.admins || [];
  const ready = admins.filter(a => a.status === "ACTIVE" && a.password_set && a.phone);
  const lines = [admins.length ? `관리자: ${admins.map(a => a.name).join(", ")}` : "관리자 권한 회원이 없어요. 회원 상세에서 켜 주세요."];
  if (admins.length && ready.length < admins.length) {
    lines.push("회원 앱 비밀번호를 정한 관리자만 관리자 앱에 로그인할 수 있어요.");
  }
  const noteEl = document.getElementById("a-auth-note");
  if (noteEl) noteEl.innerText = lines.join("\n");
}

async function toggleDetailUserActive() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user || user.status === "SUSPENDED") return;
  const newStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  const msg = newStatus === "ACTIVE"
    ? `${user.name}님을 활성화할까요? 결제, 입금 처리, 문자 발송이 가능해집니다.`
    : `${user.name}님을 비활성으로 바꿀까요? 로그인, 결제, 입금 처리, 문자 발송이 모두 막힙니다.`;
  if (!(await showConfirmModal(msg))) return;
  const btn = document.getElementById("detail-member-active-toggle");
  btn.disabled = true;
  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${user.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      await loadAdminUsers();
      renderMemberDetail();
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("toggleDetailUserActive error:", err);
  } finally {
    btn.disabled = false;
  }
}

// 프로필 사진(#inactive) - 관리자 토큰이 필요한 API라 <img src>로 직접 못 걸고 fetch → blob URL.
// 같은 사진(photo_updated_at)이면 다시 받지 않는다.
const detailPhotoCache = new Map(); // `${id}:${photo_updated_at}` -> blob URL
async function loadDetailMemberPhoto(user) {
  const img = document.getElementById("detail-member-photo");
  if (!img) return;
  if (!user.photo_updated_at) {
    img.style.display = "none";
    img.removeAttribute("src");
    return;
  }
  const key = `${user.id}:${user.photo_updated_at}`;
  let url = detailPhotoCache.get(key);
  if (!url) {
    img.style.display = "none"; // 받는 동안 이전 회원 사진이 남아 보이지 않게
    try {
      const res = await adminFetch(`${API_BASE}/admin/users/${user.id}/photo`);
      if (!res.ok) throw new Error(String(res.status));
      url = URL.createObjectURL(await res.blob());
      detailPhotoCache.set(key, url);
    } catch (err) {
      console.error("loadDetailMemberPhoto error:", err);
      return;
    }
  }
  if (currentDetailUserId !== user.id) return; // 받는 사이 다른 회원으로 넘어감
  img.src = url;
  img.style.display = "";
}

// 생년월일을 입력하면 회원 구분을 서버(services/member_age.py)와 같은 기준으로 맞춰 보여준다 -
// 만 70세 이상 시니어, 태어난 해 기준 한국 나이 8~13세(초등학생) 어린이(2026-12-03), 그 밖은 일반.
// 생년월일이 있으면 서버가 저장할 때 어차피 이 기준으로 정하므로, 화면도 미리 맞춘다.
// 나이 입력칸(출생연도 저장)은 교인 명단에 생년월일이 생겨서 뺐다(2026-10-25).
const SENIOR_AGE = 70;
const CHILD_KOREAN_AGE = [8, 13];
// 시니어와 어린이는 같은 할인가(price_senior, "시니어/어린이 가격")를 쓴다.
function isDiscountType(t) { return t === "SENIOR" || t === "CHILD"; }
function userTypeLabel(t) { return t === "SENIOR" ? "시니어" : t === "CHILD" ? "어린이" : "일반"; }
function suggestSeniorType(typeId, birthId) {
  const birth = document.getElementById(birthId).value;
  if (!birth) return;
  const b = new Date(birth), t = new Date();
  const beforeBirthday = t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate());
  const age = t.getFullYear() - b.getFullYear() - (beforeBirthday ? 1 : 0);
  if (Number.isNaN(age)) return;
  const koreanAge = t.getFullYear() - b.getFullYear() + 1;
  document.getElementById(typeId).value = age >= SENIOR_AGE ? "SENIOR"
    : (koreanAge >= CHILD_KOREAN_AGE[0] && koreanAge <= CHILD_KOREAN_AGE[1]) ? "CHILD" : "GENERAL";
}

async function toggleDetailUserStatus() {
  const user = users.find(u => u.id === currentDetailUserId);
  if (!user) return;
  const newStatus = user.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
  const label = newStatus === "SUSPENDED" ? "정지" : "정지 해제(활성)";
  if (!(await showConfirmModal(`${user.name}님을 ${label}하시겠습니까? 정지된 회원은 즉시 결제가 차단됩니다.`))) return;

  try {
    const res = await adminFetch(`${API_BASE}/admin/users/${user.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      await loadAdminUsers();
      renderMemberDetail();
      const updatedUser = users.find(u => u.id === user.id);
      if (updatedUser) renderEditModalStatusButton(updatedUser);
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("toggleDetailUserStatus error:", err);
  }
}

function openDetailRechargeModal() {
  document.getElementById("detail-recharge-amount").value = 5000;
  document.getElementById("detail-recharge-memo").value = "";
  showModal("detail-recharge-modal");
}
function closeDetailRechargeModal() {
  hideModal("detail-recharge-modal");
}

async function submitDetailRecharge(btn) {
  const amount = parseInt(document.getElementById("detail-recharge-amount").value);
  const memo = document.getElementById("detail-recharge-memo").value;

  if (!amount || amount <= 0) {
    await showAlertModal("충전 금액을 올바르게 입력하세요.");
    return;
  }

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/recharge-credit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentDetailUserId,
          amount: amount,
          memo: memo || "현금 수령 후 충전 처리"
        })
      });

      if (res.ok) {
        const data = await res.json();
        closeDetailRechargeModal();
        await showAlertModal(data.message);
        await loadAdminUsers();
        await loadStatsSummary();
        renderMemberDetail();
      } else {
        const data = await res.json().catch(() => ({}));
        await showAlertModal(`충전 실패: ${data.detail ? JSON.stringify(data.detail) : '오류 발생'}`);
      }
    } catch (err) {
      console.error("Detail recharge error:", err);
    }
  });
}

function openDetailDeductModal() {
  document.getElementById("detail-deduct-amount").value = 5000;
  document.getElementById("detail-deduct-memo").value = "";
  showModal("detail-deduct-modal");
}
function closeDetailDeductModal() {
  hideModal("detail-deduct-modal");
}

async function submitDetailDeduct(btn) {
  const amount = parseInt(document.getElementById("detail-deduct-amount").value);
  const memo = document.getElementById("detail-deduct-memo").value;

  if (!amount || amount <= 0) {
    await showAlertModal("차감 금액을 올바르게 입력하세요.");
    return;
  }

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/deduct-credit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: currentDetailUserId,
          amount: amount,
          memo: memo || "잘못 충전됨"
        })
      });

      if (res.ok) {
        const data = await res.json();
        closeDetailDeductModal();
        await showAlertModal(data.message);
        await loadAdminUsers();
        await loadStatsSummary();
        renderMemberDetail();
      } else {
        const data = await res.json().catch(() => ({}));
        await showAlertModal(`차감 실패: ${data.detail ? JSON.stringify(data.detail) : '오류 발생'}`);
      }
    } catch (err) {
      console.error("Detail deduct error:", err);
    }
  });
}

// 이력 카드 레이아웃(#19): 좌상단 종류 배지(충전/결제/실패) + 시간, 좌하단 사유(충전 메모 /
// 결제 목록 / 실패 사유), 우상단 금액(+/-), 우하단 잔액. /api/admin/history(계좌이체/결제/
// 관리자충전을 통일된 형태로 병합해서 커서 페이지네이션으로 내려줌 - app/services/history.py)를
// 스크롤 시 이어서 불러온다(#history). 카드 렌더링(historyItemHtml, 날짜 구분선 등)은 user
// 앱(user.js)과 완전히 같은 코드를 src/history-render.js에서 공유해서 쓰므로 두 화면이 서로
// 다른 모양/로직을 보여주는 일이 구조적으로 없다(#33) - 여기서는 회원상세만의 커서/스크롤
// 상태와 날짜 구분선 상태(_detailHistoryDateState)만 관리한다.
let _detailHistoryCursor = null;
let _detailHistoryHasMore = true;
let _detailHistoryLoading = false;
let _detailHistoryDateState = { last: null };

// 회원상세를 새로 열거나(renderMemberDetail) 잔액이 바뀌는 조작 직후 다시 그릴 때마다
// 첫 페이지부터 새로 불러온다.
function renderDetailHistory() {
  const box = document.getElementById("detail-history-list");
  if (!box) return;
  _detailHistoryCursor = null;
  _detailHistoryHasMore = true;
  _detailHistoryDateState = { last: null };
  box.innerHTML = "";
  setupDetailHistoryInfiniteScroll();
  loadMoreDetailHistory();
}

async function loadMoreDetailHistory() {
  const box = document.getElementById("detail-history-list");
  if (!box) return;
  if (!_detailHistoryHasMore || _detailHistoryLoading) return;
  _detailHistoryLoading = true;
  try {
    const url = `${API_BASE}/admin/history?user_id=${currentDetailUserId}&limit=20`
      + (_detailHistoryCursor ? `&before=${encodeURIComponent(_detailHistoryCursor)}` : "");
    const res = await adminFetch(url);
    if (!res.ok) return;
    const data = await res.json();
    if (data.items.length === 0) {
      _detailHistoryHasMore = false;
      if (box.children.length === 0) {
        box.innerHTML = historyEmptyStateHtml("이력이 없습니다.");
      }
      return;
    }
    box.insertAdjacentHTML("beforeend", data.items.map((item) => historyItemHtml(item, _detailHistoryDateState)).join(""));
    _detailHistoryCursor = data.next_cursor;
  } catch (err) {
    console.error("loadMoreDetailHistory error:", err);
  } finally {
    _detailHistoryLoading = false;
  }
}

// 회원상세 뷰는 전용 스크롤 박스가 없이 다른 탭들처럼 window가 스크롤된다(FIXED_HEIGHT_VIEWS는
// search/inbox 전용) - 하단 80px 이내 진입 시 다음 페이지, 단 회원상세 뷰가 활성 상태일 때만.
function setupDetailHistoryInfiniteScroll() {
  if (window._detailHistoryScrollWired) return;
  window._detailHistoryScrollWired = true;
  window.addEventListener("scroll", () => {
    const view = document.getElementById("admin-view-member-detail");
    if (!view || !view.classList.contains("active")) return;
    if (!_detailHistoryHasMore || _detailHistoryLoading) return;
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80) {
      loadMoreDetailHistory();
    }
  });
}

// ============ 계좌 입금 목록 (충전함 - 전체) ============
// stats.pending_deposit_count/error_deposit_count는 이 목록 중 status===PENDING/ERROR
// 건수와 같다 - 충전함 탭 배지 숫자가 이 둘의 합이다.
async function loadBankTransactions() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/bank-transactions`);
    if (!res.ok) return;
    bankTransactions = await res.json();
    renderInboxActivityFeed();
    renderHomeRecentDeposits();
    renderInboxFilterSelector(); // 칩 건수가 bankTransactions 기준이라 목록 새로고침마다 같이 갱신
    if (_depositDetailTxn) {
      _depositDetailTxn = bankTransactions.find(t => t.id === _depositDetailTxn.id) || null;
      if (_depositDetailTxn) renderDepositDetailModal();
    }
  } catch (err) {
    console.error("Failed to load bank transactions:", err);
  }
}

// 계좌이체 입금 등록 공통 로직 - 수동 입력 폼과 SMS 자동감지가 함께 쓴다.
// silent=true면 매번 확인이 필요한 알림 모달 대신 조용한 토스트만 띄운다(SMS 자동감지는
// 무인 상태에서도 계속 들어올 수 있어 확인 모달을 띄우면 오히려 방해가 된다).
async function registerBankTransaction(depositorName, amount, { externalTxnIdPrefix = "MANUAL", silent = false } = {}) {
  try {
    const res = await adminFetch(`${API_BASE}/admin/bank-transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        external_txn_id: `${externalTxnIdPrefix}_${Date.now()}`,
        amount: amount,
        depositor_name: depositorName
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = `등록 실패: ${data.detail || '오류 발생'}`;
      if (silent) { showToast(`❌ ${msg}`); } else { await showAlertModal(msg); }
      return false;
    }

    const matched = data.status === "PENDING";
    loadBankTransactions();
    loadStatsSummary();

    if (silent) {
      showToast(matched
        ? `🏦 문자 자동감지: ${depositorName} ${amount.toLocaleString()}원 - 회원 매칭됨(충전 대기)`
        : `⚠️ 문자 자동감지: ${depositorName} ${amount.toLocaleString()}원 - 매칭 오류(등록 회원 이름과 불일치)`);
    } else {
      const matchedLabel = matched ? "\n\n✅ 등록 회원과 자동으로 매칭되어 회원 앱에 표시됩니다." : "\n\n⚠️ 입금자명이 등록 회원과 일치하지 않아 매칭 오류로 등록했습니다. 충전함에서 회원을 지정해주세요.";
      await showAlertModal(`🎉 입금 확인 등록 완료\n입금자명: ${depositorName}\n금액: ${amount.toLocaleString()}원${matchedLabel}`);
    }
    return true;
  } catch (err) {
    console.error("registerBankTransaction error:", err);
    if (silent) showToast("❌ 문자 자동감지 등록 중 오류가 발생했습니다.");
    return false;
  }
}

// ============ 계좌 입금 상세 모달 (회원 지정 처리 / 기타 처리) ============
let _depositDetailTxn = null;
let _depositDetailSelectedUserId = null;

function openDepositDetailModal(txnId) {
  const txn = bankTransactions.find(t => t.id === txnId);
  if (!txn) return;
  _depositDetailTxn = txn;
  // 매칭 회원이라도 활성이 아니면(충전 불가, #inactive) 선택된 채로 시작하지 않는다 - 안 그러면
  // 후보 목록엔 안 보이는데 버튼만 "충전 처리"가 된다.
  const matched = users.find(u => u.id === txn.matched_user_id);
  _depositDetailSelectedUserId = matched && matched.status === "ACTIVE" ? matched.id : null;
  renderDepositDetailModal();
  showModal("deposit-detail-modal");
}

function closeDepositDetailModal() {
  _depositDetailTxn = null;
  _depositDetailSelectedUserId = null;
  hideModal("deposit-detail-modal");
}

function renderDepositDetailModal() {
  const t = _depositDetailTxn;
  if (!t) return;

  document.getElementById("dd-depositor-name").innerText = t.depositor_name;
  const amountEl = document.getElementById("dd-amount");
  amountEl.innerText = `${t.amount.toLocaleString()}원`;
  // 금액 초록은 "크레딧이 실제로 반영됨"에만 - 대기·오류·기타는 중립(잉크색)으로.
  amountEl.style.color = (t.status === "CREDITED" || t.status === "CREDITED_MANUAL")
    ? "var(--accent-emerald)" : "var(--text-main)";
  document.getElementById("dd-transaction-at").innerText = formatDateTimeKST(t.transaction_at);
  document.getElementById("dd-txn-id").innerText = t.external_txn_id;

  const meta = depositStatusMeta(t);
  const statusEl = document.getElementById("dd-status");
  statusEl.innerText = meta.text;
  statusEl.className = `activity-status ${meta.cls}`;
  statusEl.style.marginTop = "0";
  statusEl.style.marginLeft = "auto";

  const infoBox = document.getElementById("dd-resolution-info");
  const infoLines = [];
  if (isDepositReport(t)) {
    infoLines.push(`<strong style="color: var(--accent-danger);">${escapeHtml(t.reported_by_user_name || "회원")}님이 본인 입금이 아니라고 신고했어요.</strong> 실제로 보낸 사람을 찾아 충전 처리해 주세요.`);
  }
  if (t.status === "OTHER" && t.member_report === "NOT_CHARGE") {
    infoLines.push(`${escapeHtml(t.reported_by_user_name || "회원")}님이 직접 보냈지만 충전할 돈이 아니라고 표시했어요.`);
  }
  if (t.matched_user_name) infoLines.push(`매칭 회원: ${escapeHtml(t.matched_user_name)}`);
  if (t.resolved_by_admin_name) infoLines.push(`처리자: ${escapeHtml(t.resolved_by_admin_name)}`);
  if (t.resolved_at) infoLines.push(`처리 시각: ${formatDateTimeKST(t.resolved_at)}`);
  if (t.resolution_memo && !t.member_report) infoLines.push(`메모: ${escapeHtml(t.resolution_memo)}`);
  if (t.status === "INACTIVE") infoLines.push("비활성 회원 앞으로 들어온 입금이라 충전하지 않고 그대로 둡니다(회원을 활성화해도 되살리지 않음).");
  if (infoLines.length > 0) {
    infoBox.style.display = "block";
    infoBox.innerHTML = infoLines.join("<br>");
  } else {
    infoBox.style.display = "none";
  }

  const resolveSection = document.getElementById("dd-resolve-section");
  const resolvable = t.status === "PENDING" || t.status === "ERROR";
  resolveSection.style.display = resolvable ? "block" : "none";
  document.getElementById("dd-action-btn").style.display = resolvable ? "" : "none";
  // 기타 건은 되돌리기(2026-12-10) - 회원/관리자가 잘못 기타로 뺀 경우. 매칭 회원이 있으면 그 회원 충전 대기로.
  document.getElementById("dd-reopen-btn").style.display = t.status === "OTHER" ? "" : "none";
  if (resolvable) {
    // "매칭 오류"의 존재 이유가 입금자명인데 후보 목록이 빈 채로 시작했다 - 입금자명(동명이인
    // 구분용 꼬리 숫자는 떼고)으로 검색을 미리 채워 유사 회원이 바로 뜨게 한다.
    document.getElementById("dd-user-search").value = (t.depositor_name || "").replace(/\s*\d+\s*$/, "").trim();
    _depositMemoTouched = false;
    // 이미 매칭 회원(오류 재처리 등)이 있으면 그대로 두고, 없으면 가장 유력한 후보를
    // 자동 선택해 둔다 - 관리자가 매번 "이 사람 맞나요?"에 답만 하고 바로 처리 버튼을
    // 누를 수 있게(#redesign, s-deposit 리뷰: "정작 입금자명은 뻔히 있는데 후보 목록이
    // 빈 채로 시작한다").
    // 자동 선택은 이름 규칙(이름 그대로 또는 꼬리 A~Z)에 맞는 활성 회원이 딱 한 명일 때만 -
    // 서버 자동 매칭(deposit_matcher.find_depositor_match)과 같은 기준이다.
    // 신고 건은 이름이 맞는 회원(= 신고한 본인)이 바로 아닌 사람이라 자동 선택하지 않는다.
    if (!_depositDetailSelectedUserId && !isDepositReport(t)) {
      const best = bestDepositCandidate();
      if (best) _depositDetailSelectedUserId = best.id;
    }
    renderDepositUserOptions();
  }
}

// 입금자명(꼬리 숫자 뗀 검색어)과 회원 이름의 일치도를 대략적으로 가늠한다 - 정확한
// 문자열 유사도 알고리즘은 과하고, "완전 일치"와 "한쪽이 다른 쪽을 포함"만 구분해도
// 자동 선택/힌트 표시엔 충분하다.
// 로마자 이름(2026-12-10, deposit_matcher.latin_name_matches와 같은 기준) - 띄어쓰기·대소문자 무시, 입금자명 6자 이상이면 뒤 잘림 허용.
const isLatinName = s => /[A-Za-z]{2}/.test(s || "") && !/[가-힣]/.test(s || "");
const latinKey = s => (s || "").toUpperCase().replace(/[^A-Z]/g, "");
function depositNameMatchQuality(name, query) {
  if (!query) return null;
  const n = (name || "").trim();
  const q = query.trim();
  if (!n) return null;
  if (isLatinName(q)) {
    const nk = latinKey(n), qk = latinKey(q);
    if (nk && qk && (nk === qk || (qk.length >= 6 && nk.startsWith(qk)))) return "exact";
    if (nk && qk && (nk.startsWith(qk) || qk.startsWith(nk))) return "similar";
  }
  if (n === q) return "exact";
  // 동명이인 구분 꼬리(홍길동A/B/C...)는 같은 이름으로 본다 - 서버 매칭 규칙과 동일.
  if (n.length === q.length + 1 && n.startsWith(q) && /[A-Z]$/.test(n)) return "exact";
  if (n.startsWith(q) || q.startsWith(n)) return "similar";
  return null;
}

// 입금자명으로 자동 선택할 회원 - 활성 회원만 본다. 정지/비활성 회원은 충전할 수 없어서(서버가 거부,
// #inactive) 자동 선택 대상이 아니다. 여럿이면 누구 입금인지 모르니 고르지 않는다.
function bestDepositCandidate() {
  const query = (document.getElementById("dd-user-search").value || "").trim();
  // 활성 회원끼리만 본다(backend deposit_matcher.pick_owner와 같은 규칙, 2026-12-06) - 이름이 그대로 같은
  // 활성 회원이 한 명이면 그 회원, 아니면 꼬리(A~Z)까지 맞는 활성 회원이 한 명일 때.
  const hits = users.filter(u => u.status === "ACTIVE" && depositNameMatchQuality(u.name, query) === "exact");
  const same = hits.filter(u => (u.name || "").trim() === query || (isLatinName(query) && latinKey(u.name) === latinKey(query)));
  if (same.length === 1) return same[0];
  return hits.length === 1 ? hits[0] : null;
}

function renderDepositUserOptions() {
  const box = document.getElementById("dd-user-options");
  if (!box) return;
  const query = (document.getElementById("dd-user-search").value || "").trim();
  const queryLower = query.toLowerCase();
  const matchQualityRank = { exact: 2, similar: 1 };
  const matches = users
    .filter(u => u.status === "ACTIVE")
    .filter(u => !queryLower || u.name.toLowerCase().includes(queryLower) || (u.phone || "").includes(queryLower)
      || (isLatinName(query) && latinKey(query) && latinKey(u.name).includes(latinKey(query))))
    .map(u => ({ u, quality: depositNameMatchQuality(u.name, query) }))
    .sort((a, b) => (matchQualityRank[b.quality] || 0) - (matchQualityRank[a.quality] || 0))
    // 후보를 소수로 좁혀 이 목록 자체는 스크롤 없이 한 화면에 들어오게 한다 - 모달
    // 전체 스크롤(.modal-body)과 겹치는 이중 스크롤을 피한다(#redesign, s-deposit 리뷰).
    .slice(0, 6);

  if (matches.length === 0) {
    box.innerHTML = `<p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">일치하는 회원이 없습니다.</p>`;
    // 여기서 바로 끝내면 하단 버튼/메모가 직전에 연 모달 상태("충전 처리")로 남는다 - 항상 갱신.
    renderDepositActionButton();
    return;
  }

  box.innerHTML = matches.map(({ u, quality }) => {
    const selected = u.id === _depositDetailSelectedUserId;
    const reporter = isDepositReport(_depositDetailTxn) && u.id === _depositDetailTxn.reported_by_user_id;
    const hint = reporter ? "신고한 회원" : quality === "exact" ? "이름 일치" : quality === "similar" ? "이름 유사" : "";
    return `
      <div onclick="selectDepositUser(${u.id})" style="display:flex; align-items:center; gap: 0.6rem; padding: 0.5rem 0.7rem; border-radius: 8px; cursor:pointer; background: ${selected ? "rgba(16,185,129,0.15)" : "var(--surface-2)"}; border: 1px solid ${selected ? "var(--accent-emerald)" : "transparent"};">
        <span style="flex: 1 1 auto; min-width: 0;">
          <span style="font-weight: 600;">${escapeHtml(u.name || "")}</span>${hint ? `<span style="font-size: 0.72rem; color: var(--text-muted);"> · ${hint}</span>` : ""}
          <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 0.1rem;">${escapeHtml(u.phone || "")} · 잔액 ${u.credit_balance.toLocaleString()}원</div>
        </span>
        <span style="flex: 0 0 auto; width: 1rem; text-align: right;">${selected ? `<span data-icon="check" style="color: var(--accent-emerald);"></span>` : ""}</span>
      </div>
    `;
  }).join("");
  hydrateIconPlaceholders(box);
  renderDepositActionButton();
}

// 하단 처리 버튼 하나를 선택 상태에 맞춘다(#deposit-modal) - 회원 선택됨 = 충전 처리, 없음 = 기타 처리.
// 메모를 관리자가 안 건드렸으면 기본값도 같이 바꾼다.
const DEPOSIT_MEMO_DEFAULT_RESOLVE = "확인 후 처리";
const DEPOSIT_MEMO_DEFAULT_OTHER = "잘못된 입금";
let _depositMemoTouched = false;
function renderDepositActionButton() {
  const btn = document.getElementById("dd-action-btn");
  if (!btn) return;
  const selected = !!_depositDetailSelectedUserId;
  btn.innerText = selected ? "충전 처리" : "기타 처리";
  btn.classList.toggle("btn-primary", selected);
  btn.style.background = selected ? "" : "rgba(148,163,184,0.18)";
  btn.style.color = selected ? "" : "var(--text-main)";
  document.getElementById("dd-memo-label").innerText = selected ? "메모" : "메모 (기타 처리 사유)";
  if (!_depositMemoTouched) {
    document.getElementById("dd-resolve-memo").value = selected ? DEPOSIT_MEMO_DEFAULT_RESOLVE : DEPOSIT_MEMO_DEFAULT_OTHER;
  }
}

function submitDepositAction(btn) {
  return _depositDetailSelectedUserId ? submitDepositResolve(btn) : submitDepositMarkOther(btn);
}

// 이미 선택된 회원을 다시 누르면 선택 해제(#deposit-modal) - 그러면 처리 버튼이 "기타 처리"가 된다.
function selectDepositUser(userId) {
  _depositDetailSelectedUserId = _depositDetailSelectedUserId === userId ? null : userId;
  renderDepositUserOptions();
}

async function submitDepositResolve(btn) {
  if (!_depositDetailTxn) return;
  if (!_depositDetailSelectedUserId) {
    await showAlertModal("충전 처리할 회원을 선택해주세요.");
    return;
  }
  const memo = document.getElementById("dd-resolve-memo").value.trim();

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/bank-transactions/${_depositDetailTxn.id}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: _depositDetailSelectedUserId, memo: memo || null })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
        return;
      }
      closeDepositDetailModal();
      showToast(`✅ ${data.matched_user_name || ''}님에게 ${data.amount.toLocaleString()}원 충전 처리했습니다.`);
      loadAdminUsers();
      loadBankTransactions();
      loadStatsSummary();
    } catch (err) {
      console.error("submitDepositResolve error:", err);
    }
  });
}

async function submitDepositMarkOther(btn) {
  if (!_depositDetailTxn) return;
  const reason = document.getElementById("dd-resolve-memo").value.trim();
  if (!reason) {
    await showAlertModal("기타 처리 사유를 메모에 입력해주세요.");
    return;
  }
  if (!(await showConfirmModal("이 입금 건을 충전 대상이 아닌 것으로 처리하시겠습니까? 크레딧이 반영되지 않습니다."))) return;

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/bank-transactions/${_depositDetailTxn.id}/mark-other`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await showAlertModal(`처리 실패: ${data.detail || '오류 발생'}`);
        return;
      }
      closeDepositDetailModal();
      showToast("🗂️ 기타로 처리했습니다.");
      loadBankTransactions();
      loadStatsSummary();
    } catch (err) {
      console.error("submitDepositMarkOther error:", err);
    }
  });
}

async function submitDepositReopen(btn) {
  const t = _depositDetailTxn;
  if (!t) return;
  const target = t.matched_user_name ? `${t.matched_user_name}님의 충전 대기로` : "처리 대기(오류)로";
  if (!(await showConfirmModal(`기타 처리를 취소하고 ${target} 되돌릴까요?`, "되돌리기"))) return;
  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/bank-transactions/${t.id}/reopen`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await showAlertModal(`되돌리기 실패: ${data.detail || '오류 발생'}`);
        return;
      }
      closeDepositDetailModal();
      showToast(data.status === "PENDING" ? `${data.matched_user_name || "회원"}님의 충전 대기로 되돌렸어요.` : "처리 대기(오류)로 되돌렸어요.");
      loadBankTransactions();
      loadStatsSummary();
    } catch (err) {
      console.error("submitDepositReopen error:", err);
    }
  });
}

// ============ 입금 알림 자동감지 (SMS + 푸시 알림/RCS) ============
// 네이티브가 은행 입금 알림을 두 경로로 원본 그대로 넘긴다:
//   - SmsReceiver → window.onSmsReceived(sender, body)                       (일반 SMS만 잡음)
//   - BankNotificationListener → window.onNotificationReceived(pkg, title, text)
//     (SMS/RCS/은행 앱 자체 푸시 등 화면에 뜨는 모든 알림을 잡음 - SmsReceiver의 사각지대를 메움.
//      "알림 접근" 권한은 사용자가 설정 화면에서 직접 켜야 동작한다.)
// 여기서 저장된 발신번호 필터(SMS 전용)/알림 앱 패키지·제목 필터(PUSH 전용)/정규식(공용)으로
// 파싱해서 registerBankTransaction()을 그대로 호출한다. 파싱 규칙을 은행 알림 포맷에 맞춰
// 바꿀 때마다 앱을 다시 빌드/배포할 필요가 없도록 일부러 이 계층(웹)에 둔다.
//
// 같은 실제 입금이 두 경로로 동시에 들어올 수 있다(진짜 SMS는 알림창에도 함께 뜬다) - 이름/
// 금액/날짜/시각/잔액이 모두 같은 조합이 다시 감지되면 중복으로 보고 두 번째부터는 등록하지
// 않는다 (isDuplicateDetection 참고).
const SMS_DETECT_SENDER_KEY = "sms_detect_sender";
const SMS_DETECT_REGEX_KEY = "sms_detect_regex";
const SMS_DETECT_PUSH_PACKAGE_KEY = "sms_detect_push_package";
const SMS_DETECT_PUSH_TITLE_KEY = "sms_detect_push_title";

// NH농협 알림 문자(발신 1588-2100) 실제 포맷 기준 기본값 - 예)
// "농협 입금10,000원\n08/13 12:12 301-****-7807-01 박용준 잔액2,165,746원"
// 다른 은행이면 관리자가 화면에서 값을 바꾸면 되고, 저장하기 전(로컬스토리지가 비어있는 상태)
// 에도 이 기본값으로 바로 동작하도록 저장값 조회 시 항상 이 값으로 폴백한다.
// 하이픈 없이 쓴다 - 실제 수신 문자의 발신번호는 "15882100"으로 들어오고 필터는 포함(contains)
// 비교라 "1588-2100"이면 진짜 농협 문자가 "발신번호 불일치"로 걸러진다(2026-11-24).
const SMS_DETECT_SENDER_DEFAULT = "15882100";
// name/amount 외에 date/time/balance도 이름의 캡처 그룹으로 함께 뽑는다 - 중복 감지 키
// (buildDetectionKey)가 이 값들을 쓴다. 커스텀 정규식에 이 그룹들이 없어도 에러 없이 그냥
// undefined로 빠지니(중복 감지가 이름+금액만으로 헐거워질 뿐) 필수는 아니다.
// name 그룹은 [가-힣]{2,10}(한글만)로 좁혀두지 않는다 - 입금자가 이체 메모를 덧붙이면(예:
// "남현서(주일"처럼 이름 뒤에 괄호가 공백 없이 바로 붙는 경우도 실제로 옴) 그 메모까지 포함한
// 문자열 전체가 "보낸사람 표시"이므로, 계좌번호와 "잔액" 사이 내용을 통째로(.+?, non-greedy)
// 이름으로 캡처한다 - DepositAutoDetector.java의 REGEX_DEFAULT와 동일하게 맞춤.
const SMS_DETECT_REGEX_DEFAULT = "입금\\s*(?<amount>[\\d,]+)원[\\s\\S]*?(?<date>\\d{2}/\\d{2})\\s+(?<time>\\d{2}:\\d{2})\\s+(?<account>301-\\*+-7807-01)\\s+(?<name>.+?)\\s*잔액(?<balance>[\\d,]+)원";
// PUSH 경로(알림 접근 권한)는 기기에 뜨는 모든 알림을 다 보므로, 필터가 없으면 카카오톡/브라우저
// 등 은행과 무관한 알림까지 전부 로그에 쌓여 정작 입금 알림을 찾기 어려워진다 - 삼성 기본 문자
// 앱으로 오는 NH농협 알림 기준 기본값을 둔다. 두 값 다 비워두면 필터 없이 전체 허용.
const SMS_DETECT_PUSH_PACKAGE_DEFAULT = "com.samsung.android.messaging";
const SMS_DETECT_PUSH_TITLE_DEFAULT = "NH농협";

function loadSmsDetectSettings() {
  const senderEl = document.getElementById("sms-detect-sender");
  const regexEl = document.getElementById("sms-detect-regex");
  const pushPackageEl = document.getElementById("sms-detect-push-package");
  const pushTitleEl = document.getElementById("sms-detect-push-title");
  if (senderEl) senderEl.value = localStorage.getItem(SMS_DETECT_SENDER_KEY) ?? SMS_DETECT_SENDER_DEFAULT;
  if (regexEl) regexEl.value = localStorage.getItem(SMS_DETECT_REGEX_KEY) ?? SMS_DETECT_REGEX_DEFAULT;
  if (pushPackageEl) pushPackageEl.value = localStorage.getItem(SMS_DETECT_PUSH_PACKAGE_KEY) ?? SMS_DETECT_PUSH_PACKAGE_DEFAULT;
  if (pushTitleEl) pushTitleEl.value = localStorage.getItem(SMS_DETECT_PUSH_TITLE_KEY) ?? SMS_DETECT_PUSH_TITLE_DEFAULT;
  renderSmsLog();
  refreshNotificationAccessStatus();
  syncDetectSettingsToNative(); // 처음 설치해서 아직 한 번도 "설정 저장"을 안 눌렀어도(기본값
  // 그대로) 네이티브가 최신 설정을 갖고 있도록, 화면에 값을 채울 때마다 같이 밀어준다.
}

// 네이티브 앱 안(DepositAutoDetector)이 웹뷰 없이도 같은 필터/정규식으로 판단할 수 있도록
// 현재 유효한 설정값(로컬스토리지 저장값 또는 기본값)을 SharedPreferences로도 미러링한다.
// loadSmsDetectSettings()(최초 로드/초기화 후) 및 saveSmsDetectSettings()(저장 시)에서 호출.
function syncDetectSettingsToNative() {
  if (!window.AndroidInterface || typeof window.AndroidInterface.saveDetectSettings !== "function") return;
  const sender = (localStorage.getItem(SMS_DETECT_SENDER_KEY) ?? SMS_DETECT_SENDER_DEFAULT).trim();
  const regexStr = (localStorage.getItem(SMS_DETECT_REGEX_KEY) ?? SMS_DETECT_REGEX_DEFAULT).trim();
  const pushPackage = (localStorage.getItem(SMS_DETECT_PUSH_PACKAGE_KEY) ?? SMS_DETECT_PUSH_PACKAGE_DEFAULT).trim();
  const pushTitle = (localStorage.getItem(SMS_DETECT_PUSH_TITLE_KEY) ?? SMS_DETECT_PUSH_TITLE_DEFAULT).trim();
  window.AndroidInterface.saveDetectSettings(sender, regexStr, pushPackage, pushTitle);
}

// ---------------- 개발자 모드 섹션 접기/펼치기 (기본은 접힌 상태) ----------------
function toggleDevModeSection() {
  const body = document.getElementById("dev-mode-body");
  const arrow = document.getElementById("dev-mode-arrow");
  if (!body) return;
  const wasOpen = body.style.display !== "none";
  body.style.display = wasOpen ? "none" : "block";
  if (arrow) arrow.style.transform = wasOpen ? "rotate(0deg)" : "rotate(180deg)";
}

// ---------------- 문자 발송 대기열 (#sms-outbox) ----------------
// 웹/PWA는 문자를 직접 못 보낸다 - POST /api/admin/sms로 대기열에 넣으면 "이 기기에서 문자 발송"을
// 켠 관리자 APK(SmsOutboxSender.java)가 가져가 그 폰 번호로 보낸다. 발송 기기 목록/온라인 여부는
// APK가 폴링할 때마다 갱신되는 last_seen_at 기준(백엔드 sms_outbox.sender_is_online).
const SMS_SOURCE_LABEL = { activation: "인증번호", deposit_reminder: "충전 안내" };
const SMS_STATUS_META = {
  QUEUED: { text: "대기", cls: "status-pending" },
  SENDING: { text: "보내는 중", cls: "status-pending" },
  SENT: { text: "보냄", cls: "status-done" },
  FAILED: { text: "실패", cls: "status-rejected" },
  CANCELED: { text: "취소됨", cls: "status-other" },
};
let _smsSenders = [];
let _smsComposeUserId = null;

function refreshSmsSettings() {
  refreshSmsSenderDeviceUi();
  loadSmsSenders();
  loadSmsOutbox();
}

function readSmsSenderDeviceStatus() {
  if (!window.AndroidInterface || typeof window.AndroidInterface.getSmsSenderStatus !== "function") return null;
  try { return JSON.parse(window.AndroidInterface.getSmsSenderStatus()); } catch (e) { return null; }
}

// 관리자 APK 안에서만 "이 기기에서 문자 발송" 스위치를 보여준다.
function refreshSmsSenderDeviceUi() {
  const section = document.getElementById("sms-sender-device-section");
  if (!section) return;
  const st = readSmsSenderDeviceStatus();
  if (!st) { section.style.display = "none"; return; }
  section.style.display = "";
  const on = !!(st.enabled && st.permission);
  const btn = document.getElementById("sms-sender-toggle-btn");
  btn.classList.toggle("is-on", on);
  btn.setAttribute("aria-checked", on ? "true" : "false");
  const detail = document.getElementById("sms-sender-device-detail");
  detail.classList.toggle("is-warn", !st.telephony || (st.enabled && !st.permission));
  detail.textContent = !st.telephony
    ? "이 기기는 문자를 보낼 수 없어요(유심/전화 기능 없음)."
    : on
      ? `${st.deviceName || "이 기기"}의 번호로 대기 중인 문자를 보내요. 앱을 꺼도 계속 보냅니다.`
      : st.enabled
        ? "문자 발송 권한이 없어요. 스위치를 다시 켜서 권한을 허용해 주세요."
        : "켜면 다른 관리자 화면이나 서버가 보낸 문자를 이 폰 번호로 대신 보냅니다.";
  // 배터리 최적화 예외가 아니면 화면이 꺼진 뒤 절전에 걸려 발송이 멈춘다(2026-10-25 실제 발생) -
  // 켜져 있는데 예외가 아니면 경고와 함께 시스템 확인 창을 여는 버튼을 붙인다. 이 값을 모르는
  // 옛 APK(batteryUnrestricted 없음)에선 아무것도 안 붙인다.
  if (on && st.batteryUnrestricted === false && typeof window.AndroidInterface.requestIgnoreBatteryOptimizations === "function") {
    detail.classList.add("is-warn");
    detail.innerHTML = `화면이 꺼지면 절전 때문에 문자 발송이 멈출 수 있어요. <button type="button" class="sms-battery-btn" onclick="window.AndroidInterface.requestIgnoreBatteryOptimizations()">배터리 최적화 끄기</button>`;
  }
}

function toggleSmsSenderOnThisDevice() {
  const st = readSmsSenderDeviceStatus();
  if (!st) return;
  const next = !(st.enabled && st.permission);
  window.AndroidInterface.setSmsSenderEnabled(next);
  refreshSmsSenderDeviceUi();
  // 일부러 끈 기기는 발송 기기 목록에서 빼서 "연결 끊김" 알림이 안 가게 한다(sms_sender_watch).
  if (!next && st.deviceId) removeSmsSender(st.deviceId, true);
}

async function removeSmsSender(deviceId, quiet) {
  if (!quiet) {
    const d = _smsSenders.find(x => x.device_id === deviceId);
    if (!(await showConfirmModal(`"${(d && d.device_name) || "관리자 앱"}"을(를) 발송 기기 목록에서 뺄까요?\n그 기기에서 다시 켜면 다시 생겨요.`))) return;
  }
  try {
    await adminFetch(`${API_BASE}/admin/sms/senders/${encodeURIComponent(deviceId)}`, { method: "DELETE" });
  } catch (e) {
    console.error("removeSmsSender error:", e);
  }
  loadSmsSenders();
}

// 네이티브 권한 팝업 결과/스위치 변경 후 MainActivity가 부른다.
window.onSmsSenderStatusChanged = function () {
  refreshSmsSenderDeviceUi();
  setTimeout(loadSmsSenders, 1500); // APK가 첫 폴링(하트비트)을 마칠 시간
};

async function loadSmsSenders() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/sms/senders`);
    if (!res.ok) return;
    _smsSenders = await res.json();
  } catch (e) {
    console.error("Failed to load sms senders:", e);
  }
  renderSmsSenderSummary();
}

function renderSmsSenderSummary() {
  const el = document.getElementById("sms-sender-summary");
  if (!el) return;
  const online = _smsSenders.filter(d => d.online);
  const offline = _smsSenders.filter(d => !d.online);
  el.classList.toggle("is-warn", online.length === 0);
  const head = online.length > 0
    ? `발송 기기: ${escapeHtml(online.map(d => d.device_name || "관리자 앱").join(", "))} · 연결됨`
    : "지금 문자를 보낼 기기가 없어요. 관리자 앱 설치 폰에서 \"이 기기에서 문자 발송\"을 켜 주세요. 그 전까지 보낸 문자는 대기열에 쌓였다가 기기가 켜지면 나갑니다(24시간 지나면 만료).";
  // 끊긴 기기(꺼짐/절전/앱 종료) - 끊기면 관리자에게 알림이 간다. 더 안 쓰는 기기는 빼면 알림도 멈춘다.
  const lines = offline.map(d => `<div class="sms-sender-offline">${escapeHtml(d.device_name || "관리자 앱")} · 연결 끊김${d.last_seen_at ? ` (마지막 ${formatDateTimeKST(d.last_seen_at)})` : ""} <button type="button" class="sms-outbox-action" onclick="removeSmsSender('${escapeHtml(d.device_id)}')">목록에서 빼기</button></div>`);
  el.innerHTML = head + lines.join("");
}

async function loadSmsOutbox() {
  const box = document.getElementById("sms-outbox-list");
  if (!box) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/sms?limit=20`);
    if (!res.ok) return;
    renderSmsOutbox(await res.json());
  } catch (e) {
    console.error("Failed to load sms outbox:", e);
  }
}

function renderSmsOutbox(rows) {
  const box = document.getElementById("sms-outbox-list");
  if (!box) return;
  if (rows.length === 0) {
    box.innerHTML = `<p class="admin-recent-empty">보낸 문자가 없어요.</p>`;
    return;
  }
  box.innerHTML = rows.map(r => {
    const meta = SMS_STATUS_META[r.status] || { text: r.status, cls: "status-other" };
    const who = r.user_name ? `${escapeHtml(r.user_name)} · ${formatPhoneDisplay(r.to_phone)}` : formatPhoneDisplay(r.to_phone);
    const action = r.status === "QUEUED"
      ? `<button type="button" class="sms-outbox-action" onclick="cancelSms(${r.id}, this)">취소</button>`
      : r.status === "FAILED" && r.source !== "activation"
        ? `<button type="button" class="sms-outbox-action" onclick="retrySms(${r.id}, this)">다시 보내기</button>`
        : "";
    return `
      <div class="sms-outbox-row">
        <div class="sms-outbox-top">
          <span class="sms-outbox-who">${who}</span>
          <span class="activity-status ${meta.cls}">${meta.text}</span>
          ${SMS_SOURCE_LABEL[r.source] ? `<span class="activity-status status-other">${SMS_SOURCE_LABEL[r.source]}</span>` : ""}
          ${action}
        </div>
        <div class="sms-outbox-body">${escapeHtml(r.body)}</div>
        <div class="sms-outbox-meta">${formatDateTimeKST(r.sent_at || r.created_at)}${r.error ? ` · <span class="sms-outbox-error">${escapeHtml(r.error)}</span>` : ""}</div>
      </div>`;
  }).join("");
}

async function cancelSms(id, btn) {
  if (btn) btn.disabled = true;
  const res = await adminFetch(`${API_BASE}/admin/sms/${id}/cancel`, { method: "POST" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    showToast(data.detail || "취소하지 못했어요.");
  }
  loadSmsOutbox();
}

async function retrySms(id, btn) {
  if (btn) btn.disabled = true;
  const res = await adminFetch(`${API_BASE}/admin/sms/${id}/retry`, { method: "POST" });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    showToast(data.detail || "다시 보내지 못했어요.");
  } else {
    showToast("다시 보낼 문자로 넣었어요.");
  }
  loadSmsOutbox();
}

// userId를 주면(회원 상세) 받는 사람이 그 회원으로 고정되고, 없으면 번호를 직접 입력한다.
function openSmsComposeModal(userId) {
  _smsComposeUserId = userId || null;
  const user = _smsComposeUserId ? users.find(u => u.id === _smsComposeUserId) : null;
  document.getElementById("sms-compose-user-row").style.display = user ? "" : "none";
  document.getElementById("sms-compose-phone-row").style.display = user ? "none" : "";
  if (user) {
    document.getElementById("sms-compose-user").textContent =
      `${user.name} · ${user.phone ? formatPhoneDisplay(user.phone) : "연락처 없음"}`;
  }
  document.getElementById("sms-compose-phone").value = "";
  document.getElementById("sms-compose-body").value = "";
  updateSmsComposeCounter();

  const warn = document.getElementById("sms-compose-warning");
  const showSenderWarn = () => {
    const none = !_smsSenders.some(d => d.online);
    warn.style.display = none ? "" : "none";
    warn.textContent = "지금 켜진 발송 기기가 없어요. 대기열에 넣어두면 기기가 켜질 때 나갑니다.";
  };
  showSenderWarn();
  loadSmsSenders().then(showSenderWarn);
  showModal("sms-compose-modal");
}

// 안드로이드는 한글이 섞이면 문자 한 건에 70자(여러 건으로 나뉘면 건당 67자), 영문/숫자만이면
// 160자(153자)씩 나눠 보낸다 - 대략적인 건수를 미리 보여준다.
function updateSmsComposeCounter() {
  const body = document.getElementById("sms-compose-body").value;
  const el = document.getElementById("sms-compose-counter");
  if (!body) { el.textContent = ""; return; }
  const unicode = /[^\x00-\x7F]/.test(body);
  const single = unicode ? 70 : 160;
  const per = unicode ? 67 : 153;
  const parts = body.length <= single ? 1 : Math.ceil(body.length / per);
  el.textContent = parts > 1 ? `${body.length}자 · 문자 ${parts}건으로 나뉘어 발송` : `${body.length}자`;
}

async function submitSmsCompose(btn) {
  const body = document.getElementById("sms-compose-body").value.trim();
  const payload = { body };
  if (_smsComposeUserId) payload.user_id = _smsComposeUserId;
  else payload.to_phone = document.getElementById("sms-compose-phone").value.trim();
  if (!payload.user_id && !payload.to_phone) { showToast("받는 번호를 입력하세요."); return; }
  if (!body) { showToast("보낼 내용을 입력하세요."); return; }

  if (btn) btn.disabled = true;
  try {
    const res = await adminFetch(`${API_BASE}/admin/sms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data.detail || "문자를 넣지 못했어요.");
      return;
    }
    hideModal("sms-compose-modal");
    showToast(_smsSenders.some(d => d.online) ? "문자를 보냈어요. 잠시 후 발송됩니다." : "대기열에 넣었어요. 발송 기기가 켜지면 나갑니다.");
    loadSmsOutbox();
  } catch (e) {
    showToast("서버에 연결하지 못했어요.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ---------------- 알림 접근 권한 (BankNotificationListener용) ----------------
// AndroidInterface가 없는 일반 브라우저(관리자 앱이 아닌 곳)에서는 이 권한 자체가 의미
// 없으므로(#settings-redesign, 리뷰 지적: "미지원인 경우에는 안 표기되게") 문구를 남기지
// 않고 섹션 전체(캡션 포함)를 감춘다 - a-push-section이 isInstalledAdminAppContext()로
// 그룹째 숨기는 것과 같은 패턴.
function refreshNotificationAccessStatus() {
  const section = document.getElementById("notif-access-section");
  const statusEl = document.getElementById("notif-access-status");
  const btn = document.getElementById("notif-access-toggle-btn");
  const detailEl = document.getElementById("notif-access-detail");
  if (!section) return;

  if (!window.AndroidInterface || typeof window.AndroidInterface.isNotificationAccessGranted !== "function") {
    section.style.display = "none";
    return;
  }
  section.style.display = "block";

  const granted = window.AndroidInterface.isNotificationAccessGranted();
  if (statusEl) statusEl.innerText = "";
  if (btn) {
    btn.classList.toggle("is-on", granted);
    btn.setAttribute("aria-checked", granted ? "true" : "false");
  }
  if (detailEl) {
    detailEl.textContent = granted
      ? "문자/RCS/푸시 알림을 모두 감지합니다."
      : "SMS만 감지되고 RCS/푸시 알림은 놓칠 수 있습니다. 스위치를 탭해서 켜주세요.";
    detailEl.style.color = granted ? "var(--text-muted)" : "var(--accent-danger)";
  }
}

function openNotificationAccessSettingsFromWeb() {
  if (window.AndroidInterface && typeof window.AndroidInterface.openNotificationAccessSettings === "function") {
    window.AndroidInterface.openNotificationAccessSettings();
  }
}

// 설정 화면에서 권한을 켜고 앱으로 돌아왔을 때 상태를 바로 반영
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshNotificationAccessStatus();
});

async function saveSmsDetectSettings(btn) {
  const sender = document.getElementById("sms-detect-sender").value.trim();
  const regexStr = document.getElementById("sms-detect-regex").value.trim();
  const pushPackage = document.getElementById("sms-detect-push-package").value.trim();
  const pushTitle = document.getElementById("sms-detect-push-title").value.trim();

  if (regexStr) {
    try {
      new RegExp(regexStr);
    } catch (e) {
      await showAlertModal(`정규식이 올바르지 않습니다: ${e.message}`);
      return;
    }
  }

  localStorage.setItem(SMS_DETECT_SENDER_KEY, sender);
  localStorage.setItem(SMS_DETECT_REGEX_KEY, regexStr);
  localStorage.setItem(SMS_DETECT_PUSH_PACKAGE_KEY, pushPackage);
  localStorage.setItem(SMS_DETECT_PUSH_TITLE_KEY, pushTitle);
  syncDetectSettingsToNative();
  showToast("✅ 문자 자동감지 설정을 저장했습니다.");
}

// 감지 발신번호/정규식/알림 필터를 기본값으로 되돌린다 - 로컬스토리지에 남아있는 예전 값이
// 최신 기본값(SMS_DETECT_*_DEFAULT)을 계속 가리는 문제를 화면에서 바로 해결할 수 있게 한다.
async function resetSmsDetectSettings() {
  if (!(await showConfirmModal("입금 문자 자동감지 설정을 기본값으로 되돌리시겠습니까?"))) return;
  localStorage.removeItem(SMS_DETECT_SENDER_KEY);
  localStorage.removeItem(SMS_DETECT_REGEX_KEY);
  localStorage.removeItem(SMS_DETECT_PUSH_PACKAGE_KEY);
  localStorage.removeItem(SMS_DETECT_PUSH_TITLE_KEY);
  loadSmsDetectSettings();
  showToast("✅ 기본값으로 초기화했습니다.");
}

// SIM이 없는 테스트 기기에서도 실제 수신 시와 동일한 코드 경로(window.onSmsReceived)를 그대로
// 타게 해서, "테스트에서 되던 게 실기기에서 안 된다"는 괴리가 생기지 않도록 한다.
function triggerSimulatedSms(btn) {
  const sender = document.getElementById("sms-test-sender").value.trim();
  const body = document.getElementById("sms-test-body").value.trim();
  if (!body) {
    showAlertModal("테스트할 문자 본문을 입력하세요.");
    return;
  }
  window.onSmsReceived(sender, body);
}

// 푸시 알림(RCS/은행 앱 자체 알림) 경로도 문자와 동일하게 시뮬레이션 가능 (실제 알림 없이 테스트)
function triggerSimulatedNotification(btn) {
  const packageName = document.getElementById("notif-test-package").value.trim();
  const title = document.getElementById("notif-test-title").value.trim();
  const text = document.getElementById("notif-test-text").value.trim();
  if (!text) {
    showAlertModal("테스트할 알림 본문을 입력하세요.");
    return;
  }
  window.onNotificationReceived(packageName, title, text);
}

// ---------------- 중복 감지 방지 ----------------
// 같은 실제 입금이 SMS와 푸시 알림 두 경로로 동시에 들어올 수 있다(진짜 SMS는 알림창에도
// 함께 뜬다) - 이름+금액만으로는 우연히 같은 사람이 짧은 시간 안에 같은 금액을 두 번 입금하는
// 정상적인 케이스와 구분이 안 돼서 시간 제한(30초)을 뒀었는데, 그래도 여전히 오탐 가능성이
// 있었다. 대신 문자/알림 본문에서 이름·금액뿐 아니라 날짜·시각·잔액까지 함께 추출해 그
// 조합으로 키를 만든다 - 은행 잔액은 거래마다 값이 달라지므로 이 5개가 모두 같다는 건
// "같은 거래를 SMS/알림 두 경로로 동시에 받은 것"이라고 사실상 확정할 수 있어, 시간 제한
// 없이 같은 키를 한 번이라도 봤으면 계속 중복으로 처리해도 안전하다(날짜·시각·잔액을 못 뽑는
// 정규식이면 그만큼 키가 헐거워지므로, 기본 정규식은 이 값들도 캡처하도록 해뒀다 - 아래
// SMS_DETECT_REGEX_DEFAULT 참고).
const seenDetectionKeys = new Set();

function buildDetectionKey(groups) {
  return [groups.name, groups.amount, groups.date, groups.time, groups.balance]
    .map((v) => (v ?? "").trim())
    .join("|");
}

function isDuplicateDetection(key) {
  const isDup = seenDetectionKeys.has(key);
  if (!isDup) seenDetectionKeys.add(key);
  return isDup;
}

// ---------------- 수신 로그 (필터링/파싱 실패/중복 포함 전체 이벤트) ----------------
// "문자/알림은 왔는데 왜 자동 충전이 안 됐지?"를 화면에서 바로 진단할 수 있도록, 실제로
// 성공한 건만이 아니라 두 콜백으로 넘어온 모든 호출을 사유와 함께 기록해 둔다.
const SMS_LOG_KEY = "sms_detect_log";
const SMS_LOG_MAX = 50;
const SMS_LOG_OUTCOME_META = {
  success: { label: "감지 성공", cls: "status-done" },
  auth_skip: { label: "인증 전 무시", cls: "status-pending" },
  sender_filtered: { label: "발신자 불일치", cls: "status-pending" },
  // 발신번호/알림 패키지·제목 필터에 안 맞아 무시된 건도 이제 로그에 남는다(DepositAutoDetector
  // 참고) - "원래 되던 수신이 안 된다"를 원본 내용 없이는 진단할 수 없었던 문제 대응.
  filtered: { label: "필터 불일치", cls: "status-pending" },
  duplicate: { label: "중복 감지", cls: "status-pending" },
  no_regex: { label: "정규식 미설정", cls: "status-rejected" },
  regex_error: { label: "정규식 오류", cls: "status-rejected" },
  parse_fail: { label: "파싱 실패", cls: "status-rejected" },
  invalid_value: { label: "추출값 이상", cls: "status-rejected" },
  register_fail: { label: "등록 실패", cls: "status-rejected" },
  network_error: { label: "네트워크 오류", cls: "status-rejected" },
};
const SMS_LOG_SOURCE_LABEL = { SMS: "문자", PUSH: "알림" };

function getSmsLog() {
  try {
    return JSON.parse(localStorage.getItem(SMS_LOG_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function logSmsEvent(entry) {
  try {
    const log = getSmsLog();
    log.unshift(Object.assign({ time: new Date().toISOString() }, entry));
    while (log.length > SMS_LOG_MAX) log.pop();
    localStorage.setItem(SMS_LOG_KEY, JSON.stringify(log));
  } catch (e) {
    console.error("SMS 로그 저장 실패:", e);
  }
  renderSmsLog();
}

function clearSmsLog() {
  localStorage.removeItem(SMS_LOG_KEY);
  renderSmsLog();
}

function renderSmsLog() {
  const container = document.getElementById("sms-log-list");
  if (!container) return;
  const log = getSmsLog();

  const countEl = document.getElementById("sms-log-count");
  if (countEl) countEl.textContent = log.length > 0 ? `(${log.length}/${SMS_LOG_MAX}건)` : "";

  if (log.length === 0) {
    container.innerHTML = `<p style="text-align:center; color: var(--text-muted); padding: 1rem 0; font-size: 0.85rem;">아직 수신된 문자/알림이 없습니다.</p>`;
    return;
  }

  container.innerHTML = log.map(entry => {
    const meta = SMS_LOG_OUTCOME_META[entry.outcome] || { label: entry.outcome, cls: "status-pending" };
    const sourceLabel = SMS_LOG_SOURCE_LABEL[entry.source] || "문자";
    const origin = entry.source === "PUSH"
      ? `${sourceLabel} · ${escapeHtml(entry.packageName || "(패키지명 없음)")}`
      : `${sourceLabel} · ${escapeHtml(entry.sender || "(발신번호 없음)")}`;
    return `
      <div class="glass-container" style="padding: 0.7rem 0.9rem;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom: 0.35rem; flex-wrap: wrap;">
          <span style="font-size: 0.75rem; color: var(--text-muted);">${formatDateTimeKST(entry.time)} · ${origin}</span>
          <span class="activity-status ${meta.cls}">${meta.label}</span>
        </div>
        ${entry.detail ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.35rem;">${escapeHtml(entry.detail)}</div>` : ""}
        <div style="font-size: 0.8rem; white-space: pre-wrap; word-break: break-all; font-family: monospace; color: var(--text-main); background: var(--surface-2); padding: 0.5rem 0.6rem; border-radius: 8px;">${escapeHtml(entry.body || "")}</div>
      </div>
    `;
  }).join("");
}

// SMS/푸시 알림 공용 파싱-등록 로직 - onSmsReceived/onNotificationReceived 둘 다 여기로 모인다.
// source: "SMS" | "PUSH". originMeta: SMS면 {sender}, PUSH면 {packageName}.
function processDepositDetection(source, body, originMeta) {
  const logBase = Object.assign({ source, body }, originMeta);

  const regexStr = (localStorage.getItem(SMS_DETECT_REGEX_KEY) ?? SMS_DETECT_REGEX_DEFAULT).trim();
  if (!regexStr) {
    logSmsEvent(Object.assign({}, logBase, { outcome: "no_regex", detail: "파싱 정규식이 설정되지 않음" }));
    showToast("⚠️ 문자/알림을 받았지만 파싱 정규식이 설정되지 않았습니다. (설정 탭 > 자동감지 설정)");
    return;
  }

  let match;
  try {
    match = body.match(new RegExp(regexStr));
  } catch (e) {
    logSmsEvent(Object.assign({}, logBase, { outcome: "regex_error", detail: e.message }));
    showToast(`⚠️ 정규식 오류: ${e.message}`);
    return;
  }

  if (!match || !match.groups || !match.groups.name || !match.groups.amount) {
    logSmsEvent(Object.assign({}, logBase, { outcome: "parse_fail", detail: "정규식이 이름/금액 캡처 그룹과 일치하는 부분을 찾지 못함" }));
    showToast("⚠️ 문자/알림을 받았지만 이름/금액을 추출하지 못했습니다. 정규식을 확인하세요.");
    return;
  }

  const depositorName = match.groups.name.trim();
  const amount = parseInt(match.groups.amount.replace(/[,\s]/g, ""), 10);
  if (!depositorName || !amount || amount <= 0) {
    logSmsEvent(Object.assign({}, logBase, { outcome: "invalid_value", detail: `추출된 값이 올바르지 않음 (이름: "${depositorName}", 금액: ${amount})` }));
    showToast("⚠️ 문자/알림에서 추출한 이름/금액이 올바르지 않습니다.");
    return;
  }

  if (isDuplicateDetection(buildDetectionKey(match.groups))) {
    logSmsEvent(Object.assign({}, logBase, {
      outcome: "duplicate",
      detail: `${depositorName} / ${amount.toLocaleString()}원 - 이름·금액·날짜·시각·잔액이 동일한 내용이 이미 처리되어 건너뜀 (SMS/알림 중복 수신)`,
    }));
    return;
  }

  logSmsEvent(Object.assign({}, logBase, { outcome: "success", detail: `${depositorName} / ${amount.toLocaleString()}원으로 등록 시도` }));
  // 이 함수(processDepositDetection)는 이제 시뮬레이션 버튼(triggerSimulatedSms/
  // triggerSimulatedNotification)에서만 호출된다(위 window.onSmsReceived 주석 참고) - 실제
  // 수신은 전부 네이티브(DepositAutoDetector)가 처리해 PUSH_NATIVE_/SMS_NATIVE_로 등록된다.
  // 그래서 여기서 만드는 건은 항상 테스트 건이라 "SIM_" 접두사로 명확히 표시한다 - 안 그러면
  // 충전함 목록에서 실제 수신 건과 구분이 안 돼서, 테스트로 클릭한 걸 실제 입금으로 착각하기
  // 쉽다(renderInboxActivityFeed의 "🧪 테스트" 표시가 이 접두사를 보고 판단한다).
  registerBankTransaction(depositorName, amount, { externalTxnIdPrefix: "SIM_" + source, silent: true });
}

// 문자 수신 시뮬레이션(SIM 없는 테스트, triggerSimulatedSms) 전용 진입점 - 실제 기기에서 온
// 문자는 더 이상 여기로 오지 않는다. 예전에는 네이티브 SmsReceiver가 원본을 그대로 여기로
// 넘기고 여기서 파싱/등록까지 했었는데, 그러면 웹뷰(이 페이지)가 떠 있을 때만 동작해서 앱이
// 완전히 꺼져 있으면 입금이 실시간으로 반영되지 않았다. 지금은 DepositAutoDetector(네이티브,
// Java)가 웹뷰 생존 여부와 무관하게 직접 파싱/등록까지 끝내고, 그 결과만
// window.onNativeDetectionLogged로 화면에 보여준다(아래) - 실제로 충전을 등록하는 경우뿐
// 아니라 필터/정규식 때문에 조용히 무시되는 경우까지 전부 logSmsEvent로 남겨야 "문자는 왔는데
// 처리가 안 됐다"를 화면에서 진단할 수 있다는 원칙은 그대로다.
window.onSmsReceived = function (sender, body) {
  // 필터를 인증 여부보다 먼저 본다 - 어차피 감지 대상이 아닌 문자까지 "인증 전 무시"로 로그에
  // 남기면, 정작 놓치면 안 되는(감지 대상인데 인증이 안 돼서 놓친) 건과 섞여 로그에서 원인을
  // 찾기 어려워진다. 감지 대상이 아닌 건 무조건 조용히 무시(로그도 안 남김), 감지 대상인데
  // 인증 전이라 못 넘긴 경우만 auth_skip으로 남긴다.
  const filterSender = (localStorage.getItem(SMS_DETECT_SENDER_KEY) ?? SMS_DETECT_SENDER_DEFAULT).trim();
  if (filterSender && !(sender || "").includes(filterSender)) return;

  if (!isAdminAuthenticated) {
    logSmsEvent({ source: "SMS", sender, body, outcome: "auth_skip", detail: "관리자 인증 전이라 무시됨" });
    return;
  }

  processDepositDetection("SMS", body, { sender });
};

// 푸시 알림 수신 시뮬레이션(triggerSimulatedNotification) 전용 진입점 - 위 onSmsReceived와
// 동일한 이유로 실제 기기 알림은 더 이상 여기로 오지 않는다(DepositAutoDetector가 직접 처리).
window.onNotificationReceived = function (packageName, title, text) {
  // 패키지/제목 필터를 인증 여부보다 먼저 본다 - "알림 접근"은 기기에 뜨는 모든 알림을 다
  // 넘기므로(카카오톡/날씨/배터리 알림 등), 감지 대상도 아닌 걸 인증 여부부터 확인해서
  // "인증 전 무시"로 로그에 남기면 그 무관한 알림들로 로그가 뒤덮여 정작 봐야 할 입금 알림
  // 로그를 찾기 어려워진다. 감지 대상이 아니면 로그도 안 남기고 무조건 조용히 무시하고,
  // 감지 대상인데 인증 전이라 못 넘긴 경우만 auth_skip으로 남긴다.
  // 부분 일치(includes)로 걸러내면 예를 들어 제목을 "NH농협2"로 걸어둔 앱이 필터 "NH농협"에
  // 잘못 걸려 통과해버릴 수 있어(실제로 확인된 문제) 정확히 일치할 때만 통과시킨다.
  const filterPackage = (localStorage.getItem(SMS_DETECT_PUSH_PACKAGE_KEY) ?? SMS_DETECT_PUSH_PACKAGE_DEFAULT).trim();
  if (filterPackage && packageName !== filterPackage) return;

  const filterTitle = (localStorage.getItem(SMS_DETECT_PUSH_TITLE_KEY) ?? SMS_DETECT_PUSH_TITLE_DEFAULT).trim();
  if (filterTitle && title !== filterTitle) return;

  const body = title ? `${title}\n${text}` : text;

  if (!isAdminAuthenticated) {
    logSmsEvent({ source: "PUSH", packageName, body, outcome: "auth_skip", detail: "관리자 인증 전이라 무시됨" });
    return;
  }

  processDepositDetection("PUSH", body, { packageName });
};

// DepositAutoDetector(네이티브)가 문자/알림을 직접 처리(등록/필터링/실패 등)한 뒤 그 결과를
// 알려주는 콜백 - 앱이 완전히 꺼져 있는 동안 처리된 것도 다음에 앱을 열면(대기열 drain) 여기로
// 한꺼번에 들어온다. 실제 백엔드 등록은 네이티브에서 이미 끝난 뒤이므로, 여기서는 로그에
// 표시만 하고 processDepositDetection처럼 다시 등록을 시도하면 안 된다(중복 등록됨).
window.onNativeDetectionLogged = function (entryJson) {
  let entry;
  try {
    entry = JSON.parse(entryJson);
  } catch (e) {
    console.error("네이티브 감지 로그 파싱 실패:", e);
    return;
  }

  logSmsEvent(entry);

  if (entry.outcome === "success") {
    showToast(`✅ ${entry.detail || "입금이 자동 등록되었습니다."}`);
    loadAdminUsers();
    loadBankTransactions();
    loadStatsSummary();
  }
};

// ============ 가벼운 토스트 알림 (매번 확인이 필요 없는 자동 처리 결과 통지용) ============
let toastHideTimer = null;
function showToast(message) {
  let toast = document.getElementById("admin-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "admin-toast";
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.classList.add("show");
  clearTimeout(toastHideTimer);
  toastHideTimer = setTimeout(() => toast.classList.remove("show"), 4000);
}

// ============ 회원 등록 (FAB 모달) ============

function openProxyRegisterModal() {
  showModal("proxy-register-modal");
}
function closeProxyRegisterModal() {
  hideModal("proxy-register-modal");
}

async function submitProxyRegister(btn) {
  const name = document.getElementById("reg-name").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const userType = document.getElementById("reg-type").value;
  const birthDate = document.getElementById("reg-birth-date").value;
  const credit = parseInt(document.getElementById("reg-credit").value) || 0;

  if (!name) {
    await showAlertModal("성명을 입력하세요. 동명이인이 이미 있다면 구분되는 이름(예: 홍길동B)을 입력해 주세요.");
    return;
  }
  if (!phone) {
    await showAlertModal("연락처(로그인 ID로 사용됩니다)를 입력하세요.");
    return;
  }

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/register-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          phone: phone,
          user_type: userType,
          birth_date: birthDate || null,
          initial_credit: credit
        })
      });

      if (res.ok) {
        const newUser = await res.json();
        closeProxyRegisterModal();
        document.getElementById("reg-name").value = "";
        document.getElementById("reg-phone").value = "";
        document.getElementById("reg-birth-date").value = "";
        document.getElementById("reg-credit").value = "0";
        await loadAdminUsers();
        await loadAdminCards();
        await loadStatsSummary();
        await showAlertModal("신규 회원이 대리 등록되었습니다!");
        openMemberDetail(newUser.id);
      } else {
        const data = await res.json().catch(() => ({}));
        await showAlertModal(`등록 실패: ${data.detail || '오류 발생'}`);
      }
    } catch (err) {
      console.error("Proxy register error:", err);
    }
  });
}

// ============ 회원 정보 수정 모달 ============

function openEditUserModal(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;
  editingUserId = userId;

  document.getElementById("admin-user-edit-name").innerText =
    `${user.name} (${userTypeLabel(user.user_type)} · 잔액 ${user.credit_balance.toLocaleString()}원)`;
  document.getElementById("edit-user-name").value = user.name || "";
  document.getElementById("edit-user-phone").value = user.phone || "";
  document.getElementById("edit-user-type").value = isDiscountType(user.user_type) ? user.user_type : "GENERAL";
  document.getElementById("edit-user-birth-date").value = user.birth_date || "";
  document.getElementById("edit-user-password").value = "";
  renderEditModalStatusButton(user);

  showModal("admin-user-edit-modal");
}

let editingUserId = null;

function closeEditUserModal() {
  editingUserId = null;
  hideModal("admin-user-edit-modal");
}

async function submitUserInfoEdit(btn) {
  if (!editingUserId) return;
  const name = document.getElementById("edit-user-name").value.trim();
  const phone = document.getElementById("edit-user-phone").value.trim();
  const userType = document.getElementById("edit-user-type").value;
  const birthDate = document.getElementById("edit-user-birth-date").value; // "" -> 지움
  const newPassword = document.getElementById("edit-user-password").value.trim();

  if (!name) {
    await showAlertModal("이름을 입력하세요.");
    return;
  }

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/users/${editingUserId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name,
          phone: phone,
          user_type: userType,
          birth_date: birthDate || null,
          new_password: newPassword || null
        })
      });

      if (res.ok) {
        closeEditUserModal();
        await loadAdminUsers();
        if (currentDetailUserId === editingUserId) renderMemberDetail();
      } else {
        const data = await res.json().catch(() => ({}));
        await showAlertModal(`수정 실패: ${data.detail || '오류 발생'}`);
      }
    } catch (err) {
      console.error("submitUserInfoEdit error:", err);
      await showAlertModal("서버 연결에 실패했습니다.");
    }
  });
}

// ============ 키오스크 관리 ============
// 메뉴 자체의 생성/삭제(전역 카탈로그 CRUD)는 "메뉴" 라벨 옆 수정 버튼 -> 메뉴 관리
// 모달(openMenuManageModal 이하)에서 하고, 여기 상세 화면의 카드 그리드는 그 카탈로그
// 중 이 키오스크에 노출할 항목만 고르는 배정 화면이다(메뉴는 키오스크마다 다르게 노출될
// 수 있다). 목록/상세는 회원 관리 탭과 같은 패턴(카드 목록 -> 탭하면 상세, 뒤로가기로
// 복귀)이라 단말기가 늘어도 목록 화면 자체는 카드 한 줄만큼씩만 늘어난다.

let kiosks = [];
// null이면 목록만 보이는 상태, 값이 있으면 그 키오스크의 상세 화면(admin-view-kiosk-detail)이
// 열려 있다는 뜻 - currentDetailUserId와 같은 역할.
let selectedKioskId = null;
let kioskSalesPeriod = "today";
let kioskSalesPeriodOpen = false;

// 키오스크 온라인 여부는 서버가 last_seen_at 하트비트(포그라운드일 때 약 20초 주기)의
// 신선도로 판정한다(backend _kiosk_is_online). 키오스크가 조용히 죽거나 백그라운드로 가면
// 서버의 "stats" 갱신 신호가 (uvicorn 워커가 여러 개라) 이 관리자 세션에 안 닿을 수 있어,
// 키오스크 탭을 보고 있는 동안만 주기적으로 온라인 점을 다시 불러 최신으로 유지한다.
// 폴링은 경량 엔드포인트(loadKioskStatuses)만 쓴다 - 전체 목록은 탭 진입 때 한 번.
let kioskListPollTimer = null;
const KIOSK_LIST_POLL_MS = 30000;

function startKioskListPolling() {
  if (kioskListPollTimer) return;
  kioskListPollTimer = setInterval(() => {
    if (document.hidden) return;
    loadKioskStatuses();
  }, KIOSK_LIST_POLL_MS);
}

function stopKioskListPolling() {
  clearInterval(kioskListPollTimer);
  kioskListPollTimer = null;
}

// 온라인 점(is_online/last_seen_at)만 가볍게 갱신한다. 전체 loadKiosks()는 단말기당 매출
// 집계 쿼리가 붙어 무거워서(backend), 폴링/실시간 갱신은 이걸 쓴다. 매출 숫자는 건드리지
// 않고 기존 kiosks 배열에 상태만 덮어쓴 뒤, 바뀐 게 있을 때만 다시 그린다.
async function loadKioskStatuses() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/status`);
    if (!res.ok) return;
    const statuses = await res.json();
    // 목록에 없던 단말기가 새로 등록됐으면 경량 갱신으로는 못 채우므로 전체를 다시 부른다.
    if (statuses.some(s => !kiosks.some(k => k.id === s.id))) { loadKiosks(); return; }
    const byId = new Map(statuses.map(s => [s.id, s]));
    let changed = false;
    kiosks.forEach(k => {
      const s = byId.get(k.id);
      if (!s) return;
      if (k.is_online !== s.is_online || k.last_seen_at !== s.last_seen_at
        || k.battery_level !== s.battery_level || k.battery_charging !== s.battery_charging) changed = true;
      k.is_online = s.is_online;
      k.last_seen_at = s.last_seen_at;
      k.battery_level = s.battery_level;
      k.battery_charging = s.battery_charging;
      k.battery_updated_at = s.battery_updated_at;
    });
    if (changed) renderKioskList();
  } catch (err) {
    console.error("Failed to load kiosk statuses:", err);
  }
}

// 키오스크 배터리 표시(2026-12-14) - 키오스크가 1분마다 보내는 마지막 값. 오프라인이면 마지막 값을 흐리게.
// 20% 이하인데 충전 중이 아니면 빨간색.
function kioskBatteryHtml(k) {
  if (typeof k.battery_level !== "number") return "";
  const lvl = Math.max(0, Math.min(100, k.battery_level));
  const charging = !!k.battery_charging;
  const cls = ["kiosk-battery"];
  if (charging) cls.push("is-charging");
  else if (lvl <= 20) cls.push("is-low");
  if (!k.is_online) cls.push("is-stale");
  const fillW = Math.max(1, Math.round(14 * lvl / 100));
  const icon = `<svg class="kiosk-battery-icon" viewBox="0 0 22 12" aria-hidden="true"><rect x="0.75" y="0.75" width="18" height="10.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="19.6" y="3.8" width="1.9" height="4.4" rx="0.8" fill="currentColor"/><rect x="2.75" y="2.75" width="${fillW}" height="6.5" rx="1" fill="currentColor"/></svg>`;
  const title = k.battery_updated_at ? ` title="${formatDateTimeKST(k.battery_updated_at)} 기준"` : "";
  return `<span class="${cls.join(" ")}"${title}>${icon}${lvl}%${charging ? ' <span class="kiosk-battery-chg">⚡충전 중</span>' : ''}</span>`;
}

async function loadKiosks() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks`);
    if (!res.ok) return;
    kiosks = await res.json();
    // 상세를 보고 있는 도중 그 키오스크가 사라졌다면(다른 관리자가 삭제하는 등) 목록으로
    // 되돌아간다 - 존재하지 않는 키오스크의 상세를 계속 붙들고 있을 수 없다.
    if (selectedKioskId && !kiosks.some(k => k.id === selectedKioskId)) {
      closeKioskDetail();
      return;
    }
    renderKioskList();
  } catch (err) {
    console.error("Failed to load kiosks:", err);
  }
}

// 메뉴별 매출 = 막대 리스트(#redesign) - 표는 숫자 세 개를 나란히 읽어야 해서 "뭐가 제일
// 잘 팔리는지"가 한눈에 안 들어왔다. 막대 길이를 이 기간 안 최고 매출 대비 비율로 그려서
// 순위가 바로 보이게 한다 - 매출액 기준으로 이미 내림차순 정렬해 1위가 맨 위에 오게 한다.
function renderKioskSalesRows(rows) {
  if (!rows || rows.length === 0) {
    return `<p style="text-align:center; color: var(--text-muted); padding: 1rem 0; margin: 0;">판매 내역이 없습니다.</p>`;
  }
  const sorted = [...rows].sort((a, b) => b.amount - a.amount);
  const max = Math.max(...sorted.map(r => r.amount), 1);
  return sorted.map(r => `
    <div class="kiosk-sales-bar-row">
      <div class="kiosk-sales-bar-top">
        <span class="kiosk-sales-bar-name">${escapeHtml(r.product_name)}</span>
        <span class="kiosk-sales-bar-amount">${r.amount.toLocaleString()}원</span>
      </div>
      <div class="kiosk-sales-bar-track">
        <div class="kiosk-sales-bar-fill" style="width: ${Math.max(3, Math.round(r.amount / max * 100))}%"></div>
      </div>
      <div class="kiosk-sales-bar-qty">${r.quantity.toLocaleString()}개 판매</div>
    </div>
  `).join('');
}

const KIOSK_SALES_PERIODS = ["today", "this_week", "this_month", "all_time"];
const KIOSK_SALES_PERIOD_LABEL = { today: "오늘", this_week: "이번주", this_month: "이번달", all_time: "전체" };

// 키오스크 선택기와 같은 패턴 - 버튼을 누르면 바로 아래에 드롭다운으로 목록이 펼쳐진다.
function toggleKioskSalesPeriodSelector() {
  kioskSalesPeriodOpen = !kioskSalesPeriodOpen;
  renderKioskSalesPeriodSelector();
}

function selectKioskSalesPeriod(period) {
  kioskSalesPeriod = period;
  kioskSalesPeriodOpen = false;
  renderKioskSalesPeriodSelector();
  const k = kiosks.find(x => x.id === selectedKioskId);
  const box = document.getElementById("kiosk-sales-bar-list");
  if (k && box) box.innerHTML = renderKioskSalesRows(k.sales[period]);
}

// 화면 아래쪽에서 열면 목록이 하단 탭바에 가려질 수 있어, 펼친 뒤 실제 위치를 재보고
// 안 맞으면 위로 펼치도록(drop-up) 뒤집는다 (키오스크 선택기와 매출 기간 선택기 공용).
function fitDropdownVertically(list) {
  list.classList.remove("drop-up");
  const rect = list.getBoundingClientRect();
  const tabbar = document.querySelector(".admin-tabbar");
  const bottomLimit = window.innerHeight - (tabbar ? tabbar.getBoundingClientRect().height : 0);
  if (rect.bottom > bottomLimit) list.classList.add("drop-up");
}

function renderKioskSalesPeriodSelector() {
  const label = document.getElementById("kiosk-sales-period-label");
  const arrow = document.getElementById("kiosk-sales-period-arrow");
  const list = document.getElementById("kiosk-sales-period-list");
  if (!label || !list) return;

  label.innerText = KIOSK_SALES_PERIOD_LABEL[kioskSalesPeriod];
  if (arrow) arrow.style.transform = kioskSalesPeriodOpen ? "rotate(180deg)" : "rotate(0deg)";

  list.style.display = kioskSalesPeriodOpen ? "flex" : "none";
  if (!kioskSalesPeriodOpen) return;

  list.innerHTML = KIOSK_SALES_PERIODS.map(period => `
    <button type="button" class="kiosk-selector-item-main ${period === kioskSalesPeriod ? 'active' : ''}" onclick="selectKioskSalesPeriod('${period}')">
      <span class="kiosk-selector-item-name">${KIOSK_SALES_PERIOD_LABEL[period]}</span>
    </button>
  `).join('');
  fitDropdownVertically(list);
}

// ---------- 목록 -> 상세 (회원 관리 탭의 openMemberDetail/closeMemberDetail과 같은 패턴, #redesign2) ----------
function openKioskDetail(id) {
  const activeTab = document.querySelector(".admin-tab-btn.active");
  if (activeTab) detailReturnView = activeTab.dataset.view;

  selectedKioskId = id;
  kioskSalesPeriod = "today";
  kioskSalesPeriodOpen = false;
  currentBackHandler = closeKioskDetail;
  switchAdminView("kiosk-detail");
  renderKioskDetail();
}

function closeKioskDetail() {
  selectedKioskId = null;
  switchAdminView(detailReturnView);
}

// 카드에는 이름 + 온라인 상태 + 오늘 매출을 보여준다 - UUID와 삭제 버튼, 기간별 상세 매출은
// 상세 화면 쪽에 있다. 오늘 매출은 k.sales.today(메뉴별 배열, loadKiosks가 이미 받아온
// 데이터)를 그대로 합산 - 카드 목록만으로 오늘 뭐가 잘 되고 있는지 훑어볼 수 있게 한다.
function renderKioskFeed() {
  const feed = document.getElementById("kiosk-feed");
  if (!feed) return;

  feed.innerHTML = kiosks.length === 0
    ? `<div class="kiosk-selector-empty">단말기에서 접속하면 자동으로 등록됩니다.</div>`
    : kiosks.map(k => {
      const todaySales = (k.sales?.today || []).reduce((sum, row) => sum + row.amount, 0);
      return `
      <div class="glass-container kiosk-card" onclick="openKioskDetail(${k.id})">
        <div class="kiosk-card-info">
          <div class="kiosk-card-name">
            <span class="kiosk-online-dot ${k.is_online ? 'is-online' : ''}"></span>${escapeHtml(k.device_name || '이름 없는 단말기')}
          </div>
          <div class="kiosk-card-sub">${k.is_online ? '온라인' : (k.last_seen_at ? `마지막 접속 ${formatDateTimeKST(k.last_seen_at)}` : '접속 기록 없음')}${kioskBatteryHtml(k)}</div>
        </div>
        <div class="kiosk-card-sales">
          <div class="kiosk-card-sales-label">오늘 매출</div>
          <div class="kiosk-card-sales-amount">${todaySales.toLocaleString()}원</div>
        </div>
      </div>
    `;
    }).join('');
}

// 목록은 항상 다시 그리고, 상세가 열려 있는 상태(selectedKioskId 있음)라면 그 상세도 최신
// 데이터로 같이 다시 그린다 - loadKiosks/loadAdminProducts 같은 백그라운드 새로고침 지점,
// "kiosk" 탭 진입(switchAdminView) 양쪽에서 이 함수 하나만 부르면 된다.
function renderKioskList() {
  renderKioskFeed();
  if (selectedKioskId) renderKioskDetail();
}

// UUID 복사 칩(#redesign) - user.js의 copyAccountNumber와 같은 패턴: 클립보드에 쓰고
// 아이콘을 잠깐 체크 표시로 바꿔 피드백을 준다.
async function copyKioskUuid(btn, uuid) {
  try {
    await navigator.clipboard.writeText(uuid);
  } catch (err) {
    console.error("copyKioskUuid error:", err);
    return;
  }
  const iconEl = btn.querySelector(".kiosk-detail-uuid-copy-icon");
  if (!iconEl) return;
  const original = iconEl.innerHTML;
  iconEl.innerHTML = icon("check");
  iconEl.style.color = "var(--accent-emerald)";
  clearTimeout(btn._copyResetTimer);
  btn._copyResetTimer = setTimeout(() => {
    iconEl.innerHTML = original;
    iconEl.style.color = "";
  }, 1200);
}

function renderKioskDetail() {
  const wrap = document.getElementById("admin-kiosk-detail");
  if (!wrap) return;

  const k = kiosks.find(x => x.id === selectedKioskId);
  if (!k) {
    wrap.innerHTML = "";
    return;
  }

  document.getElementById("admin-header-title").innerText = k.device_name || "이름 없는 단말기"; // 상단 고정 바 제목(#redesign2)

  wrap.innerHTML = `
    <div class="glass-container" style="padding: 1.5rem; margin-bottom: 1.2rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.4rem; gap: 0.5rem;">
        <label class="form-label" style="margin-bottom: 0;">키오스크 이름</label>
        <div style="display: flex; align-items: center; gap: 0.6rem;">
          <span id="kiosk-detail-save-status" style="font-size: 0.78rem; font-weight: bold; opacity: 0; transition: opacity 0.3s;"></span>
          <button type="button" class="btn-action" style="width: 32px; height: 32px; min-height: 32px; padding: 0; flex: none; background: var(--accent-danger-glow, rgba(239,68,68,0.15)); color: var(--icon-danger, #fca5a5);" onclick="confirmDeleteKiosk(${k.id})" title="키오스크 삭제">
            <span data-icon="trash"></span>
          </button>
        </div>
      </div>
      <input type="text" class="form-control kiosk-name-input" value="${escapeHtml(k.device_name || '')}" style="margin-bottom: 0.6rem;"
        onblur="autoSaveKiosk(${k.id})" onkeyup="if(event.key==='Enter') this.blur();">

      <!-- 온라인 여부는 실시간(ws_manager 연결 유무), 오프라인일 때는 마지막으로 연결됐던
           시각을 대신 보여준다(#redesign) - admin_list_kiosks가 매 새로고침마다 계산해서 내려줌. -->
      <div class="kiosk-online-status" style="margin-bottom: 0.8rem;">
        <span class="kiosk-online-dot ${k.is_online ? 'is-online' : ''}"></span>
        ${k.is_online ? '온라인' : (k.last_seen_at ? `오프라인 · 마지막 접속 ${formatDateTimeKST(k.last_seen_at)}` : '오프라인 · 접속 기록 없음')}
        ${kioskBatteryHtml(k)}
      </div>

      <label class="form-label">키오스크 ID</label>
      <button type="button" class="kiosk-detail-uuid" style="margin-bottom: 1rem;" onclick="copyKioskUuid(this, '${k.device_uuid}')" title="눌러서 복사">
        <span class="kiosk-detail-uuid-text">${escapeHtml(k.device_uuid)}</span>
        <span class="kiosk-detail-uuid-copy-icon" data-icon="copy"></span>
      </button>

      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.2rem;">
        <label class="form-label" style="margin-bottom: 0;">메뉴</label>
        <button type="button" class="btn-action" style="width: 28px; height: 28px; min-height: 28px; padding: 0; flex: none; background: none; color: var(--text-muted);" onclick="openMenuManageModal()" title="메뉴 관리">
          <span data-icon="edit"></span>
        </button>
      </div>
      <div class="kiosk-menu-assign-grid">
        ${products.length === 0 ? `<span style="font-size: 0.8rem; color: var(--text-muted);">등록된 메뉴가 없습니다.</span>` : products.map(p => `
          <div class="menu-card ${k.assigned_products.includes(p.id) ? 'assigned' : ''}" data-product-id="${p.id}" onclick="toggleKioskProduct(${k.id}, ${p.id})">
            <span class="menu-toggle-badge">${icon('check')}</span>
            <div>
              <div class="menu-name">${escapeHtml(p.name)}</div>
              ${menuPriceLinesHtml(p)}
            </div>
          </div>
        `).join('')}
      </div>

      <label class="form-label" style="display: block; margin-top: 1rem;">기본 결제 메뉴</label>
      <!-- 옵션에 가격도 같이 표시(#redesign, 사용자 요청: "kiosk처럼 가격도 옆에 같이
           보여주는게 좋겠어 - 둘이 똑같게") - kiosk.js의 k-default-product-select
           렌더링(populateKioskMenuData)과 동일한 문구 포맷으로 맞춘다. -->
      <select class="form-control kiosk-default-product-select" style="margin-bottom: 0;" onchange="autoSaveKiosk(${k.id})">
        <option value="">-- 기본 결제 없음 (메뉴 선택 필수) --</option>
        ${products.map(p => `<option value="${p.id}" ${k.default_product_id === p.id ? 'selected' : ''}>${escapeHtml(p.name)} (${p.price_general === p.price_senior ? `${p.price_general.toLocaleString()}원` : `일반: ${p.price_general.toLocaleString()}원 / 시니어·어린이: ${p.price_senior.toLocaleString()}원`})</option>`).join('')}
      </select>

      <!-- 설정 진입 방식(키오스크마다, 2026-11-21) - 예전엔 설정 탭에서 모든 키오스크에 한꺼번에 적용했다. -->
      <div class="settings-row kiosk-auth-row">
        <label class="form-label" style="margin-bottom: 0;">설정 진입</label>
        <div class="seg-control" style="margin-left: auto;">
          <button type="button" class="${k.admin_auth_mode === 'pin' ? 'is-on' : ''}" onclick="setKioskAuthMode(${k.id}, 'pin')">PIN</button>
          <button type="button" class="${k.admin_auth_mode !== 'pin' ? 'is-on' : ''}" onclick="setKioskAuthMode(${k.id}, 'account')">QR·NFC</button>
        </div>
      </div>
      ${k.admin_auth_mode === 'account' && k.admin_auth_effective === 'pin' ? `<p class="sms-settings-note" style="margin: 0.3rem 0 0;">관리자 권한 회원이 없어 지금은 PIN으로 들어가요.</p>` : ''}

      <!-- 원격 조작(2026-12-15) - 태블릿 화면을 실시간으로 보고 터치. Tailscale IP가 있어야 열린다. -->
      <div class="settings-row kiosk-remote-row">
        <label class="form-label" style="margin-bottom: 0;">원격 조작</label>
        <button type="button" class="btn-primary kiosk-remote-open" style="margin-left: auto;" onclick="openKioskRemote(${k.id})" ${k.remote_host ? '' : 'disabled'}>화면 열기</button>
      </div>
      <input type="text" class="form-control kiosk-remote-host-input" inputmode="decimal" placeholder="Tailscale IP (예: 100.64.0.1)" value="${escapeHtml(k.remote_host || '')}"
        style="margin-top: 0.4rem;" onblur="saveKioskRemoteHost(${k.id}, this.value)" onkeyup="if(event.key==='Enter') this.blur();">
    </div>

    ${renderKioskScreensaverCardHtml(k)}

    <div class="glass-container" style="padding: 1.5rem; overflow: visible; margin-bottom: 1.2rem;">
      <div class="admin-page-title-row kiosk-title-row" style="margin-bottom: 0.8rem;">
        <span style="font-size: 0.85rem; color: var(--text-muted);">메뉴별 매출</span>
        <button type="button" class="kiosk-selector-btn" onclick="toggleKioskSalesPeriodSelector()">
          <span id="kiosk-sales-period-label">${KIOSK_SALES_PERIOD_LABEL[kioskSalesPeriod]}</span>
          <span id="kiosk-sales-period-arrow" class="kiosk-selector-arrow-icon" data-icon="chevron-down"></span>
        </button>
        <div id="kiosk-sales-period-list" class="kiosk-sales-period-list"></div>
      </div>
      <div id="kiosk-sales-bar-list">${renderKioskSalesRows(k.sales[kioskSalesPeriod])}</div>
    </div>

    <div class="glass-container" style="padding: 1.5rem;">
      <div class="admin-page-title-row kiosk-title-row" style="margin-bottom: 0.8rem;">
        <span style="font-size: 0.85rem; color: var(--text-muted);">결제 이력</span>
      </div>
      <div id="kiosk-detail-history-list"></div>
    </div>
  `;
  hydrateIconPlaceholders(wrap);
  renderKioskDetailHistory(k.id);
}

// 키오스크별 결제 이력 - 회원상세 이용내역(renderDetailHistory/loadMoreDetailHistory)과 같은
// 커서 페이지네이션 패턴이되, 백엔드 응답이 KioskPaymentHistoryItem(누가 결제했는지가 핵심
// 정보)이라 HistoryItemResponse와 필드가 달라 historyItemHtml이 기대하는 모양으로 직접
// 매핑해서 넘긴다(카드 모양 자체는 이용내역과 동일하게 재사용).
let _kioskHistoryDeviceId = null;
let _kioskHistoryCursor = null;
let _kioskHistoryHasMore = true;
let _kioskHistoryLoading = false;
let _kioskHistoryDateState = { last: null };

function renderKioskDetailHistory(deviceId) {
  const box = document.getElementById("kiosk-detail-history-list");
  if (!box) return;
  _kioskHistoryDeviceId = deviceId;
  _kioskHistoryCursor = null;
  _kioskHistoryHasMore = true;
  _kioskHistoryDateState = { last: null };
  box.innerHTML = "";
  setupKioskDetailHistoryInfiniteScroll();
  loadMoreKioskDetailHistory();
}

async function loadMoreKioskDetailHistory() {
  const box = document.getElementById("kiosk-detail-history-list");
  if (!box) return;
  if (!_kioskHistoryHasMore || _kioskHistoryLoading) return;
  const deviceId = _kioskHistoryDeviceId;
  _kioskHistoryLoading = true;
  try {
    const url = `${API_BASE}/admin/kiosks/${deviceId}/history?limit=20`
      + (_kioskHistoryCursor ? `&before=${encodeURIComponent(_kioskHistoryCursor)}` : "");
    const res = await adminFetch(url);
    if (!res.ok) return;
    if (deviceId !== _kioskHistoryDeviceId) return; // 응답 오는 사이 다른 키오스크로 전환됨
    const data = await res.json();
    if (data.items.length === 0) {
      _kioskHistoryHasMore = false;
      if (box.children.length === 0) {
        box.innerHTML = historyEmptyStateHtml("결제 이력이 없습니다.");
      }
      return;
    }
    const mapped = data.items.map(item => ({
      label: "결제",
      badge_class: "status-payment",
      category: "payment",
      reason: `${item.user_name} (${item.user_type})${item.product_details ? " · " + item.product_details : ""}`,
      amount: -item.amount,
      amount_text: `-${item.amount.toLocaleString()}원`,
      amount_class: "amount-negative",
      balance_after: item.balance_after,
      event_time: item.event_time,
    }));
    box.insertAdjacentHTML("beforeend", mapped.map((item) => historyItemHtml(item, _kioskHistoryDateState)).join(""));
    _kioskHistoryCursor = data.next_cursor;
  } catch (err) {
    console.error("loadMoreKioskDetailHistory error:", err);
  } finally {
    _kioskHistoryLoading = false;
  }
}

// 키오스크 상세도 회원상세처럼 전용 스크롤 박스가 없이 window가 스크롤된다.
function setupKioskDetailHistoryInfiniteScroll() {
  if (window._kioskHistoryScrollWired) return;
  window._kioskHistoryScrollWired = true;
  window.addEventListener("scroll", () => {
    // 상세 화면은 admin-view-kiosk-detail이다(목록 화면 admin-view-kiosk와 분리된 뒤로
    // 여기 참조도 같이 바뀌었어야 했는데 빠져 있었다 - #redesign2 후속 수정, 지금까지는
    // 이 조건이 항상 false라 스크롤해도 다음 페이지가 안 불러와졌다).
    const view = document.getElementById("admin-view-kiosk-detail");
    if (!view || !view.classList.contains("active")) return;
    if (!_kioskHistoryHasMore || _kioskHistoryLoading) return;
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80) {
      loadMoreKioskDetailHistory();
    }
  });
}

// 메뉴 카드를 누르면 체크박스+저장 버튼 없이 즉시 배정 상태를 뒤집고(activate/deactivate
// 토글 느낌) 바로 저장한다.
function toggleKioskProduct(kioskId, productId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  const idx = k.assigned_products.indexOf(productId);
  if (idx >= 0) k.assigned_products.splice(idx, 1);
  else k.assigned_products.push(productId);

  const card = document.querySelector(`.kiosk-menu-assign-grid [data-product-id="${productId}"]`);
  if (card) card.classList.toggle("assigned", k.assigned_products.includes(productId));

  autoSaveKiosk(kioskId);
}

// 메뉴 카드 가격 줄 - 일반/시니어 가격이 같으면 금액 한 줄만(2026-11-21 사용자 요청, kiosk.js와 같은 기준).
function menuPriceLinesHtml(p) {
  if (p.price_general === p.price_senior) return `<div class="menu-price">${p.price_general.toLocaleString()}원</div>`;
  return `<div class="menu-price">일반 ${p.price_general.toLocaleString()}원</div>
              <div class="menu-price-senior">시니어·어린이 ${p.price_senior.toLocaleString()}원</div>`;
}

// ================= 키오스크 원격 조작(2026-12-15) =================
// 운영 백엔드가 1분짜리 접속권을 주면 dev 인스턴스 중계(tools/kiosk-remote/relay.py)에 WebSocket으로 붙는다.
// 중계는 태블릿에서 scrcpy-server를 띄워 H.264 패킷(12바이트 머리 + 데이터)을 그대로 넘기고, 여기서 WebCodecs로 그린다.
// 터치/버튼은 JSON으로 보내면 중계가 scrcpy 제어 메시지로 바꾼다.
async function saveKioskRemoteHost(kioskId, value) {
  const k = kiosks.find(x => x.id === kioskId);
  const host = (value || "").trim();
  if (!k || (k.remote_host || "") === host) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remote_host: host })
    });
    if (res.ok) {
      k.remote_host = host || null;
      flashKioskSaveStatus(true);
      renderKioskDetail();
    } else {
      const err = await res.json().catch(() => ({}));
      flashKioskSaveStatus(false);
      showAlertModal(err.detail || "원격 조작 주소를 저장하지 못했어요.");
    }
  } catch (e) {
    flashKioskSaveStatus(false);
  }
}

let kioskRemote = null;

function kioskRemoteSend(obj) {
  const r = kioskRemote;
  if (r && r.ws && r.ws.readyState === WebSocket.OPEN) r.ws.send(JSON.stringify(obj));
}

function kioskRemoteSetStatus(text, isError) {
  const el = document.getElementById("kiosk-remote-status");
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("is-error", !!isError);
  el.style.display = text ? "" : "none";
}

function closeKioskRemote() {
  const r = kioskRemote;
  kioskRemote = null;
  if (r) {
    r.closed = true;
    clearInterval(r.stateTimer);
    clearInterval(r.camHoldTimer);
    if (r.onResize) window.removeEventListener("resize", r.onResize);
    try { r.ws && r.ws.close(); } catch (e) {}
    // 카메라를 놓을 틈을 주고 QR을 돌려준다(못 보내도 키오스크가 45초 뒤 스스로 켠다).
    setTimeout(() => kioskRemoteCamCmd(r.kioskId, "remote_cam_release"), 800);
    try { r.decoder && r.decoder.state !== "closed" && r.decoder.close(); } catch (e) {}
    try { r.cam && r.cam.decoder && r.cam.decoder.state !== "closed" && r.cam.decoder.close(); } catch (e) {}
  }
  const ov = document.getElementById("kiosk-remote-overlay");
  if (ov) ov.remove();
  document.body.classList.remove("kiosk-remote-open");
}

function kioskRemoteCamCmd(kioskId, cmd) {
  return adminFetch(`${API_BASE}/admin/kiosks/${kioskId}/command`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cmd })
  }).catch(() => {});
}

function kioskRemoteH264Codec(config) {
  // config 패킷(Annex B)에서 SPS(NAL 7)를 찾아 avc1.PPCCLL 코덱 문자열을 만든다.
  for (let i = 0; i + 4 < config.length; i++) {
    let start = -1;
    if (config[i] === 0 && config[i + 1] === 0 && config[i + 2] === 1) start = i + 3;
    else if (config[i] === 0 && config[i + 1] === 0 && config[i + 2] === 0 && config[i + 3] === 1) start = i + 4;
    if (start >= 0 && start + 3 < config.length && (config[start] & 0x1f) === 7) {
      const hex = b => b.toString(16).padStart(2, "0");
      return `avc1.${hex(config[start + 1])}${hex(config[start + 2])}${hex(config[start + 3])}`;
    }
  }
  return "avc1.42e01f";
}

async function openKioskRemote(kioskId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  if (typeof VideoDecoder === "undefined") {
    showAlertModal("이 기기의 브라우저는 원격 화면을 지원하지 않아요. 최신 Chrome이나 관리자 앱에서 열어 주세요.");
    return;
  }
  closeKioskRemote();
  const ov = document.createElement("div");
  ov.id = "kiosk-remote-overlay";
  ov.className = "kiosk-remote-overlay";
  ov.innerHTML = `
    <div class="kiosk-remote-bar">
      <span class="kiosk-remote-title">${escapeHtml(k.device_name || "키오스크")} · 원격 조작</span>
      <button type="button" class="kiosk-remote-small" onclick="kioskRemoteSend({t:'panel'})">알림창</button>
      <button type="button" class="kiosk-remote-small" onclick="kioskRemoteTypeText()">글자 입력</button>
      <button type="button" class="kiosk-remote-close" onclick="closeKioskRemote()">닫기</button>
    </div>
    <div class="kiosk-remote-stage" id="kiosk-remote-stage">
     <div class="kiosk-remote-split" id="kiosk-remote-split">
      <div class="kiosk-remote-pane kiosk-remote-camera-pane" id="kiosk-remote-camera-pane">
        <span class="kiosk-remote-pane-label">카메라</span>
        <canvas id="kiosk-remote-camera-canvas" class="kiosk-remote-canvas"></canvas>
        <div id="kiosk-remote-camera-status" class="kiosk-remote-camera-status">카메라 연결 중…</div>
      </div>
      <div class="kiosk-remote-pane kiosk-remote-screen-pane" id="kiosk-remote-screen-pane">
      <div class="kiosk-remote-device" id="kiosk-remote-device">
        <canvas id="kiosk-remote-canvas" class="kiosk-remote-canvas"></canvas>
        <div class="kiosk-remote-nav">
          <button type="button" title="최근 앱" onclick="kioskRemoteSend({t:'key', code:187})">${KR_ICONS.recents}</button>
          <button type="button" title="홈" onclick="kioskRemoteSend({t:'key', code:3})">${KR_ICONS.home}</button>
          <button type="button" title="뒤로" onclick="kioskRemoteSend({t:'back'})">${KR_ICONS.back}</button>
        </div>
      </div>
      </div>
     </div>
      <div class="kiosk-remote-actions" id="kiosk-remote-actions"></div>
      <div id="kiosk-remote-status" class="kiosk-remote-status">접속권을 받는 중…</div>
    </div>
    </div>`;
  document.body.appendChild(ov);
  document.body.classList.add("kiosk-remote-open");

  const state = { ws: null, decoder: null, config: null, width: 0, height: 0, closed: false, gotFrame: false, kioskId,
                  cam: { decoder: null, config: null, width: 0, height: 0, gotFrame: false } };
  kioskRemote = state;
  const canvas = document.getElementById("kiosk-remote-canvas");
  const ctx = canvas.getContext("2d");
  const camCanvas = document.getElementById("kiosk-remote-camera-canvas");
  const camCtx = camCanvas.getContext("2d");
  setupKioskCameraZoom(document.getElementById("kiosk-remote-camera-pane"), camCanvas);
  state.onResize = () => fitKioskRemote();
  window.addEventListener("resize", state.onResize);
  fitKioskRemote();
  renderKioskRemoteActions(null);
  loadKioskRemoteState();
  state.stateTimer = setInterval(loadKioskRemoteState, 1500);

  // 키오스크 앱 QR 스캐너가 전면 카메라를 잡고 있으면 scrcpy 카메라가 CAMERA_IN_USE로 죽는다.
  // 원격 접속 동안만 QR을 비켜 달라고(remote_cam_hold) 20초마다 갱신하고, 닫을 때 돌려준다. 켜짐 기억값은
  // 안 건드리고 갱신이 끊기면 키오스크가 45초 뒤 스스로 다시 켠다 - 예전 "qr" 토글은 닫기를 안 누르고
  // 나가면 QR이 꺼진 채 남았다(2026-12-20).
  try {
    const stRes = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}/remote-state`);
    const stData = stRes.ok ? await stRes.json().catch(() => ({})) : {};
    await kioskRemoteCamCmd(kioskId, "remote_cam_hold");
    state.camHoldTimer = setInterval(() => kioskRemoteCamCmd(kioskId, "remote_cam_hold"), 20000);
    if (stData.state && stData.state.qr) await new Promise(r => setTimeout(r, 1200));
  } catch (e) { /* QR 상태 확인 실패해도 화면 접속은 계속 */ }
  if (state.closed) return;

  let session;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}/remote-session`, { method: "POST" });
    session = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(session.detail || "접속권을 받지 못했어요.");
  } catch (e) {
    kioskRemoteSetStatus(e.message || "접속권을 받지 못했어요.", true);
    return;
  }
  if (state.closed) return;

  const makeDecoder = (st, cv, cx, isCam) => new VideoDecoder({
    output: frame => {
      if (state.closed) { frame.close(); return; }
      if (cv.width !== frame.displayWidth || cv.height !== frame.displayHeight) {
        cv.width = frame.displayWidth;
        cv.height = frame.displayHeight;
        st.width = frame.displayWidth;
        st.height = frame.displayHeight;
        fitKioskRemote();
      }
      st.width = frame.displayWidth;
      st.height = frame.displayHeight;
      cx.drawImage(frame, 0, 0);
      frame.close();
      if (!st.gotFrame) {
        st.gotFrame = true;
        if (isCam) {
          const cs = document.getElementById("kiosk-remote-camera-status");
          if (cs) cs.style.display = "none";
        } else kioskRemoteSetStatus("");
      }
    },
    error: err => {
      console.warn("remote decoder error", err);
      st.decoder = null;
      st.decoderErrored = true;
      st.needKey = true;
      st.errorCount = (st.errorCount || 0) + 1;
      if (isCam) return;
      if (st.errorCount > 5) {
        st.unsupported = true;
        kioskRemoteSetStatus("화면 영상을 풀지 못했어요. 닫고 다시 열어 주세요.", true);
        return;
      }
      kioskRemoteSend({ t: "reset" });
    }
  });

  const ws = new WebSocket(session.url);
  ws.binaryType = "arraybuffer";
  state.ws = ws;
  ws.onopen = () => {
    ws.send(JSON.stringify({ ticket: session.ticket, camera: true }));
    kioskRemoteSetStatus("태블릿에 연결하는 중…");
  };
  ws.onmessage = ev => {
    if (state.closed) return;
    if (typeof ev.data === "string") {
      let m = {};
      try { m = JSON.parse(ev.data); } catch (e) {}
      if (m.type === "status") kioskRemoteSetStatus(m.text, false);
      else if (m.type === "error") kioskRemoteSetStatus(m.text, true);
      else if (m.type === "meta") { state.width = m.width; state.height = m.height; fitKioskRemote(); kioskRemoteSetStatus("화면을 받는 중…"); }
      else if (m.type === "camera_meta") { state.cam.width = m.width; state.cam.height = m.height; fitKioskRemote(); }
      else if (m.type === "camera_error") {
        const cs = document.getElementById("kiosk-remote-camera-status");
        if (cs) cs.textContent = m.text || "카메라를 열지 못했어요";
      }
      return;
    }
    const buf = ev.data;
    const tag = new Uint8Array(buf, 0, 1)[0];
    const isCam = tag === 1;
    const st = isCam ? state.cam : state;
    const dv = new DataView(buf, 1);
    const hi = dv.getUint32(0);
    const lo = dv.getUint32(4);
    const size = dv.getUint32(8);
    const data = new Uint8Array(buf, 13, size);
    const isConfig = (hi & 0x80000000) !== 0;
    const isKey = (hi & 0x40000000) !== 0;
    if (st.unsupported) return;
    if (isConfig) {
      st.config = data.slice();
      const codec = kioskRemoteH264Codec(st.config);
      try { st.decoder && st.decoder.state !== "closed" && st.decoder.close(); } catch (e) {}
      st.decoder = null;
      // 지원 여부를 먼저 확인한다(H.264 디코더가 없는 브라우저는 configure가 계속 실패해 오류가 쌓였다).
      VideoDecoder.isConfigSupported({ codec, optimizeForLatency: true }).then(r => {
        if (state.closed) return;
        if (!r.supported) {
          st.unsupported = true;
          kioskRemoteSetStatus("이 브라우저는 원격 화면 영상(H.264)을 풀 수 없어요. Chrome이나 관리자 앱에서 열어 주세요.", true);
          try { ws.close(); } catch (e) {}
          return;
        }
        st.decoder = makeDecoder(st, isCam ? camCanvas : canvas, isCam ? camCtx : ctx, isCam);
        st.decoder.configure({ codec, optimizeForLatency: true });
        st.needKey = true;
        if (!isCam) kioskRemoteSend({ t: "reset" });
      }).catch(() => {});
      return;
    }
    if (!st.decoder || st.decoder.state !== "configured") {
      if (st.decoder === null && st.config && !st.decoderErrored) return; // 지원 확인 중
      if (st.config) {
        st.decoder = makeDecoder(st, isCam ? camCanvas : canvas, isCam ? camCtx : ctx, isCam);
        st.decoder.configure({ codec: kioskRemoteH264Codec(st.config), optimizeForLatency: true });
        st.needKey = true;
      } else return;
    }
    if (st.needKey && !isKey) return;
    let payload = data;
    if (isKey && st.config) {
      payload = new Uint8Array(st.config.length + data.length);
      payload.set(st.config, 0);
      payload.set(data, st.config.length);
    }
    st.needKey = false;
    // 디코더가 밀리면(느린 기기) 다음 키 프레임까지 건너뛰어 지연이 쌓이지 않게 한다.
    if (st.decoder.decodeQueueSize > 8 && !isKey) { st.needKey = true; if (!isCam) kioskRemoteSend({ t: "reset" }); return; }
    const pts = (hi & 0x3fffffff) * 4294967296 + lo;
    try {
      st.decoder.decode(new EncodedVideoChunk({ type: isKey ? "key" : "delta", timestamp: pts, data: payload }));
    } catch (e) {
      st.needKey = true;
    }
  };
  ws.onclose = () => {
    if (state.closed) return;
    const el = document.getElementById("kiosk-remote-status");
    if (!el || !el.classList.contains("is-error")) kioskRemoteSetStatus("연결이 끊겼어요. 닫고 다시 열어 주세요.", true);
  };

  // 터치 → 영상 좌표. 영상 크기(w,h)가 태블릿의 지금 화면 크기와 같아야 scrcpy가 받아준다.
  const toDevice = ev => {
    const rect = canvas.getBoundingClientRect();
    const w = state.width || canvas.width, h = state.height || canvas.height;
    const x = Math.round(Math.min(Math.max((ev.clientX - rect.left) / rect.width, 0), 1) * w);
    const y = Math.round(Math.min(Math.max((ev.clientY - rect.top) / rect.height, 0), 1) * h);
    return { x: Math.min(x, w - 1), y: Math.min(y, h - 1), w, h };
  };
  const down = new Set();
  const pid = ev => (ev.pointerType === "mouse" ? -2 : ev.pointerId);
  canvas.addEventListener("pointerdown", ev => {
    if (!state.width) return;
    ev.preventDefault();
    canvas.setPointerCapture(ev.pointerId);
    down.add(ev.pointerId);
    kioskRemoteSend({ t: "touch", a: 0, id: pid(ev), ...toDevice(ev) });
  });
  canvas.addEventListener("pointermove", ev => {
    if (!down.has(ev.pointerId)) return;
    ev.preventDefault();
    kioskRemoteSend({ t: "touch", a: 2, id: pid(ev), ...toDevice(ev) });
  });
  const up = ev => {
    if (!down.has(ev.pointerId)) return;
    down.delete(ev.pointerId);
    kioskRemoteSend({ t: "touch", a: 1, id: pid(ev), ...toDevice(ev) });
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", ev => {
    if (!state.width) return;
    ev.preventDefault();
    kioskRemoteSend({ t: "scroll", ...toDevice(ev), dx: -Math.sign(ev.deltaX), dy: -Math.sign(ev.deltaY) });
  }, { passive: false });
}

const KR_SVG = (body, sw = 1.8) => `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
// 키오스크 앱바와 같은 아이콘(kiosk.js KIOSK_ICON_SVGS) + 안드로이드 내비게이션 바 아이콘.
const KR_ICONS = {
  recents: KR_SVG('<path d="M7 6v12M12 6v12M17 6v12"/>', 2),
  home: KR_SVG('<rect x="6" y="6" width="12" height="12" rx="4"/>', 2),
  back: KR_SVG('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>', 2.2),
  refresh: KR_SVG('<path d="M3 12a9 9 0 0 1 15.3-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.3L3 16"/><path d="M3 21v-5h5"/>'),
  lock: KR_SVG('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  unlock: KR_SVG('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.75-1.5"/>'),
  settings: KR_SVG('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'),
  power: KR_SVG('<path d="M12 3v8"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/>'),
};


// 카메라 칸 확대: 핀치/휠 줌(1~4배), 확대 시 드래그 이동, 더블탭/더블클릭 리셋.
// 카메라 캔버스 transform만 바꾸므로 화면 칸과 원격 조작 좌표에는 영향이 없다.
function setupKioskCameraZoom(pane, canvas) {
  if (!pane || !canvas) return;
  let scale = 1, tx = 0, ty = 0;
  const pointers = new Map();
  let pinchDist = 0, pinchScale = 1, lastTap = 0, moved = false;
  const clamp = () => {
    scale = Math.min(4, Math.max(1, scale));
    const maxX = Math.max(0, (canvas.clientWidth * scale - pane.clientWidth) / 2);
    const maxY = Math.max(0, (canvas.clientHeight * scale - pane.clientHeight) / 2);
    tx = Math.min(maxX, Math.max(-maxX, tx));
    ty = Math.min(maxY, Math.max(-maxY, ty));
    if (scale === 1) { tx = 0; ty = 0; }
  };
  const apply = () => {
    clamp();
    canvas.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    pane.style.cursor = scale > 1 ? "grab" : "";
  };
  const zoomAt = (cx, cy, next) => {
    const rect = pane.getBoundingClientRect();
    const px = cx - rect.left - rect.width / 2;
    const py = cy - rect.top - rect.height / 2;
    const prev = scale;
    scale = Math.min(4, Math.max(1, next));
    if (prev > 0) { tx = px - (px - tx) * (scale / prev); ty = py - (py - ty) * (scale / prev); }
    apply();
  };
  pane.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  }, { passive: false });
  pane.addEventListener("pointerdown", (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      pinchScale = scale;
    }
    pane.setPointerCapture(e.pointerId);
  });
  pane.addEventListener("pointermove", (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinchScale * dist / pinchDist);
    } else if (pointers.size === 1 && scale > 1) {
      tx += dx; ty += dy; apply();
    }
  });
  const release = (e) => {
    const wasSingle = pointers.size === 1;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (wasSingle && !moved && e.type === "pointerup") {
      const now = Date.now();
      if (now - lastTap < 350) {
        if (scale > 1) { scale = 1; tx = 0; ty = 0; apply(); }
        else zoomAt(e.clientX, e.clientY, 2);
        lastTap = 0;
      } else lastTap = now;
    }
  };
  pane.addEventListener("pointerup", release);
  pane.addEventListener("pointercancel", release);
  pane.addEventListener("dblclick", (e) => e.preventDefault());
}

// 영상 + 내비게이션 바를 화면에 맞춘다(비율 유지, 내비게이션 바는 영상 폭 그대로 바로 아래).
function fitKioskRemote() {
  const r = kioskRemote;
  const stage = document.getElementById("kiosk-remote-stage");
  const canvas = document.getElementById("kiosk-remote-canvas");
  const device = document.getElementById("kiosk-remote-device");
  if (!r || !stage || !canvas || !device) return;
  const w = r.width || 1280, h = r.height || 800;
  const navH = 44;
  const screenPane = document.getElementById("kiosk-remote-screen-pane");
  const camPane = document.getElementById("kiosk-remote-camera-pane");
  const camCanvas = document.getElementById("kiosk-remote-camera-canvas");
  const availW = (screenPane ? screenPane.clientWidth : stage.clientWidth) - 8;
  const availH = (screenPane ? screenPane.clientHeight : stage.clientHeight) - navH - 8;
  const scale = Math.max(0.05, Math.min(availW / w, availH / h));
  canvas.style.width = `${Math.floor(w * scale)}px`;
  canvas.style.height = `${Math.floor(h * scale)}px`;
  device.style.width = `${Math.floor(w * scale)}px`;
  if (camPane && camCanvas) {
    const cw = (r.cam && r.cam.width) || 1280, ch = (r.cam && r.cam.height) || 720;
    const cs = Math.max(0.05, Math.min((camPane.clientWidth - 8) / cw, (camPane.clientHeight - 8) / ch));
    camCanvas.style.width = `${Math.floor(cw * cs)}px`;
    camCanvas.style.height = `${Math.floor(ch * cs)}px`;
  }
}

async function loadKioskRemoteState() {
  const r = kioskRemote;
  if (!r || r.closed) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${r.kioskId}/remote-state`);
    if (!res.ok || r.closed || kioskRemote !== r) return;
    const data = await res.json();
    const key = JSON.stringify(data);
    if (key === r.lastStateKey) return;
    r.lastStateKey = key;
    renderKioskRemoteActions(data.state, data.is_online);
  } catch (e) { /* 다음 주기에 다시 */ }
}

function renderKioskRemoteActions(st, online) {
  const el = document.getElementById("kiosk-remote-actions");
  if (!el) return;
  st = st || {};
  const pill = (cmd, label, on) => `<button type="button" class="kr-pill ${on ? "is-on" : ""}" onclick="kioskRemoteCommand('${cmd}')">${label}</button>`;
  const ib = (cmd, ic, title) => `<button type="button" class="kr-icon" title="${title}" onclick="kioskRemoteCommand('${cmd}')">${KR_ICONS[ic]}</button>`;
  el.innerHTML = `
    ${pill("nfc", "NFC", st.nfc)}
    ${pill("qr", "QR", st.qr)}
    ${st.screensaver_active ? pill("screensaver_off", "월페이퍼 중", true) : pill("screensaver_on", "월페이퍼", false)}
    ${ib("reload", "refresh", "새로고침")}
    ${st.pin_supported === false ? "" : ib("pin", st.pinned ? "lock" : "unlock", st.pinned ? "화면 고정 중 (눌러서 해제)" : "화면 고정 꺼짐 (눌러서 고정)")}
    ${ib("settings", "settings", "단말기 관리자 설정")}
    ${st.screen_off
      ? `<button type="button" class="kr-pill kr-wake" onclick="kioskRemoteCommand('screen_on')">${KR_ICONS.power}<span>화면 켜기</span></button>`
      : ib("screen_off", "power", "화면 끄기")}
    ${online === false ? `<span class="kr-offline">키오스크 화면 앱이 서버와 연결돼 있지 않아요</span>` : ""}`;
  fitKioskRemote();
}

async function kioskRemoteCommand(cmd) {
  const r = kioskRemote;
  if (!r) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${r.kioskId}/command`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cmd })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.detail || "명령을 보내지 못했어요.");
      return;
    }
    setTimeout(loadKioskRemoteState, 800);
  } catch (e) {
    showToast("명령을 보내지 못했어요.");
  }
}

function kioskRemoteTypeText() {
  const text = window.prompt("태블릿에 입력할 글자(영문·숫자)를 넣어 주세요. 입력칸을 먼저 눌러 두세요.");
  if (text) kioskRemoteSend({ t: "text", s: text });
}

// 키오스크 설정 진입 방식 - PIN(공용 관리자 PIN) / QR·NFC(관리자 권한 회원의 QR 코드나 NFC 카드).
async function setKioskAuthMode(kioskId, mode) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k || k.admin_auth_mode === mode) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ admin_auth_mode: mode })
    });
    if (res.ok) {
      k.admin_auth_mode = mode;
      await loadKiosks();
      flashKioskSaveStatus(true);
    } else {
      flashKioskSaveStatus(false);
    }
  } catch (err) {
    console.error("setKioskAuthMode error:", err);
    flashKioskSaveStatus(false);
  }
}

// 저장 버튼 없이 이름 입력창에서 포커스가 빠지거나 / 메뉴를 토글하거나 / 기본 결제 메뉴를
// 바꾸면 즉시 자동 저장한다.
async function autoSaveKiosk(kioskId) {
  const wrap = document.getElementById("admin-kiosk-detail");
  const k = kiosks.find(x => x.id === kioskId);
  if (!wrap || !k) return;

  const nameInput = wrap.querySelector(".kiosk-name-input");
  const deviceName = nameInput ? nameInput.value.trim() : k.device_name;
  const defaultProductSelect = wrap.querySelector(".kiosk-default-product-select");
  const defaultProductVal = defaultProductSelect ? defaultProductSelect.value : "";

  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        device_name: deviceName || null,
        assigned_products: k.assigned_products,
        default_product_id: defaultProductVal ? parseInt(defaultProductVal) : null,
      })
    });
    if (res.ok) {
      k.device_name = deviceName;
      k.default_product_id = defaultProductVal ? parseInt(defaultProductVal) : null;
      flashKioskSaveStatus(true);
      document.getElementById("admin-header-title").innerText = k.device_name || "이름 없는 단말기";
      renderKioskFeed();
    } else {
      flashKioskSaveStatus(false);
    }
  } catch (err) {
    console.error("autoSaveKiosk error:", err);
    flashKioskSaveStatus(false);
  }
}

// 저장 버튼이 없는 대신 "키오스크 이름" 라벨 옆에 잠깐 뜨는 저장 결과 표시
// (kiosk.js의 flashDeviceSaveStatus와 동일한 패턴).
function flashKioskSaveStatus(success) {
  const el = document.getElementById("kiosk-detail-save-status");
  if (!el) return;
  el.innerText = success ? "저장됨" : "저장 실패";
  el.style.color = success ? "var(--accent-emerald)" : "var(--accent-danger)";
  el.style.opacity = "1";
  clearTimeout(window._kioskSaveStatusTimer);
  window._kioskSaveStatusTimer = setTimeout(() => { el.style.opacity = "0"; }, 1600);
}

async function confirmDeleteKiosk(id) {
  const k = kiosks.find(x => x.id === id);
  if (!k) return;
  if (!(await showConfirmModal(`"${k.device_name || '이름 없는 단말기'}" 키오스크를 삭제하시겠습니까?\n메뉴 배정 등 설정이 모두 사라지며 되돌릴 수 없습니다. (지난 결제 이력은 남습니다)`))) return;

  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("키오스크를 삭제했습니다.");
      // 삭제 버튼은 상세 화면 안에만 있으므로 항상 그 키오스크를 보고 있는 중 - 목록으로
      // 돌아간 뒤 최신 목록을 다시 받아온다.
      closeKioskDetail();
      loadKiosks();
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`삭제 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("confirmDeleteKiosk error:", err);
  }
}

// ============ 메뉴 관리 모달 (전역 메뉴 카탈로그 추가/수정/삭제) ============
// 메뉴 선택 배정 그리드(.kiosk-menu-assign-grid)와 같은 카드형 UI를 재사용하되, 여기서는
// 카드를 눌러도 배정이 토글되지 않고 수정 창이 뜨며(2026-11-08), 카드 우측 상단 휴지통 버튼으로
// 삭제, 마지막 칸 "+" 카드로 추가한다. 추가/수정은 같은 입력 모달(admin-menu-add-modal)을 쓴다.
// 수정은 PUT /api/products/{id}로 메뉴 id를 그대로 두므로 키오스크별 배정·기본 결제 메뉴가 유지되고,
// 지난 결제 내역은 결제 시점 이름/단가 스냅샷(payment_transaction_items)이라 바뀌지 않는다.
function openMenuManageModal() {
  renderMenuManageGrid();
  showModal("admin-menu-manage-modal");
}

function closeMenuManageModal() {
  hideModal("admin-menu-manage-modal");
}

function renderMenuManageGrid() {
  const grid = document.getElementById("admin-menu-manage-grid");
  if (!grid) return;

  grid.innerHTML = products.map(p => `
    <div class="menu-card menu-card-editable" data-product-id="${p.id}" onclick="openMenuEditModal(${p.id})" title="메뉴 수정">
      <button type="button" class="menu-delete-btn" onclick="event.stopPropagation(); deleteMenuItem(${p.id})" title="메뉴 삭제">
        <span data-icon="trash"></span>
      </button>
      <span class="menu-drag-handle" onclick="event.stopPropagation()" title="끌어서 순서 바꾸기">${MENU_DRAG_GRIP_SVG}</span>
      <div>
        <div class="menu-name">${escapeHtml(p.name)}</div>
        ${p.description ? `<div class="menu-desc">${escapeHtml(p.description)}</div>` : ""}
        ${menuPriceLinesHtml(p)}
        ${p.max_quantity ? `<div class="menu-max-qty">최대 ${p.max_quantity}개</div>` : ""}
      </div>
    </div>
  `).join('') + `
    <div class="menu-card menu-card-add" onclick="openMenuAddModal()" title="메뉴 추가">${icon('plus')}</div>
  `;
  hydrateIconPlaceholders(grid);
  grid.querySelectorAll(".menu-drag-handle").forEach(h => h.addEventListener("pointerdown", startMenuDrag));
}

// 메뉴 순서 드래그(2026-12-13) - 카드 오른쪽 아래 손잡이를 끌면 손가락 밑 카드 자리로 옮기고, 놓으면
// PUT /api/products/order로 저장한다(키오스크 메뉴 순서도 이 순서). 손잡이에만 touch-action:none이라 모달 스크롤은 그대로.
const MENU_DRAG_GRIP_SVG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
let _menuDrag = null;

function startMenuDrag(e) {
  const card = e.currentTarget.closest(".menu-card-editable");
  const grid = document.getElementById("admin-menu-manage-grid");
  if (!card || !grid) return;
  e.preventDefault();
  e.stopPropagation();
  const before = [...grid.querySelectorAll(".menu-card-editable")].map(c => c.dataset.productId).join(",");
  _menuDrag = { card, grid, before, pointerId: e.pointerId };
  card.classList.add("is-dragging");
  // 카드를 DOM에서 옮기면 손잡이의 pointer capture가 풀리므로 이동/놓기는 window에서 받는다.
  window.addEventListener("pointermove", moveMenuDrag);
  window.addEventListener("pointerup", endMenuDrag);
  window.addEventListener("pointercancel", endMenuDrag);
}

function moveMenuDrag(e) {
  if (!_menuDrag || e.pointerId !== _menuDrag.pointerId) return;
  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".menu-card-editable");
  const { card, grid } = _menuDrag;
  if (!target || target === card || target.parentElement !== grid) return;
  const cards = [...grid.querySelectorAll(".menu-card-editable")];
  if (cards.indexOf(card) < cards.indexOf(target)) target.after(card);
  else target.before(card);
}

async function endMenuDrag(e) {
  if (!_menuDrag) return;
  if (e.pointerId !== _menuDrag.pointerId) return;
  const { card, grid, before } = _menuDrag;
  _menuDrag = null;
  window.removeEventListener("pointermove", moveMenuDrag);
  window.removeEventListener("pointerup", endMenuDrag);
  window.removeEventListener("pointercancel", endMenuDrag);
  card.classList.remove("is-dragging");
  const ids = [...grid.querySelectorAll(".menu-card-editable")].map(c => Number(c.dataset.productId));
  if (ids.join(",") === before) return;
  try {
    const res = await adminFetch(`${API_BASE}/products/order`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_ids: ids }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showToast("메뉴 순서를 바꿨습니다.");
  } catch (err) {
    console.error("menu reorder error:", err);
    await showAlertModal("순서 저장에 실패했습니다.");
  }
  await loadAdminProducts();
  renderMenuManageGrid();
}

async function deleteMenuItem(productId) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  if (!(await showConfirmModal(`"${p.name}" 메뉴를 삭제하시겠습니까?\n모든 키오스크의 노출 메뉴 배정에서도 함께 제거됩니다.`))) return;

  try {
    const res = await adminFetch(`${API_BASE}/products/${productId}`, { method: "DELETE" });
    if (res.ok) {
      showToast(`"${p.name}" 메뉴를 삭제했습니다.`);
      await loadAdminProducts();
      renderMenuManageGrid();
    } else {
      const data = await res.json().catch(() => ({}));
      await showAlertModal(`삭제 실패: ${data.detail || '오류 발생'}`);
    }
  } catch (err) {
    console.error("deleteMenuItem error:", err);
  }
}

// null이면 추가, 메뉴 id면 그 메뉴 수정 - saveMenuAdd가 이 값으로 POST/PUT을 고른다.
let editingMenuId = null;

function setMenuFormMode(product) {
  editingMenuId = product ? product.id : null;
  document.getElementById("admin-menu-add-title").innerText = product ? "메뉴 수정" : "메뉴 추가";
  document.getElementById("admin-menu-add-submit").innerText = product ? "저장" : "추가";
  const iconEl = document.getElementById("admin-menu-add-icon");
  if (iconEl) {
    iconEl.setAttribute("data-icon", product ? "edit" : "plus");
    iconEl.innerHTML = "";
    hydrateIconPlaceholders(iconEl.parentElement);
  }
  document.getElementById("admin-menu-add-name").value = product ? product.name : "";
  document.getElementById("admin-menu-add-price-general").value = product ? product.price_general : "";
  document.getElementById("admin-menu-add-price-senior").value = product ? product.price_senior : "";
  document.getElementById("admin-menu-add-desc").value = product ? (product.description || "") : "";
  document.getElementById("admin-menu-add-max-qty").value = product && product.max_quantity ? product.max_quantity : "";
}

function openMenuAddModal() {
  setMenuFormMode(null);
  showModal("admin-menu-add-modal");
}

function openMenuEditModal(productId) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  setMenuFormMode(p);
  showModal("admin-menu-add-modal");
}

function closeMenuAddModal() {
  hideModal("admin-menu-add-modal");
}

async function saveMenuAdd(btn) {
  const name = document.getElementById("admin-menu-add-name").value.trim();
  const genPrice = parseInt(document.getElementById("admin-menu-add-price-general").value);
  const senPrice = parseInt(document.getElementById("admin-menu-add-price-senior").value);
  const description = document.getElementById("admin-menu-add-desc").value.trim();
  const maxQtyRaw = document.getElementById("admin-menu-add-max-qty").value.trim();
  const maxQty = maxQtyRaw === "" ? 0 : parseInt(maxQtyRaw);
  if (isNaN(maxQty) || maxQty < 0) {
    await showAlertModal("최대 주문 수량은 1 이상 숫자로 입력하세요(비우면 제한 없음).");
    return;
  }

  if (!name || isNaN(genPrice)) {
    await showAlertModal("메뉴 이름과 일반 가격을 입력하세요.");
    return;
  }
  if (genPrice < 0 || (!isNaN(senPrice) && senPrice < 0)) {
    await showAlertModal("가격은 0원 이상으로 입력하세요.");
    return;
  }
  const editingId = editingMenuId;

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(editingId ? `${API_BASE}/products/${editingId}` : `${API_BASE}/products`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price_general: genPrice,
          price_senior: isNaN(senPrice) ? genPrice : senPrice,
          description,
          max_quantity: maxQty,
        })
      });
      if (res.ok) {
        showToast(editingId ? `"${name}" 메뉴를 수정했습니다.` : `"${name}" 메뉴를 추가했습니다.`);
        closeMenuAddModal();
        await loadAdminProducts();
        renderMenuManageGrid();
      } else {
        const data = await res.json().catch(() => ({}));
        await showAlertModal(`${editingId ? "수정" : "추가"} 실패: ${data.detail || '오류 발생'}`);
      }
    } catch (err) {
      console.error("saveMenuAdd error:", err);
    }
  });
}

// ============ 월페이퍼 콘텐츠 관리 & 키오스크별 설정 (2026-12-15) ============
let screensaverItems = [];
let editingScreensaverItemId = null;
let _screensaverDrag = null;
let _screensaverUploading = false;

async function loadScreensaverItems() {
  try {
    const res = await adminFetch(`${API_BASE}/admin/screensaver/items`);
    if (!res.ok) return;
    screensaverItems = await res.json();
    updateScreensaverSummary();
    const modal = document.getElementById("admin-screensaver-modal");
    if (modal && modal.style.display !== "none") {
      renderScreensaverManageGrid();
    }
    if (selectedKioskId && !document.activeElement?.closest("#kiosk-screensaver-card")) {
      renderKioskDetail();
    }
  } catch (err) {
    console.error("loadScreensaverItems error:", err);
  }
}

function updateScreensaverSummary() {
  const el = document.getElementById("screensaver-count-summary");
  if (!el) return;
  const total = screensaverItems.length;
  const active = screensaverItems.filter(it => it.is_active).length;
  if (total === 0) {
    el.textContent = "등록된 사진·영상이 없습니다. 눌러서 추가하세요.";
  } else {
    el.textContent = `전체 ${total}개 (활성 ${active}개) · 순서/기간 편집`;
  }
}

function openScreensaverModal() {
  renderScreensaverManageGrid();
  showModal("admin-screensaver-modal");
  loadScreensaverItems();
}

function closeScreensaverModal() {
  hideModal("admin-screensaver-modal");
}

function formatBytesCompact(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0}B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

function screensaverItemMetaText(item) {
  const parts = [];
  if (!item.is_active) parts.push("비활성");
  if (item.duration_sec) parts.push(`${item.duration_sec}초`);
  if (item.starts_at || item.ends_at) {
    parts.push(`${item.starts_at || "~"}~${item.ends_at || ""}`);
  }
  parts.push(formatBytesCompact(item.file_size));
  return parts.join(" · ");
}

function renderScreensaverManageGrid() {
  const grid = document.getElementById("admin-screensaver-grid");
  if (!grid) return;

  grid.innerHTML = screensaverItems.map(item => {
    const previewSrc = item.thumb_url || (item.media_type === "image" ? item.media_url : "");
    return `
      <div class="screensaver-item-card ${item.is_active ? "" : "is-inactive"}" data-item-id="${item.id}" onclick="openScreensaverEditModal(${item.id})" title="항목 수정">
        <div class="screensaver-thumb-wrap">
          ${previewSrc
            ? `<img class="screensaver-thumb-img" src="${escapeHtml(previewSrc)}" alt="" loading="lazy">`
            : `<div class="screensaver-thumb-fallback">${item.media_type === "video" ? "VIDEO" : "IMG"}</div>`}
          <span class="screensaver-type-badge">${item.media_type === "video" ? "영상" : "사진"}</span>
          <button type="button" class="screensaver-delete-btn" onclick="event.stopPropagation(); deleteScreensaverItem(${item.id})" title="삭제">
            <span data-icon="trash"></span>
          </button>
        </div>
        <div class="screensaver-item-body">
          <div class="screensaver-item-title">${escapeHtml(item.title)}</div>
          <div class="screensaver-item-meta">${escapeHtml(screensaverItemMetaText(item))}</div>
          <span class="screensaver-drag-handle" onclick="event.stopPropagation()" title="끌어서 순서 바꾸기">${MENU_DRAG_GRIP_SVG}</span>
        </div>
      </div>
    `;
  }).join("") + `
    <button type="button" class="screensaver-card-add" onclick="triggerScreensaverUpload()" title="사진·영상 추가">
      <span style="font-size: 1.6rem; line-height: 1;">${icon("plus")}</span>
      <span>사진·영상 추가</span>
    </button>
  `;
  hydrateIconPlaceholders(grid);
  grid.querySelectorAll(".screensaver-drag-handle").forEach(h => h.addEventListener("pointerdown", startScreensaverDrag));
}

function triggerScreensaverUpload() {
  if (_screensaverUploading) return;
  const input = document.getElementById("screensaver-upload-input");
  if (!input) return;
  input.value = "";
  input.click();
}

function setScreensaverUploadStatus(text) {
  const el = document.getElementById("screensaver-upload-status");
  if (!el) return;
  el.textContent = text || "";
  el.style.display = text ? "block" : "none";
}

function canvasToBlobPromise(canvas, mime, quality) {
  return new Promise(resolve => {
    canvas.toBlob(blob => resolve(blob), mime, quality);
  });
}

async function loadBitmapOrImage(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch (_) { /* 구형 WebView는 HTMLImageElement 폴백 */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function prepareScreensaverImageUpload(file) {
  const source = await loadBitmapOrImage(file);
  const srcW = source.width || source.naturalWidth;
  const srcH = source.height || source.naturalHeight;
  try {
    const maxDim = 1920;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(source, 0, 0, dstW, dstH);

    const outMime = file.type === "image/png" && file.size <= 4 * 1024 * 1024
      ? "image/png"
      : (file.type === "image/webp" ? "image/webp" : "image/jpeg");
    const mainBlob = await canvasToBlobPromise(canvas, outMime, 0.88) || file;

    const thumbScale = Math.min(1, 480 / Math.max(srcW, srcH));
    const tCanvas = document.createElement("canvas");
    tCanvas.width = Math.max(1, Math.round(srcW * thumbScale));
    tCanvas.height = Math.max(1, Math.round(srcH * thumbScale));
    tCanvas.getContext("2d").drawImage(source, 0, 0, tCanvas.width, tCanvas.height);
    const thumbBlob = await canvasToBlobPromise(tCanvas, "image/jpeg", 0.78);

    const ext = outMime === "image/png" ? ".png" : (outMime === "image/webp" ? ".webp" : ".jpg");
    const baseName = (file.name || "image").replace(/\.[^.]+$/, "");
    return {
      file: new File([mainBlob], `${baseName}${ext}`, { type: outMime }),
      thumb: thumbBlob ? new File([thumbBlob], `${baseName}_thumb.jpg`, { type: "image/jpeg" }) : null,
    };
  } finally {
    if (typeof source.close === "function") source.close();
  }
}

function captureScreensaverVideoThumb(file) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let settled = false;
    const finish = (blob) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.removeAttribute("src");
      try { video.load(); } catch (_) {}
      URL.revokeObjectURL(url);
      resolve(blob ? new File([blob], "thumb.jpg", { type: "image/jpeg" }) : null);
    };
    const timer = setTimeout(() => finish(null), 3500);
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.onerror = () => finish(null);
    video.onloadedmetadata = () => {
      const target = Number.isFinite(video.duration) && video.duration > 0 ? Math.min(0.5, video.duration / 3) : 0;
      try { video.currentTime = target; } catch (_) { finish(null); }
    };
    video.onseeked = async () => {
      try {
        const w = video.videoWidth || 480;
        const h = video.videoHeight || 270;
        const scale = Math.min(1, 480 / Math.max(w, h));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        const blob = await canvasToBlobPromise(canvas, "image/jpeg", 0.78);
        finish(blob);
      } catch (_) {
        finish(null);
      }
    };
    video.src = url;
  });
}

async function handleScreensaverFileSelected(input) {
  const files = [...(input?.files || [])];
  if (files.length === 0 || _screensaverUploading) return;
  _screensaverUploading = true;
  let uploaded = 0;
  try {
    for (let i = 0; i < files.length; i++) {
      const raw = files[i];
      const lower = (raw.name || "").toLowerCase();
      const isImg = raw.type.startsWith("image/") || /\.(jpe?g|png|webp)$/.test(lower);
      const isVid = raw.type.startsWith("video/") || /\.(mp4|webm)$/.test(lower);
      if (!isImg && !isVid) {
        await showAlertModal(`"${raw.name}"은(는) 지원하지 않는 형식입니다.\n(JPG, PNG, WebP, MP4, WebM만 가능)`);
        continue;
      }
      if (isImg && raw.size > 20 * 1024 * 1024) {
        await showAlertModal(`"${raw.name}" 이미지가 20MB를 넘습니다.`);
        continue;
      }
      if (isVid && raw.size > 100 * 1024 * 1024) {
        await showAlertModal(`"${raw.name}" 영상이 100MB를 넘습니다.`);
        continue;
      }

      setScreensaverUploadStatus(`(${i + 1}/${files.length}) "${raw.name}" 준비·업로드 중…`);
      const fd = new FormData();
      const defaultTitle = (raw.name || "월페이퍼").replace(/\.[^.]+$/, "").slice(0, 120);
      fd.append("title", defaultTitle);

      if (isImg) {
        try {
          const prepped = await prepareScreensaverImageUpload(raw);
          fd.append("file", prepped.file);
          if (prepped.thumb) fd.append("thumb", prepped.thumb);
        } catch (err) {
          console.warn("image prep fallback:", err);
          fd.append("file", raw);
        }
      } else {
        const thumbFile = await captureScreensaverVideoThumb(raw);
        fd.append("file", raw);
        if (thumbFile) fd.append("thumb", thumbFile);
      }

      const res = await adminFetch(`${API_BASE}/admin/screensaver/items`, {
        method: "POST",
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        await showAlertModal(`"${raw.name}" 업로드 실패: ${err.detail || `HTTP ${res.status}`}`);
        continue;
      }
      uploaded++;
    }
    if (uploaded > 0) {
      showToast(`${uploaded}개 항목을 올렸습니다.`);
      await loadScreensaverItems();
    }
  } catch (err) {
    console.error("screensaver upload error:", err);
    await showAlertModal("업로드 중 오류가 발생했습니다.");
  } finally {
    _screensaverUploading = false;
    setScreensaverUploadStatus("");
    if (input) input.value = "";
  }
}

function startScreensaverDrag(e) {
  const card = e.currentTarget.closest(".screensaver-item-card");
  const grid = document.getElementById("admin-screensaver-grid");
  if (!card || !grid) return;
  e.preventDefault();
  e.stopPropagation();
  const before = [...grid.querySelectorAll(".screensaver-item-card")].map(c => c.dataset.itemId).join(",");
  _screensaverDrag = { card, grid, before, pointerId: e.pointerId };
  card.classList.add("is-dragging");
  window.addEventListener("pointermove", moveScreensaverDrag);
  window.addEventListener("pointerup", endScreensaverDrag);
  window.addEventListener("pointercancel", endScreensaverDrag);
}

function moveScreensaverDrag(e) {
  if (!_screensaverDrag || e.pointerId !== _screensaverDrag.pointerId) return;
  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".screensaver-item-card");
  const { card, grid } = _screensaverDrag;
  if (!target || target === card || target.parentElement !== grid) return;
  const cards = [...grid.querySelectorAll(".screensaver-item-card")];
  if (cards.indexOf(card) < cards.indexOf(target)) target.after(card);
  else target.before(card);
}

async function endScreensaverDrag(e) {
  if (!_screensaverDrag || e.pointerId !== _screensaverDrag.pointerId) return;
  const { card, grid, before } = _screensaverDrag;
  _screensaverDrag = null;
  window.removeEventListener("pointermove", moveScreensaverDrag);
  window.removeEventListener("pointerup", endScreensaverDrag);
  window.removeEventListener("pointercancel", endScreensaverDrag);
  card.classList.remove("is-dragging");
  const ids = [...grid.querySelectorAll(".screensaver-item-card")].map(c => Number(c.dataset.itemId));
  if (ids.join(",") === before) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/screensaver/items/order`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item_ids: ids }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showToast("월페이퍼 순서를 바꿨습니다.");
  } catch (err) {
    console.error("screensaver reorder error:", err);
    await showAlertModal("순서 저장에 실패했습니다.");
  }
  await loadScreensaverItems();
}

function setSwitchToggleUi(el, on) {
  if (!el) return;
  el.classList.toggle("is-on", !!on);
  el.setAttribute("aria-checked", on ? "true" : "false");
}

function openScreensaverEditModal(itemId) {
  const item = screensaverItems.find(x => x.id === itemId);
  if (!item) return;
  editingScreensaverItemId = itemId;
  const prev = document.getElementById("screensaver-edit-preview");
  if (prev) {
    if (item.media_type === "video") {
      prev.innerHTML = `<video src="${escapeHtml(item.media_url)}" ${item.thumb_url ? `poster="${escapeHtml(item.thumb_url)}"` : ""} muted playsinline controls style="max-width: 100%; max-height: 180px;"></video>`;
    } else {
      prev.innerHTML = `<img src="${escapeHtml(item.media_url)}" alt="" style="max-width: 100%; max-height: 180px; object-fit: contain;">`;
    }
  }
  document.getElementById("screensaver-edit-title").value = item.title || "";
  document.getElementById("screensaver-edit-duration").value = item.duration_sec ?? "";
  document.getElementById("screensaver-edit-starts").value = item.starts_at || "";
  document.getElementById("screensaver-edit-ends").value = item.ends_at || "";
  setSwitchToggleUi(document.getElementById("screensaver-edit-active"), item.is_active);
  showModal("admin-screensaver-edit-modal");
}

function closeScreensaverEditModal() {
  editingScreensaverItemId = null;
  const prev = document.getElementById("screensaver-edit-preview");
  if (prev) prev.innerHTML = "";
  hideModal("admin-screensaver-edit-modal");
}

function toggleScreensaverEditActive() {
  const btn = document.getElementById("screensaver-edit-active");
  if (!btn) return;
  setSwitchToggleUi(btn, !btn.classList.contains("is-on"));
}

async function saveScreensaverItemEdit(btn) {
  const itemId = editingScreensaverItemId;
  if (!itemId) return;
  const title = (document.getElementById("screensaver-edit-title")?.value || "").trim();
  if (!title) {
    await showAlertModal("제목을 입력하세요.");
    return;
  }
  const durRaw = (document.getElementById("screensaver-edit-duration")?.value || "").trim();
  let durationSec = null;
  if (durRaw !== "") {
    durationSec = Number(durRaw);
    if (!Number.isInteger(durationSec) || durationSec < 3 || durationSec > 600) {
      await showAlertModal("표시 시간은 3초~600초 사이의 정수로 입력하세요.");
      return;
    }
  }
  const startsAt = (document.getElementById("screensaver-edit-starts")?.value || "").trim() || null;
  const endsAt = (document.getElementById("screensaver-edit-ends")?.value || "").trim() || null;
  if (startsAt && endsAt && startsAt > endsAt) {
    await showAlertModal("종료일은 시작일보다 빠를 수 없습니다.");
    return;
  }
  const isActive = !!document.getElementById("screensaver-edit-active")?.classList.contains("is-on");

  await withButtonLock(btn, async () => {
    try {
      const res = await adminFetch(`${API_BASE}/admin/screensaver/items/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          duration_sec: durationSec,
          is_active: isActive,
          starts_at: startsAt,
          ends_at: endsAt,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        await showAlertModal(`저장 실패: ${err.detail || "오류 발생"}`);
        return;
      }
      showToast("월페이퍼 항목을 저장했습니다.");
      closeScreensaverEditModal();
      await loadScreensaverItems();
    } catch (err) {
      console.error("saveScreensaverItemEdit error:", err);
      await showAlertModal("서버 연결에 실패했습니다.");
    }
  });
}

async function deleteScreensaverItem(itemId) {
  const item = screensaverItems.find(x => x.id === itemId);
  if (!item) return;
  if (!(await showConfirmModal(`"${item.title}" 콘텐츠를 삭제하시겠습니까?\n배정된 키오스크에서도 즉시 제거됩니다.`))) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/screensaver/items/${itemId}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      await showAlertModal(`삭제 실패: ${err.detail || "오류 발생"}`);
      return;
    }
    showToast("콘텐츠를 삭제했습니다.");
    await Promise.all([loadScreensaverItems(), loadKiosks()]);
  } catch (err) {
    console.error("deleteScreensaverItem error:", err);
    await showAlertModal("삭제 중 오류가 발생했습니다.");
  }
}

function renderKioskScreensaverCardHtml(k) {
  const useAll = k.screensaver_item_ids === null || k.screensaver_item_ids === undefined;
  const selectedIds = Array.isArray(k.screensaver_item_ids) ? k.screensaver_item_ids : [];
  const idleSec = k.screensaver_idle_sec ?? 180;
  const slideSec = k.screensaver_slide_sec ?? 10;

  return `
    <div id="kiosk-screensaver-card" class="glass-container" style="padding: 1.5rem; margin-bottom: 1.2rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
        <span style="font-size: 0.85rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.4rem;">
          <span data-icon="photo"></span> 월페이퍼 · 야간 절전
        </span>
        <span id="kiosk-screensaver-save-status" style="font-size: 0.78rem; font-weight: 700; opacity: 0; transition: opacity 0.2s;"></span>
      </div>

      <div class="settings-row" style="margin-bottom: 0.75rem;">
        <span style="font-weight: 600;">월페이퍼 사용</span>
        <div style="margin-left: auto; display: flex; align-items: center; gap: 0.55rem;">
          <button type="button" class="btn-action" style="padding: 0.25rem 0.6rem; min-height: 0; font-size: 0.78rem; flex: none; background: var(--surface-1); color: var(--text-main);" onclick="previewKioskScreensaverCommand(${k.id}, 'screensaver_on')" ${k.is_online ? "" : "disabled"}>즉시 켜기</button>
          <button type="button" id="ks-cfg-enabled" class="switch-toggle ${k.screensaver_enabled ? "is-on" : ""}" role="switch" aria-checked="${k.screensaver_enabled ? "true" : "false"}" onclick="toggleKioskScreensaverEnabled(${k.id})"><span class="switch-knob"></span></button>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; margin-bottom: 0.9rem;">
        <div>
          <label class="form-label" style="font-size: 0.78rem;">대기 시간(초)</label>
          <input type="number" id="ks-cfg-idle-sec" class="form-control" min="15" max="3600" value="${idleSec}" style="margin-bottom: 0;" onchange="saveKioskScreensaverSettings(${k.id})">
        </div>
        <div>
          <label class="form-label" style="font-size: 0.78rem;">전환 간격(초)</label>
          <input type="number" id="ks-cfg-slide-sec" class="form-control" min="3" max="120" value="${slideSec}" style="margin-bottom: 0;" onchange="saveKioskScreensaverSettings(${k.id})">
        </div>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.35rem;">
        <label class="form-label" style="margin-bottom: 0;">표시할 콘텐츠</label>
        <button type="button" class="btn-action" style="padding: 0.2rem 0.55rem; min-height: 0; font-size: 0.75rem; flex: none; background: none; color: var(--accent-cyan);" onclick="openScreensaverModal()">콘텐츠 관리</button>
      </div>
      <div class="seg-control" style="margin-bottom: 0.5rem;">
        <button type="button" class="${useAll ? "is-on" : ""}" onclick="setKioskScreensaverPickMode(${k.id}, true)">전체 사용</button>
        <button type="button" class="${useAll ? "" : "is-on"}" onclick="setKioskScreensaverPickMode(${k.id}, false)">선택한 항목만</button>
      </div>
      ${useAll
        ? `<p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem;">활성화된 월페이퍼 콘텐츠(${screensaverItems.filter(it => it.is_active).length}개)가 자동으로 모두 재생됩니다.</p>`
        : (screensaverItems.length === 0
            ? `<p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 1rem;">등록된 월페이퍼 콘텐츠가 없습니다.</p>`
            : `<div class="screensaver-kiosk-pick-grid" style="margin-bottom: 1rem;">
                ${screensaverItems.map(item => {
                  const picked = selectedIds.includes(item.id);
                  const previewSrc = item.thumb_url || (item.media_type === "image" ? item.media_url : "");
                  return `
                    <button type="button" class="screensaver-pick-card ${picked ? "is-selected" : ""}" onclick="toggleKioskScreensaverItem(${k.id}, ${item.id})">
                      ${previewSrc
                        ? `<img class="screensaver-pick-thumb" src="${escapeHtml(previewSrc)}" alt="" loading="lazy">`
                        : `<div class="screensaver-pick-thumb" style="display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:0.75rem;">${item.media_type === "video" ? "VIDEO" : "IMG"}</div>`}
                      <span class="screensaver-pick-check">${picked ? icon("check") : ""}</span>
                      <div class="screensaver-pick-label">${escapeHtml(item.title)}</div>
                    </button>
                  `;
                }).join("")}
              </div>`)}

      <div style="border-top: 1px solid var(--border-glass); padding-top: 0.9rem;">
        <div class="settings-row" style="margin-bottom: 0.65rem;">
          <span style="font-weight: 600; display: flex; align-items: center; gap: 0.35rem;"><span data-icon="moon"></span> 야간 자동 화면 끄기 (KST)</span>
          <button type="button" id="ks-cfg-night-enabled" class="switch-toggle ${k.night_off_enabled ? "is-on" : ""}" role="switch" aria-checked="${k.night_off_enabled ? "true" : "false"}" style="margin-left: auto;" onclick="toggleKioskNightOff(${k.id})"><span class="switch-knob"></span></button>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem;">
          <div>
            <label class="form-label" style="font-size: 0.78rem;">끄는 시각</label>
            <input type="time" id="ks-cfg-night-start" class="form-control" value="${escapeHtml(k.night_off_start || "22:00")}" style="margin-bottom: 0;" onchange="saveKioskScreensaverSettings(${k.id})">
          </div>
          <div>
            <label class="form-label" style="font-size: 0.78rem;">켜는 시각</label>
            <input type="time" id="ks-cfg-night-end" class="form-control" value="${escapeHtml(k.night_off_end || "07:00")}" style="margin-bottom: 0;" onchange="saveKioskScreensaverSettings(${k.id})">
          </div>
        </div>
        <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.45rem 0 0;">설정된 야간 시간에는 유휴 대기 후 화면이 꺼지며, 켜는 시각이 되면 자동으로 복귀합니다.</p>
      </div>
    </div>
  `;
}

function flashKioskScreensaverStatus(success, text) {
  const el = document.getElementById("kiosk-screensaver-save-status");
  if (!el) return;
  el.textContent = text || (success ? "저장됨" : "저장 실패");
  el.style.color = success ? "var(--accent-emerald)" : "var(--accent-danger)";
  el.style.opacity = "1";
  clearTimeout(window._kioskScreensaverSaveTimer);
  window._kioskScreensaverSaveTimer = setTimeout(() => { el.style.opacity = "0"; }, 1600);
}

async function patchKioskScreensaver(kioskId, payload, { rerender = false } = {}) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      flashKioskScreensaverStatus(false);
      await showAlertModal(err.detail || "설정을 저장하지 못했습니다.");
      return;
    }
    Object.assign(k, payload);
    flashKioskScreensaverStatus(true);
    if (rerender) renderKioskDetail();
  } catch (err) {
    console.error("patchKioskScreensaver error:", err);
    flashKioskScreensaverStatus(false);
  }
}

function toggleKioskScreensaverEnabled(kioskId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  const next = !k.screensaver_enabled;
  setSwitchToggleUi(document.getElementById("ks-cfg-enabled"), next);
  patchKioskScreensaver(kioskId, { screensaver_enabled: next });
}

function toggleKioskNightOff(kioskId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  const next = !k.night_off_enabled;
  setSwitchToggleUi(document.getElementById("ks-cfg-night-enabled"), next);
  patchKioskScreensaver(kioskId, { night_off_enabled: next });
}

function setKioskScreensaverPickMode(kioskId, useAll) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  if (useAll && k.screensaver_item_ids === null) return;
  if (!useAll && Array.isArray(k.screensaver_item_ids)) return;
  const nextIds = useAll ? null : screensaverItems.filter(it => it.is_active).map(it => it.id);
  patchKioskScreensaver(kioskId, { screensaver_item_ids: nextIds }, { rerender: true });
}

function toggleKioskScreensaverItem(kioskId, itemId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  const cur = Array.isArray(k.screensaver_item_ids) ? [...k.screensaver_item_ids] : [];
  const next = cur.includes(itemId) ? cur.filter(id => id !== itemId) : [...cur, itemId];
  patchKioskScreensaver(kioskId, { screensaver_item_ids: next }, { rerender: true });
}

async function saveKioskScreensaverSettings(kioskId) {
  const k = kiosks.find(x => x.id === kioskId);
  if (!k) return;
  const idleRaw = Number(document.getElementById("ks-cfg-idle-sec")?.value);
  const slideRaw = Number(document.getElementById("ks-cfg-slide-sec")?.value);
  const nightStart = (document.getElementById("ks-cfg-night-start")?.value || "22:00").trim();
  const nightEnd = (document.getElementById("ks-cfg-night-end")?.value || "07:00").trim();
  if (!Number.isInteger(idleRaw) || idleRaw < 15 || idleRaw > 3600) {
    await showAlertModal("대기 시간은 15초~3600초 사이의 정수로 입력하세요.");
    renderKioskDetail();
    return;
  }
  if (!Number.isInteger(slideRaw) || slideRaw < 3 || slideRaw > 120) {
    await showAlertModal("전환 간격은 3초~120초 사이의 정수로 입력하세요.");
    renderKioskDetail();
    return;
  }
  await patchKioskScreensaver(kioskId, {
    screensaver_idle_sec: idleRaw,
    screensaver_slide_sec: slideRaw,
    night_off_start: nightStart,
    night_off_end: nightEnd,
  });
}

async function previewKioskScreensaverCommand(kioskId, cmd) {
  try {
    const res = await adminFetch(`${API_BASE}/admin/kiosks/${kioskId}/command`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cmd }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.detail || "명령을 보내지 못했어요.");
      return;
    }
    showToast(cmd === "screensaver_on" ? "월페이퍼 미리보기 신호를 보냈습니다." : "월페이퍼 해제 신호를 보냈습니다.");
  } catch (err) {
    showToast("명령을 보내지 못했어요.");
  }
}
