const API_BASE = "/api";

let userToken = null;
let loggedInUser = null;

// 관리자가 입력한 키오스크명/상품명 등 신뢰할 수 없는 텍스트를 innerHTML에 꽂을 때 XSS를 막는 이스케이프.
function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

// 홈 잔액 카드 숫자(#redesign) - "원" 단위를 숫자보다 가늘게(font-weight 낮춤) 둬서 숫자
// 자체가 더 도드라지게 한다. onLoginSuccess/refreshMyInfo 둘 다 여기로 통일.
function renderUserBalance(amount) {
  const el = document.getElementById("display-user-balance");
  if (!el) return;
  el.innerHTML = `${amount.toLocaleString()}<span class="user-balance-unit">원</span>`;
  // QR 결제 화면의 "결제 가능 잔액"(#pages-b)도 같은 값.
  const qrBal = document.getElementById("user-qr-balance");
  if (qrBal) qrBal.innerHTML = `${amount.toLocaleString()}<small>원</small>`;
  // 충전 대기 상태의 카드 아래 띠도 "현재 잔액/충전 후 잔액"을 보여주므로 같이 갱신(#home-b).
  renderPendingDepositCard();
}

document.addEventListener("DOMContentLoaded", () => {
  const savedToken = localStorage.getItem("user_token");
  if (savedToken) {
    userToken = savedToken;
    restoreSession();
  }
  initUserTheme();
  checkDepositDenyLink();
});

// 상단 고정 바 실제 높이 → --header-h(#redesign) - .admin-shell의 min-height 계산이
// 이 값을 쓴다(style.css, admin.js의 동명 로직과 동일한 이유). 로그인 전엔 헤더가
// display:none이라 0을 재게 되므로, onLoginSuccess가 헤더를 보여준 직후에도 한 번 더
// 불러야 한다(user.js의 onLoginSuccess 참고).
function updateUserHeaderHeightVar() {
  const header = document.getElementById("user-header");
  if (header && header.style.display !== "none") {
    document.documentElement.style.setProperty("--header-h", `${header.getBoundingClientRect().height}px`);
  }
}
window.addEventListener("resize", () => {
  clearTimeout(window._userHeaderResizeTimer);
  window._userHeaderResizeTimer = setTimeout(updateUserHeaderHeightVar, 150);
});

// ============ 화면 테마(시스템/라이트/다크) - kiosk.js와 동일한 패턴 ============
const USER_THEME_KEY = "user_theme_pref";

function setUserTheme(pref) {
  // body에 건다 - 모달들이 .mobile-wrapper의 자식이 아니라 body 바로 아래 형제로 마크업돼
  // 있어서, 래퍼에만 스코프를 걸면 모달 내부가 테마를 안 탄다.
  if (pref === "system") {
    localStorage.removeItem(USER_THEME_KEY);
    document.body.removeAttribute("data-theme");
  } else {
    localStorage.setItem(USER_THEME_KEY, pref);
    document.body.setAttribute("data-theme", pref);
  }
  updateUserThemeButtonsUI(pref);
  updateUserThemeColorMeta();
}

function initUserTheme() {
  updateUserThemeButtonsUI(localStorage.getItem(USER_THEME_KEY) || "system");
  updateUserThemeColorMeta();
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", updateUserThemeColorMeta);
  }
}

function updateUserThemeColorMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  // 홈 화면에 설치된 PWA(WebAPK)에서는 실제 상태바 배경색이 설치 시점 매니페스트의
  // theme_color(검정)로 고정돼 이후 여기서 밝은 값을 줘도 안 바뀌는데, OS는 이 메타
  // 태그 값만 보고 아이콘 밝기(시계/배터리)를 어둡게 골라버려 검정 배경 위 검정
  // 아이콘이 되어 완전히 안 보이는 버그가 생긴다(wifi adb로 실기기 재현/검증 완료,
  // 라이트 테마일 때 admin.html도 동일 증상). 일반 브라우저 탭(주소창 틴트)에서는
  // 실제로 밝은 배경이 되므로 거기서만 라이트 테마를 따라간다.
  const isStandalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  if (isStandalone) {
    meta.setAttribute("content", "#000000");
    return;
  }
  const pref = localStorage.getItem(USER_THEME_KEY) || "system";
  const isLight = pref === "light" || (pref === "system" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches);
  meta.setAttribute("content", isLight ? "#eef1f7" : "#000000");
}

function updateUserThemeButtonsUI(activePref) {
  const buttons = {
    system: document.getElementById("u-theme-system-btn"),
    light: document.getElementById("u-theme-light-btn"),
    dark: document.getElementById("u-theme-dark-btn"),
  };
  Object.entries(buttons).forEach(([pref, btn]) => {
    if (!btn) return;
    btn.classList.toggle("is-on", pref === activePref);
  });
}

// 로그인 토큰이 남아있으면 서버에 다시 확인해 최신 정보로 자동 로그인한다.
// (localStorage에 저장돼 있어 로그아웃 전까지 브라우저 재시작에도 유지된다)
async function restoreSession() {
  try {
    const res = await authFetch(`${API_BASE}/users/me`);
    if (res.ok) {
      loggedInUser = await res.json();
      onLoginSuccess(loggedInUser);
    } else {
      userLogout();
    }
  } catch (err) {
    console.error("Session restore error:", err);
  }
}

// 회원 자기 서비스 API 호출 공통 헬퍼 - Authorization 헤더 자동 부착, 401이면 로그아웃 처리.
async function authFetch(url, options = {}) {
  const headers = Object.assign({}, options.headers || {}, userToken ? { "Authorization": `Bearer ${userToken}` } : {});
  const res = await fetch(url, Object.assign({}, options, { headers }));
  if (res.status === 401) {
    userLogout();
    await showAlertModal("세션이 만료되었습니다. 다시 로그인해 주세요.");
  }
  return res;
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
function showModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; el.classList.add("active"); }
}
function hideModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; el.classList.remove("active"); }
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

// #login-b - 로그인 오류는 알림 모달 대신 입력칸 아래 한 줄로(#login-error).
function showLoginError(message) {
  const el = document.getElementById("login-error");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

function clearLoginError() {
  const el = document.getElementById("login-error");
  if (el && !el.hidden) {
    el.hidden = true;
    el.textContent = "";
  }
}

function toggleLoginPasswordVisibility() {
  const input = document.getElementById("login-password");
  const btn = document.getElementById("login-password-toggle");
  if (!input || !btn) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  btn.textContent = show ? "숨기기" : "보기";
  btn.setAttribute("aria-pressed", String(show));
  btn.setAttribute("aria-label", show ? "비밀번호 숨기기" : "비밀번호 보기");
}

// 로그인은 두 단계(2026-10-25): 휴대폰 번호 → "다음" → 서버(/users/login/check)가 고른 단계로.
// 비밀번호를 정한 회원은 비밀번호 칸이 열리고, 가입 전 활성 회원은 문자 인증(startActivation),
// 없는 번호/비활성/정지는 오류 줄. 비밀번호 칸이 열린 뒤 번호를 고치면 다시 1단계로 돌아간다.
let _loginNeedsPassword = false;

function resetLoginPasswordStep() {
  if (!_loginNeedsPassword) return;
  _loginNeedsPassword = false;
  document.getElementById("login-password-field").style.display = "none";
  document.getElementById("login-password").value = "";
  document.getElementById("login-submit-btn").textContent = "다음";
}

async function userLogin() {
  const phone = document.getElementById("login-phone").value.trim();
  const btn = document.getElementById("login-submit-btn");
  if (!phone) {
    showLoginError("휴대폰 번호를 입력해 주세요.");
    return;
  }
  if (btn.disabled) return;
  clearLoginError();

  if (!_loginNeedsPassword) {
    btn.disabled = true;
    btn.textContent = "확인 중…";
    try {
      const res = await fetch(`${API_BASE}/users/login/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showLoginError(typeof data.detail === "string" ? data.detail : "휴대폰 번호를 확인하지 못했어요.");
        return;
      }
      if (data.next === "verify") {
        startActivation(phone);
        return;
      }
      _loginNeedsPassword = true;
      document.getElementById("login-password-field").style.display = "";
      document.getElementById("login-password").focus();
    } catch (err) {
      console.error("Login check error:", err);
      showLoginError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      btn.disabled = false;
      btn.textContent = _loginNeedsPassword ? "로그인" : "다음";
    }
    return;
  }

  const password = document.getElementById("login-password").value.trim();
  if (!password) {
    showLoginError("비밀번호를 입력해 주세요.");
    return;
  }
  btn.disabled = true;
  btn.textContent = "로그인 중…";
  try {
    const res = await fetch(`${API_BASE}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password })
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 403 && data.detail && data.detail.code === "activation_required") {
      startActivation(phone);
      return;
    }
    if (!res.ok) {
      showLoginError(typeof data.detail === "string" ? data.detail : "휴대폰 번호 또는 비밀번호가 맞지 않아요.");
      return;
    }

    userToken = data.token;
    localStorage.setItem("user_token", userToken);
    loggedInUser = data;
    resetLoginPasswordStep();
    onLoginSuccess(loggedInUser);
  } catch (err) {
    console.error("Login Error:", err);
    showLoginError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
  } finally {
    btn.disabled = false;
    btn.textContent = _loginNeedsPassword ? "로그인" : "다음";
  }
}

// "비밀번호를 잊어버렸어요" - 입력한 번호를 먼저 확인(없는 번호/정지 안내는 로그인과 같게)한 뒤 문자 인증으로.
async function startForgotPassword() {
  const phone = document.getElementById("login-phone").value.trim();
  if (!phone) {
    showLoginError("휴대폰 번호를 먼저 입력해 주세요.");
    document.getElementById("login-phone").focus();
    return;
  }
  clearLoginError();
  try {
    const res = await fetch(`${API_BASE}/users/login/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showLoginError(typeof data.detail === "string" ? data.detail : "휴대폰 번호를 확인하지 못했어요.");
      return;
    }
    startActivation(phone, data.next !== "verify");
  } catch (e) {
    showLoginError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
}

// ============ 앱 계정 활성화(#activation) - 문자 인증번호 → 비밀번호 설정 ============
// 서버 로직은 backend services/account_activation.py. 인증 문자는 관리자 APK가 문자 대기열에서
// 가져가 보내므로 몇 초~20초쯤 걸릴 수 있다 - 상태를 2초마다 확인하다가 실제로 발송된 순간부터
// 1분 카운트다운을 시작한다(유효시간도 서버가 발송 시각부터 잰다).
let _activation = null; // { phone, requestId, token, pollTimer, tickTimer, expiresAt }

function showLoginStep(step) {
  document.getElementById("login-step-login").style.display = step === "login" ? "" : "none";
  document.getElementById("login-step-login-hint").style.display = step === "login" ? "" : "none";
  document.getElementById("login-step-verify").style.display = step === "verify" ? "" : "none";
  document.getElementById("login-step-password").style.display = step === "password" ? "" : "none";
  const sub = document.querySelector(".ig-login-sub");
  if (sub) sub.style.display = step === "login" ? "" : "none";
}

function stopActivationTimers() {
  if (!_activation) return;
  clearInterval(_activation.pollTimer);
  clearInterval(_activation.tickTimer);
  _activation.pollTimer = _activation.tickTimer = null;
}

function showActivationError(message, id = "act-error") {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

function clearActivationError() {
  ["act-error", "act-pw-error"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.hidden = true; el.textContent = ""; }
  });
}

function setActivationTimer(text, warn = false) {
  const el = document.getElementById("act-timer");
  el.textContent = text;
  el.classList.toggle("is-warn", warn);
}

// reset=true: 로그인 화면 "비밀번호를 잊어버렸어요"(2026-12-13) - 비밀번호를 정한 회원도 같은 문자 인증 → 새 비밀번호.
function startActivation(phone, reset = false) {
  stopActivationTimers();
  _activation = { phone, reset, requestId: null, token: null, pollTimer: null, tickTimer: null, expiresAt: 0, sendingSince: 0 };
  document.getElementById("act-pw-title").textContent = reset ? "새 비밀번호 정하기" : "비밀번호 정하기";
  // 서버 응답 전에도 받는 번호가 보이게 - 응답이 실패하면 "-로 보냈어요"처럼 비어 보이던 문제.
  const d = phone.replace(/\D/g, "");
  document.getElementById("act-phone-masked").textContent = d.length === 11 ? `${d.slice(0, 3)}-****-${d.slice(7)}` : phone;
  document.getElementById("act-code").value = "";
  clearActivationError();
  showLoginStep("verify");
  requestActivationCode();
}

async function requestActivationCode() {
  if (!_activation) return;
  stopActivationTimers();
  clearActivationError();
  document.getElementById("act-resend-btn").disabled = true;
  document.getElementById("act-verify-btn").disabled = true;
  setActivationTimer("인증 문자를 보내는 중이에요…");
  try {
    const res = await fetch(`${API_BASE}/users/activation/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _activation.phone, reset: !!_activation.reset }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setActivationTimer("");
      showActivationError(data.detail || "인증 문자를 보내지 못했어요.");
      document.getElementById("act-resend-btn").disabled = false;
      return;
    }
    _activation.requestId = data.request_id;
    _activation.sendingSince = Date.now();
    document.getElementById("act-phone-masked").textContent = data.phone_masked;
    pollActivationStatus();
    _activation.pollTimer = setInterval(pollActivationStatus, 2000);
  } catch (e) {
    setActivationTimer("");
    showActivationError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    document.getElementById("act-resend-btn").disabled = false;
  }
}

async function pollActivationStatus() {
  if (!_activation || !_activation.requestId) return;
  try {
    const res = await fetch(`${API_BASE}/users/activation/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _activation.phone, request_id: _activation.requestId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !_activation) return;
    if (data.state === "sending") {
      // 발송 기기(관리자 앱)가 문자를 가져가는 데 보통 20초 안쪽 - 넘어가면 기다려 달라고 알린다.
      if (Date.now() - _activation.sendingSince > 20000) {
        setActivationTimer("문자 발송이 늦어지고 있어요. 조금만 기다려 주세요…");
      }
      return;
    }
    clearInterval(_activation.pollTimer);
    _activation.pollTimer = null;
    if (data.state === "sent") {
      _activation.expiresAt = Date.now() + data.expires_in * 1000;
      document.getElementById("act-verify-btn").disabled = false;
      document.getElementById("act-code").focus();
      tickActivationTimer();
      _activation.tickTimer = setInterval(tickActivationTimer, 500);
    } else {
      setActivationTimer(data.state === "expired" ? "인증 시간이 지났어요." : "인증 문자를 보내지 못했어요. 다시 받아 주세요.", true);
      document.getElementById("act-resend-btn").disabled = false;
    }
  } catch (e) { /* 다음 폴링에서 재시도 */ }
}

function tickActivationTimer() {
  if (!_activation) return;
  const left = Math.max(0, Math.ceil((_activation.expiresAt - Date.now()) / 1000));
  if (left <= 0) {
    clearInterval(_activation.tickTimer);
    _activation.tickTimer = null;
    setActivationTimer("인증 시간(1분)이 지났어요. 인증번호를 다시 받아 주세요.", true);
    document.getElementById("act-resend-btn").disabled = false;
    document.getElementById("act-verify-btn").disabled = true;
    return;
  }
  setActivationTimer(`남은 시간 0:${String(left).padStart(2, "0")}`, left <= 10);
}

async function submitActivationCode() {
  if (!_activation || !_activation.requestId) return;
  const code = document.getElementById("act-code").value.trim();
  if (code.length !== 6) {
    showActivationError("인증번호 6자리를 입력해 주세요.");
    return;
  }
  const btn = document.getElementById("act-verify-btn");
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/users/activation/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: _activation.phone, request_id: _activation.requestId, code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showActivationError(data.detail || "인증번호를 확인하지 못했어요.");
      // 번호가 틀렸을 뿐이면 다시 입력할 수 있게, 시간이 지났거나 다시 받아야 하면 재요청 버튼을 연다.
      if (/다시 받아/.test(data.detail || "")) document.getElementById("act-resend-btn").disabled = false;
      else btn.disabled = false;
      return;
    }
    stopActivationTimers();
    _activation.token = data.activation_token;
    document.getElementById("act-new-password").value = "";
    document.getElementById("act-new-password2").value = "";
    clearActivationError();
    showLoginStep("password");
    document.getElementById("act-new-password").focus();
  } catch (e) {
    showActivationError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.");
    btn.disabled = false;
  }
}

async function submitActivationPassword() {
  if (!_activation || !_activation.token) return;
  const pw = document.getElementById("act-new-password").value.trim();
  const pw2 = document.getElementById("act-new-password2").value.trim();
  if (pw.length < 4) { showActivationError("비밀번호는 4자 이상으로 정해 주세요.", "act-pw-error"); return; }
  if (pw !== pw2) { showActivationError("두 비밀번호가 서로 달라요. 다시 확인해 주세요.", "act-pw-error"); return; }
  const btn = document.getElementById("act-complete-btn");
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/users/activation/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activation_token: _activation.token, new_password: pw }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showActivationError(data.detail || "비밀번호를 정하지 못했어요.", "act-pw-error");
      return;
    }
    _activation = null;
    showLoginStep("login");
    document.getElementById("login-password").value = "";
    userToken = data.token;
    localStorage.setItem("user_token", userToken);
    loggedInUser = data;
    onLoginSuccess(loggedInUser);
  } catch (e) {
    showActivationError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.", "act-pw-error");
  } finally {
    btn.disabled = false;
  }
}

function cancelActivation() {
  stopActivationTimers();
  _activation = null;
  clearActivationError();
  showLoginStep("login");
}

// ============ 미완료 충전 안내 문자의 "본인 입금 아님" 링크(#deposit-reminder) ============
// /user?deny=<토큰> 으로 들어오면(로그인 여부 무관) 그 입금 내용을 보여주고 확인을 받는다.
function clearDenyParam() {
  const url = new URL(location.href);
  url.searchParams.delete("deny");
  history.replaceState(null, "", url.pathname + url.search + url.hash);
}

async function checkDepositDenyLink() {
  const token = new URLSearchParams(location.search).get("deny");
  if (!token) return;
  try {
    const res = await fetch(`${API_BASE}/deposits/deny/${encodeURIComponent(token)}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      renderDepositDeny("링크 확인", data.detail || "링크가 올바르지 않아요.", null);
    } else {
      renderDepositDenyState(token, data);
    }
  } catch (e) {
    renderDepositDeny("링크 확인", "서버에 연결하지 못했어요. 잠시 후 다시 열어 주세요.", null);
    return;
  }
  showModal("deposit-deny-modal");
}

function renderDepositDenyState(token, data) {
  const when = formatDateTimeKST(data.transaction_at);
  const amount = Number(data.amount).toLocaleString();
  if (data.state === "pending") {
    renderDepositDeny(
      "본인이 입금하지 않았나요?",
      `${when}에 들어온 ${amount}원이 회원님 앞으로 확인돼 있어요.\n본인이 입금한 게 아니라면 알려 주세요. 교회 사무실에서 확인할게요.`,
      token,
    );
  } else if (data.state === "denied") {
    renderDepositDeny("알려 주셔서 고마워요", `${amount}원 입금은 교회 사무실에서 확인할게요.`, null);
  } else {
    renderDepositDeny("이미 처리된 입금이에요", `${amount}원 입금은 이미 충전되었거나 처리가 끝났어요.`, null);
  }
}

function renderDepositDeny(title, message, token) {
  document.getElementById("deny-title").textContent = title;
  document.getElementById("deny-message").textContent = message;
  const actions = document.getElementById("deny-actions");
  if (token) {
    actions.innerHTML = `
      <button class="btn-action" style="background: var(--surface-1); color: var(--text-main);" onclick="closeDepositDeny()">제가 한 게 맞아요</button>
      <button class="btn-action btn-primary" id="deny-confirm-btn">제가 안 했어요</button>`;
    document.getElementById("deny-confirm-btn").onclick = () => confirmDepositDeny(token);
  } else {
    actions.innerHTML = `<button class="btn-action btn-primary" onclick="closeDepositDeny()">확인</button>`;
  }
}

async function confirmDepositDeny(token) {
  const btn = document.getElementById("deny-confirm-btn");
  if (btn) btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/deposits/deny/${encodeURIComponent(token)}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      renderDepositDeny("처리하지 못했어요", data.detail || "잠시 후 다시 시도해 주세요.", null);
      return;
    }
    renderDepositDenyState(token, data);
    if (userToken) loadMyDeposits();
  } catch (e) {
    renderDepositDeny("처리하지 못했어요", "서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.", null);
  }
}

function closeDepositDeny() {
  hideModal("deposit-deny-modal");
  clearDenyParam();
}

// 로그아웃 후에도 서버에 이 기기 구독 행이 남아 있으면 로그아웃한 회원의 충전/결제 알림이 계속
// 이 기기로 온다(공용 기기/계정 전환). 서버 행만 지운다 - 브라우저 구독과 "켜짐" 플래그는 남겨
// 두므로, 같은 회원이 다시 로그인하면 ensurePushSubscriptionFresh()의 동기화가 재등록한다.
// authFetch가 아닌 raw fetch를 쓰는 이유: 401(세션 만료)로 userLogout()이 불린 경우 authFetch를
// 쓰면 다시 401 → userLogout()으로 무한 재귀한다. best-effort라 실패해도 무시.
async function unregisterUserPushOnServer(token) {
  if (!token || !pushSupported()) return;
  try {
    const sub = await getCurrentPushSubscription();
    if (!sub) return;
    await fetch(`${API_BASE}/push/subscribe`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    });
  } catch (err) { /* 무시 */ }
}

function userLogout() {
  forgetQrKeyOnLogout(userToken);
  unregisterUserPushOnServer(userToken);
  _userPushLastSyncAt = 0; // 다시 로그인하면 60초 스로틀 없이 바로 재등록되게
  localStorage.removeItem("user_token");
  userToken = null;
  loggedInUser = null;
  disconnectUserWebSocket();
  resetLoginPasswordStep();
  document.getElementById("user-login-wrapper").style.display = "flex";
  document.getElementById("user-shell").style.display = "none";
  _myDeposits = [];
  renderPendingDepositCard();
  document.getElementById("charge-guide-section").style.display = "none";
  toggleUserPasswordPanel(false);
  switchUserView("home");
  document.getElementById("login-phone").value = "";
  document.getElementById("login-password").value = "";
  clearLoginError();
}

// 마이프로필 "로그아웃" 버튼 전용(#redesign, 사용자 피드백: "로그아웃 버튼은 컨펌 모달이
// 필요해") - 세션 만료(401)/복원 실패 시 자동 로그아웃(위 userLogout() 직접 호출, 두 곳)은
// 사용자 조작이 아니라 확인 없이 바로 처리해야 하므로 그대로 두고, 사람이 직접 누르는
// 경우에만 이 래퍼를 거치게 한다.
async function confirmUserLogout() {
  if (!(await showConfirmModal("로그아웃 하시겠습니까?"))) return;
  userLogout();
}

// ============ 탭 전환(홈/충전/QR결제/이용내역/마이프로필) - admin.js switchAdminView()와 같은 패턴 ============
// 상단 고정 바 제목(#redesign) - USER는 뒤로가기가 필요한 드릴다운 화면이 없는 평면 탭
// 5개뿐이라 ADMIN의 updateAdminHeader와 달리 제목만 갱신하면 된다.
const USER_HEADER_TITLES = {
  home: "소망페이",
  charge: "충전",
  history: "이용 내역",
  qr: "QR 결제",
  profile: "내 정보",
};

function switchUserView(viewName) {
  document.querySelectorAll("#user-shell .admin-view").forEach(el => el.classList.remove("active"));
  const target = document.getElementById(`user-view-${viewName}`);
  if (target) target.classList.add("active");
  document.querySelectorAll("#user-shell .admin-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  const titleEl = document.getElementById("user-header-title");
  if (titleEl && USER_HEADER_TITLES[viewName]) titleEl.innerText = USER_HEADER_TITLES[viewName];
  if (viewName === "profile") refreshPushButtonUI();
  if (viewName === "qr") loadUserQrCard(); // 열 때마다 키 확인 + 시계 맞춤 + 바로 그리기
}

function onLoginSuccess(user) {
  document.getElementById("user-login-wrapper").style.display = "none";
  document.getElementById("user-header").style.display = "grid"; // 로그인 전엔 숨겨둔 상단 고정 바(#redesign)
  updateUserHeaderHeightVar();
  document.getElementById("user-shell").style.display = "flex";
  document.getElementById("charge-guide-section").style.display = "block";

  document.getElementById("display-user-name").innerText = user.name;
  renderUserBalance(user.credit_balance);
  // 마이 프로필 상단 이름+유형 배지 헤더(#redesign) - 홈 카드와 같은 정보, 별도 엘리먼트.
  document.getElementById("profile-display-name").innerText = user.name;
  document.getElementById("display-user-phone").innerText = user.phone || "-"; // #redesign - 비활성 input → 읽기전용 행

  loadChargeGuide();
  loadMyDeposits();
  loadUserQrCard();
  loadUserStatsSummary();
  loadMyFamily();
  connectUserWebSocket();
  ensurePushSubscriptionFresh();
  registerPeriodicPushRefresh();
  // 이 기기에서 처음 로그인하면 가이드 영상 화면을 한 번 띄운다(src/guide-help.js)
  if (window.maybeShowGuideOnFirstLogin) maybeShowGuideOnFirstLogin();
}

// ============ 가족(2026-12-06, backend services/family.py) ============
// 대표자 한 명의 잔액을 가족이 함께 쓴다. 대표자(또는 아직 가족이 없는 회원)는 이름 + 생년월일로 초대 →
// 가족에게 휴대폰이 있으면 그 번호로 인증번호 문자, 대표자가 그 번호를 받아 입력하면 등록. 번호가 없으면 관리자 요청.
let _familyState = null;
let _familyInviteId = null;

const FAMILY_TYPE_LABEL = { SENIOR: "시니어", CHILD: "어린이" };

async function loadMyFamily() {
  try {
    const res = await authFetch(`${API_BASE}/family/me`);
    if (!res.ok) return;
    _familyState = await res.json();
    renderFamilyBox();
  } catch (err) {
    console.error("가족 정보 조회 오류:", err);
  }
}

function familyPersonRow(p, extraHtml = "") {
  const tag = FAMILY_TYPE_LABEL[p.user_type] ? `<span class="family-type-tag">${FAMILY_TYPE_LABEL[p.user_type]}</span>` : "";
  const headTag = p.is_head ? `<span class="family-type-tag">대표</span>` : "";
  return `<div class="user-list-row"><span>${escapeHtml(p.name)}${headTag}${tag}</span>${extraHtml}</div>`;
}

// 연장자가 위로(생년월일 없는 사람은 아래, 같으면 이름순) - 서버도 같은 순서로 주지만 대표자를 섞어 다시 정렬한다.
function sortFamilyByAge(list) {
  return list.slice().sort((a, b) => {
    if (!a.birth_date !== !b.birth_date) return a.birth_date ? -1 : 1;
    if (a.birth_date !== b.birth_date) return a.birth_date < b.birth_date ? -1 : 1;
    return (a.name || "").localeCompare(b.name || "", "ko");
  });
}

const FAMILY_NOTE = `<p class="family-note">등록된 가족은 같은 잔액을 공유하여 사용합니다.<br>처음으로 가족을 등록한 대표자만 추가로 다른 가족을 초대할 수 있습니다.</p>`;

function renderFamilyBox() {
  const box = document.getElementById("user-family-box");
  if (!box || !_familyState) return;
  const st = _familyState;
  const me = loggedInUser || {};
  // 홈 잔액 카드 이름표 - 가족이면 함께 쓰는 잔액이라는 걸 보여준다.
  const label = document.querySelector("#user-card-box .user-card-label");
  if (label) {
    label.innerHTML = st.role === "none"
      ? `<span id="display-user-name">${escapeHtml(me.name || "")}</span>님의 잔액`
      : `<span id="display-user-name">${escapeHtml(st.head ? st.head.name : "")}</span>님 가족 잔액`;
  }
  let html = FAMILY_NOTE;
  if (st.role === "member") {
    const others = [Object.assign({}, st.head, { is_head: true })].concat(st.members.filter(m => m.id !== me.id));
    sortFamilyByAge(others).forEach(m => { html += familyPersonRow(m); });
  } else {
    if (st.role === "head") {
      sortFamilyByAge(st.members).forEach(m => {
        html += familyPersonRow(m, `<button type="button" class="family-row-remove" aria-label="${escapeHtml(m.name)}님 빼기" onclick="removeFamilyMember(${m.id}, '${escapeHtml(m.name).replace(/'/g, "")}')">삭제</button>`);
      });
    }
    (st.pending_invites || []).forEach(inv => {
      const waiting = inv.status === "PENDING_CODE"
        ? `<button type="button" class="family-row-action" onclick="resumeFamilyInvite(${inv.id})">번호 입력</button>`
        : `<span class="user-list-value">관리자 확인 중</span>`;
      html += `<div class="user-list-row"><span>${escapeHtml(inv.name)} <span class="family-pending-tag">대기</span></span>${waiting}<button type="button" class="family-row-action family-row-muted" onclick="cancelFamilyInvite(${inv.id})">취소</button></div>`;
    });
    html += `<button type="button" class="user-list-row user-list-button" onclick="openFamilyInvite()"><span>가족 초대</span><span class="user-list-value user-list-chev" aria-hidden="true">›</span></button>`;
  }
  box.innerHTML = html;
}

function openFamilyInvite() {
  _familyInviteId = null;
  document.getElementById("family-invite-step-form").style.display = "";
  document.getElementById("family-invite-step-code").style.display = "none";
  document.getElementById("family-invite-name").value = "";
  document.getElementById("family-invite-birth").value = "";
  document.getElementById("family-invite-error").innerText = "";
  showModal("family-invite-modal");
}

function closeFamilyInvite() {
  hideModal("family-invite-modal");
  loadMyFamily();
}

function showFamilyCodeStep(message) {
  document.getElementById("family-invite-step-form").style.display = "none";
  document.getElementById("family-invite-step-code").style.display = "";
  document.getElementById("family-invite-code-msg").innerText = message;
  document.getElementById("family-invite-code").value = "";
  document.getElementById("family-invite-code-error").innerText = "";
  showModal("family-invite-modal");
}

async function submitFamilyInvite() {
  const name = document.getElementById("family-invite-name").value.trim();
  const birth = document.getElementById("family-invite-birth").value;
  const err = document.getElementById("family-invite-error");
  if (!name || !birth) { err.innerText = "이름과 생년월일을 모두 적어 주세요."; return; }
  const btn = document.getElementById("family-invite-submit");
  btn.disabled = true;
  try {
    const res = await authFetch(`${API_BASE}/family/invites`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, birth_date: birth }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { err.innerText = typeof data.detail === "string" ? data.detail : "초대하지 못했어요."; return; }
    if (data.kind === "code") {
      _familyInviteId = data.invite_id;
      showFamilyCodeStep(`${data.target_name}님 휴대폰(${data.phone_masked})으로 인증번호를 보냈어요.\n가족에게 받은 6자리 번호를 입력해 주세요. (10분 안에)`);
    } else {
      hideModal("family-invite-modal");
      await showAlertModal(`${name}님 등록 요청을 관리자에게 보냈어요.\n관리자가 확인해 승인하면 가족으로 등록돼요.`, "요청 완료");
      loadMyFamily();
    }
  } finally {
    btn.disabled = false;
  }
}

function resumeFamilyInvite(inviteId) {
  const inv = (_familyState && _familyState.pending_invites || []).find(i => i.id === inviteId);
  _familyInviteId = inviteId;
  showFamilyCodeStep(`${inv ? inv.name : "가족"}님 휴대폰${inv && inv.target_phone_masked ? `(${inv.target_phone_masked})` : ""}으로 보낸 6자리 인증번호를 입력해 주세요.`);
}

async function verifyFamilyInvite() {
  const code = document.getElementById("family-invite-code").value.trim();
  const err = document.getElementById("family-invite-code-error");
  if (!code) { err.innerText = "인증번호를 입력해 주세요."; return; }
  const btn = document.getElementById("family-invite-verify");
  btn.disabled = true;
  try {
    const res = await authFetch(`${API_BASE}/family/invites/${_familyInviteId}/verify`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { err.innerText = typeof data.detail === "string" ? data.detail : "등록하지 못했어요."; return; }
    _familyState = data;
    hideModal("family-invite-modal");
    renderFamilyBox();
    refreshMyInfo();
    await showAlertModal("가족으로 등록했어요. 이제 내 잔액을 함께 써요.", "등록 완료");
  } finally {
    btn.disabled = false;
  }
}

async function cancelFamilyInvite(inviteId) {
  if (!(await showConfirmModal("이 초대를 취소할까요?"))) return;
  const res = await authFetch(`${API_BASE}/family/invites/${inviteId}`, { method: "DELETE" });
  if (res.ok) { _familyState = await res.json(); renderFamilyBox(); }
}

async function removeFamilyMember(memberId, name) {
  if (!(await showConfirmModal(`${name}님을 가족에서 삭제할까요?`))) return;
  const res = await authFetch(`${API_BASE}/family/members/${memberId}`, { method: "DELETE" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { await showAlertModal(typeof data.detail === "string" ? data.detail : "처리하지 못했어요."); return; }
  _familyState = data;
  renderFamilyBox();
}

// ============ 결제 QR - 매번 바뀜(2026-12-07, #dynamic-qr, backend services/dynamic_qr.py) ============
// 고정 QR은 캡처/촬영으로 도용될 수 있어 폐기했다. 로그인한 기기마다 서버에서 비밀키를 한 번 받아 두고
// (localStorage), 30초 칸(step)마다 HMAC-SHA256으로 코드를 계산해 QR을 그린다 - 은행 OTP와 같아 인터넷이
// 끊겨도 계속 바뀐다. 휴대폰 시계 오차는 서버 시각과의 차이(offset)를 저장해 보정한다.
// QR 내용 "SP1.<키 id>.<step>.<코드 10자>". 같은 칸을 여러 번 써도 된다(2026-12-12) - 결제 뒤에도 지금 시각 칸 그대로.
const QR_KEY_STORE = "user_qr_key";
const QR_CLOCK_STORE = "user_qr_clock_offset";
const QR_STEP_MS = 30000;
let _qrKey = null;            // { uid, id, secret }
let _qrShownStep = null;
let _qrDrawing = false;
let _qrOffline = false;
let _userQrDataUrl = null;

function qrClockOffset() { return Number(localStorage.getItem(QR_CLOCK_STORE)) || 0; }
function qrNow() { return Date.now() + qrClockOffset(); }
function syncQrClock(serverTime, sentAt, receivedAt) {
  if (!serverTime) return;
  const offset = Math.round(serverTime - (sentAt + receivedAt) / 2);
  localStorage.setItem(QR_CLOCK_STORE, String(offset));
}

function loadStoredQrKey() {
  try {
    const k = JSON.parse(localStorage.getItem(QR_KEY_STORE) || "null");
    return k && loggedInUser && k.uid === loggedInUser.id ? k : null;
  } catch (e) { return null; }
}

// 로그인 직후/앱 복귀/QR 화면 열 때/서버 신호 때 - 온라인이면 키가 살아 있는지 보고(없거나 폐기됐으면 새로 받음)
// 시계도 맞춘다. 오프라인이면 저장된 키로 그대로 계산한다.

function syncHceKey() {
  try {
    if (window.AndroidInterface && typeof AndroidInterface.storeHceKey === "function") {
      if (_qrKey) AndroidInterface.storeHceKey(_qrKey.id, _qrKey.secret, qrClockOffset());
      else if (typeof AndroidInterface.clearHceKey === "function") AndroidInterface.clearHceKey();
    }
  } catch (e) {}
}

async function loadUserQrCard() {
  _qrKey = loadStoredQrKey();
  try {
    if (_qrKey) {
      const t0 = Date.now();
      const res = await authFetch(`${API_BASE}/users/me/qr-key/${_qrKey.id}`);
      if (res.ok) {
        const d = await res.json();
        syncQrClock(d.server_time, t0, Date.now());
        if (!d.valid) _qrKey = null;
      }
    }
    if (!_qrKey) {
      const t0 = Date.now();
      const res = await authFetch(`${API_BASE}/users/me/qr-key`, { method: "POST" });
      if (res.ok) {
        const d = await res.json();
        syncQrClock(d.server_time, t0, Date.now());
        _qrKey = { uid: loggedInUser.id, id: d.key_id, secret: d.secret };
        localStorage.setItem(QR_KEY_STORE, JSON.stringify(_qrKey));
      }
    }
    _qrOffline = false;
  } catch (err) {
    _qrOffline = true; // 오프라인 - 저장된 키가 있으면 그걸로 계속 그린다
  }
  syncHceKey();
  _qrShownStep = null;
  await tickUserQr(true);
}

// 결제됐다는 신호(WS "qr") - 관리자 "QR 초기화"도 같은 신호라 키만 다시 확인한다. 예전엔 쓴 칸을 못 써서 다음 칸으로
// 앞질러 그렸는데, 그러면 남은 시간 막대가 실제 시각이 따라잡을 때까지 끝에 멈춰 있었다(재사용 허용으로 없앰).
function onQrUsedSignal() {
  loadUserQrCard();
}

function forgetQrKeyOnLogout(token) {
  const k = loadStoredQrKey();
  if (k && token) {
    fetch(`${API_BASE}/users/me/qr-key/${k.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
  }
  localStorage.removeItem(QR_KEY_STORE);
  _qrKey = null;
  syncHceKey(); _qrShownStep = null; _userQrDataUrl = null;
}

function base32(bytes) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, value = 0, out = "";
  for (const b of bytes) {
    value = (value << 8) | b; bits += 8;
    while (bits >= 5) { out += A[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += A[(value << (5 - bits)) & 31];
  return out;
}

const _qrCryptoKeys = {};
async function qrCode(key, step) {
  let ck = _qrCryptoKeys[key.id];
  if (!ck) {
    const raw = new Uint8Array(key.secret.match(/../g).map(h => parseInt(h, 16)));
    ck = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    _qrCryptoKeys[key.id] = ck;
  }
  const sig = await crypto.subtle.sign("HMAC", ck, new TextEncoder().encode(`${key.id}.${step}`));
  return base32(new Uint8Array(sig)).slice(0, 10);
}

function qrDisplayStep() {
  return Math.floor(qrNow() / QR_STEP_MS);
}

// 0.5초마다: 칸이 바뀌었으면 새 QR, 남은 시간 막대 갱신. QR 화면이 안 보이면 아무것도 안 한다.
async function tickUserQr(force = false) {
  if (!force && (document.visibilityState === "hidden" || !document.getElementById("user-view-qr")?.classList.contains("active"))) return;
  const step = qrDisplayStep();
  if (_qrKey && (force || step !== _qrShownStep) && !_qrDrawing) {
    _qrDrawing = true;
    try {
      const code = await qrCode(_qrKey, step);
      const qr = qrcode(0, "M");
      qr.addData(`SP1.${_qrKey.id}.${step}.${code}`);
      qr.make();
      _userQrDataUrl = drawUserQr(qr);
      _qrShownStep = step;
      renderUserQrView();
    } catch (err) {
      console.error("QR 생성 오류:", err);
    } finally {
      _qrDrawing = false;
    }
  } else if (!_qrKey && force) {
    _userQrDataUrl = null;
    renderUserQrView();
  }
  const bar = document.getElementById("user-qr-timer-fill");
  if (bar && _qrShownStep != null) {
    const left = Math.min(QR_STEP_MS, (_qrShownStep + 1) * QR_STEP_MS - qrNow());
    bar.style.width = `${Math.max(0, left / QR_STEP_MS * 100)}%`;
  }
}
setInterval(() => { if (userToken) tickUserQr(); }, 500);

// 키오스크 전면 카메라가 잘 읽게 그린다(2026-10-27): 순백(#fff) 바탕은 휴대폰 화면 밝기에서
// 하얗게 번져 칸 경계가 뭉개지므로 연회색 바탕 + 진한 무늬. 흰 여백(quiet zone) 4칸은 표준
// 그대로 둔다(없으면 모서리 표시를 못 찾음). 색 반전(검은 바탕 흰 무늬)은 다른 리더가 못 읽어서 안 함.
function drawUserQr(qr) {
  const count = qr.getModuleCount();
  const cell = 8;
  const margin = 4;
  const size = (count + margin * 2) * cell;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e9e9ec";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#111";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
    }
  }
  return canvas.toDataURL("image/png");
}

// QR 결제 탭의 내용을 현재 _userQrDataUrl 상태에 맞게 그린다 - 로그인 직후 카드 조회가
// 끝났을 때(loadUserQrCard)와 탭이 아직 로딩 전이었다가 다시 그려야 할 때 모두 이 함수
// 하나로 처리한다.
function renderUserQrView() {
  const img = document.getElementById("user-qr-page-img");
  const empty = document.getElementById("user-qr-page-empty");
  if (!img || !empty) return;
  const head = document.getElementById("user-qr-card-head");
  const guide = document.getElementById("user-qr-guide");
  const nameEl = document.getElementById("user-qr-name");
  const balRow = document.getElementById("user-qr-balance-row");
  if (nameEl && loggedInUser) nameEl.innerText = loggedInUser.name || "";
  if (_userQrDataUrl) {
    img.src = _userQrDataUrl;
    img.style.display = "block";
    empty.style.display = "none";
    if (head) head.style.display = "block";
    if (guide) guide.style.display = "block";
    if (balRow) balRow.style.display = "flex";
  } else {
    img.style.display = "none";
    empty.style.display = "block";
    const emptyMsg = document.getElementById("user-qr-empty-msg");
    if (emptyMsg) emptyMsg.innerText = _qrOffline ? "QR을 처음 만들려면 인터넷 연결이 필요해요." : "QR을 불러오지 못했어요. 잠시 후 다시 열어 주세요.";
    if (head) head.style.display = "none";
    if (guide) guide.style.display = "none";
    if (balRow) balRow.style.display = "none";
  }
}

// ============ 푸시 알림 구독 ============
// 서비스워커의 PushManager를 통해 구독하고, 서버(app/services/push.py)가 이후
// 잔액이 바뀌는 시점(입금 확인/충전 완료)에 이 구독으로 알림을 보낸다.
function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window;
}

// 네이티브 앱(AndroidInterface 있음)이나 홈 화면에 설치된 PWA(display-mode: standalone)에서만
// true. 일반 브라우저 탭은 설치된 PWA와 완전히 같은 origin+scope의 서비스워커/푸시 구독을
// 공유해서, 한쪽에서 알림을 켜고 끄면 다른 쪽 구독까지 같이 흔들리는 충돌이 있었다 - 그래서
// 일반 브라우저 탭에서는 푸시 알림 UI 자체를 숨겨 애초에 두 곳에서 켤 수 없게 한다.
function isInstalledUserAppContext() {
  if (window.AndroidInterface) return true;
  if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
  if (window.navigator.standalone === true) return true; // iOS Safari 홈 화면 추가
  return false;
}

// 사용자가 "켜짐"으로 선택했다는 의도를 저장해두는 키. 실제 구독 여부(getSubscription())만
// 믿으면, 브라우저/푸시서비스가 백그라운드에서 조용히 구독을 만료시켰을 때(디바이스가 오래
// 꺼져있었거나 등) 다시 켜기 전까지 알림이 안 오는데도 사용자는 알 방법이 없다 - 이 의도
// 플래그가 켜져 있는 동안은 로그인/화면복귀 시마다 ensurePushSubscriptionFresh()가 조용히
// 재구독을 시도해서 만료를 스스로 복구한다.
const USER_PUSH_ENABLED_KEY = "user_push_enabled";

// VAPID 공개키를 서비스워커가 요구하는 Uint8Array 형태로 변환 (표준 스니펫).
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

// 푸시 단계마다 시간 제한(2026-11-19, 삼성 인터넷 PWA에서 알림 켜기가 "처리 중…"에 멈춤 제보). 서비스워커 준비
// (navigator.serviceWorker.ready), 권한 요청, pushManager.subscribe 중 하나가 영영 응답하지 않으면 그 await에서
// 멈춰 버튼이 안 풀렸다. 이제 단계별로 끊고 어느 단계였는지 문구로 알려준다(실기기 원인 확인용).
function pushStepTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label)), ms); }),
  ]).finally(() => clearTimeout(timer));
}

// 켜기/끄기 중 어느 단계인지 상태 줄에 보여 준다(2026-12-08, 삼성 인터넷에서 "처리 중…"에 멈춤 재제보 - 서버엔 요청이 안 옴).
let _pushStepVisible = false;
function setPushStep(text) {
  if (!_pushStepVisible) return;
  const status = document.getElementById("u-push-status");
  if (status) status.innerText = text;
}
function isSamsungInternet() { return /SamsungBrowser/i.test(navigator.userAgent); }
const SAMSUNG_PUSH_HELP = "\n\n삼성 인터넷에서는 알림이 잘 안 켜지는 경우가 있어요.\n" +
  "① 휴대폰 설정 → 애플리케이션 → 삼성 인터넷 → 알림 허용\n" +
  "② 삼성 인터넷 → 설정 → 사이트 및 다운로드 → 알림에서 소망페이 허용\n" +
  "그래도 안 되면 Chrome에서 소망페이를 열어 앱을 설치해 주세요.";

async function getPushRegistration() {
  let reg = null;
  setPushStep("서비스워커 확인 중…");
  try { reg = await pushStepTimeout(navigator.serviceWorker.getRegistration("/user"), 5000, "서비스워커 조회 응답 없음"); } catch (e) { /* 아래에서 등록 */ }
  if (!reg) {
    // 처음 열 때 load 이벤트 등록이 실패/누락됐을 수 있어 여기서 다시 등록한다.
    setPushStep("서비스워커 등록 중…");
    await pushStepTimeout(navigator.serviceWorker.register("/sw.js", { scope: "/user" }), 10000, "서비스워커 등록 응답 없음");
  }
  return pushStepTimeout(navigator.serviceWorker.ready, 10000, "서비스워커 준비 응답 없음");
}

async function getCurrentPushSubscription() {
  if (!pushSupported()) return null;
  const reg = await getPushRegistration();
  return pushStepTimeout(reg.pushManager.getSubscription(), 8000, "푸시 구독 조회 응답 없음");
}

async function refreshPushButtonUI() {
  // #pages-b - u-push-section은 이제 "설정" 그룹 안의 한 행(.user-list-row, flex)이라 보일 땐
  // 인라인 display를 비워 CSS 값(flex)으로 되돌린다("block"으로 박으면 가로 정렬이 깨진다).
  const section = document.getElementById("u-push-section");
  if (!isInstalledUserAppContext()) {
    if (section) section.style.display = "none";
    return;
  }
  if (section) section.style.display = "";

  // 화면을 열 때마다 먼저 자가복구를 한 번 시도한다 - 구독이 이미 살아있으면 스로틀에 걸려
  // 즉시 반환되니 비용이 없고, 뭔가로 인해 끊겨 있었다면(새로고침/버전업 등) 여기서 바로
  // 복구되어 "꺼짐"으로 보이는 채 방치되지 않는다. ensurePushSubscriptionFresh()가 이미
  // 진행 중이던 갱신과도 중복 실행 없이 합쳐진다.
  try { await ensurePushSubscriptionFresh(); } catch (e) { console.error("푸시 자가복구 오류:", e); }

  const btn = document.getElementById("u-push-toggle-btn");
  const status = document.getElementById("u-push-status");
  if (!btn) return;
  if (!pushSupported()) {
    btn.disabled = true;
    btn.classList.remove("is-on");
    btn.setAttribute("aria-checked", "false");
    if (status) status.innerText = "미지원 브라우저";
    return;
  }
  let sub = null;
  try {
    sub = await getCurrentPushSubscription();
  } catch (e) {
    // 단계 시간 초과 등 - 버튼은 풀어 주고 무엇이 막혔는지만 남긴다(다시 누르면 재시도).
    console.error("푸시 상태 조회 오류:", e);
    btn.disabled = false;
    btn.classList.remove("is-on");
    btn.setAttribute("aria-checked", "false");
    if (status) status.innerText = e && e.message ? e.message : "확인 실패";
    return;
  }
  btn.disabled = false;
  if (status) status.innerText = "";
  btn.classList.toggle("is-on", !!sub);
  btn.setAttribute("aria-checked", sub ? "true" : "false");
}

async function togglePushNotifications() {
  const btn = document.getElementById("u-push-toggle-btn");
  const status = document.getElementById("u-push-status");
  if (btn) btn.disabled = true;
  if (status) status.innerText = "처리 중…";
  _pushStepVisible = true;
  try {
    const sub = await getCurrentPushSubscription();
    if (sub) {
      await unsubscribeFromPush(sub);
    } else {
      await subscribeToPush();
    }
  } catch (err) {
    // subscribeToPush/unsubscribeFromPush 내부에서 이미 처리 못한 예기치 못한 예외 방지용 - 여기서
    // 놓치면 버튼이 "처리 중..."에 멈춘 채로 남아 클릭해도 아무 반응 없는 것처럼 보이게 된다.
    console.error("푸시 알림 토글 오류:", err);
    await showAlertModal(`푸시 알림 처리 중 오류가 발생했습니다.\n(${err && err.message ? err.message : err})` + (isSamsungInternet() ? SAMSUNG_PUSH_HELP : ""));
  }
  _pushStepVisible = false;
  refreshPushButtonUI();
}

// 콜백형/프라미스형 둘 다 받는다(일부 삼성 인터넷은 한쪽만 응답).
function requestNotificationPermission() {
  return new Promise((resolve) => {
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    try {
      const p = Notification.requestPermission(fin);
      if (p && typeof p.then === "function") p.then(fin, () => fin(Notification.permission));
    } catch (e) { fin(Notification.permission); }
  });
}

async function subscribeToPush() {
  if (!pushSupported()) {
    await showAlertModal("이 브라우저는 푸시 알림을 지원하지 않습니다.");
    return;
  }
  // 브라우저에서 이미 한 번 "차단"을 눌렀으면 requestPermission()이 브라우저 UI 없이 조용히
  // "denied"만 반환한다 - 이 경우를 구분해서 안내해야 사용자가 "눌러도 반응 없음"으로 오해하지 않는다.
  // 삼성 인터넷으로 설치한 앱은 알림 권한 창을 못 띄우고 구독도 응답이 없다(2026-12-08 실기기 - 권한 요청·subscribe 둘 다
  // 무응답). 기다리게 하지 말고 바로 Chrome으로 열어 거기서 켜게 한다(이미 허용돼 있으면 그대로 시도).
  if (isSamsungInternet() && window.Notification && Notification.permission !== "granted" && window.openSomangInChrome) {
    const go = await showConfirmModal(
      "삼성 인터넷 앱에서는 알림을 켤 수 없어요.\nChrome으로 열어서 알림을 켤까요?\n\nChrome에서 로그인한 뒤 '홈 화면에 앱 설치'로 설치하면 그 앱으로 알림을 받아요.",
      "Chrome으로 열기");
    if (go) window.openSomangInChrome();
    return;
  }
  if (Notification.permission === "denied") {
    await showAlertModal(isSamsungInternet() ? "알림이 차단되어 있어요." + SAMSUNG_PUSH_HELP : "알림이 차단되어 있습니다. 브라우저 주소창 왼쪽 아이콘(사이트 설정)에서 알림 권한을 허용으로 바꾼 뒤 다시 시도해주세요.");
    return;
  }
  try {
    let permission;
    try {
      setPushStep("알림 권한 묻는 중…");
      permission = await pushStepTimeout(requestNotificationPermission(), 15000, "알림 권한 창 응답 없음");
    } catch (e) {
      // 삼성 인터넷 PWA는 권한 창을 안 띄우고 응답도 안 하는 경우가 있다(2026-12-08 실기기). 권한 요청 없이
      // pushManager.subscribe를 바로 불러 본다 - 그쪽이 권한 창을 띄우거나(이미 허용이면) 바로 구독된다.
      permission = "timeout";
    }
    if (permission !== "granted" && permission !== "timeout") {
      await showAlertModal("알림 권한이 허용되지 않았습니다. 다시 켜기를 눌러 권한을 허용해주세요." + (isSamsungInternet() && permission === "denied" ? SAMSUNG_PUSH_HELP : ""));
      return;
    }
    setPushStep("서버 연결 중…");
    const keyRes = await pushStepTimeout(fetch(`${API_BASE}/push/vapid-public-key`), 15000, "서버 응답 없음(공개키)");
    if (!keyRes.ok) throw new Error(`vapid-public-key ${keyRes.status}`);
    const { publicKey } = await keyRes.json();
    if (!publicKey) throw new Error("서버에 VAPID 공개키가 설정되어 있지 않습니다.");
    const reg = await getPushRegistration();
    setPushStep(permission === "timeout" ? "권한 창 없이 다시 시도 중…" : "알림 서비스 등록 중…");
    const sub = await pushStepTimeout(reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    }), 20000, "푸시 서비스 응답 없음").catch(async (e) => {
      if (permission !== "timeout") throw e;
      throw new Error(`알림 권한 창이 뜨지 않았어요 - ${e && e.message ? e.message : e}`);
    });
    setPushStep("서버에 저장 중…");
    const subJson = sub.toJSON();
    const res = await pushStepTimeout(authFetch(`${API_BASE}/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subJson.endpoint, keys: subJson.keys }),
    }), 15000, "서버 응답 없음(구독 등록)");
    if (!res.ok) throw new Error(`push/subscribe ${res.status}`);
    localStorage.setItem(USER_PUSH_ENABLED_KEY, "true");
  } catch (err) {
    console.error("푸시 구독 오류:", err);
    await showAlertModal(`푸시 알림 등록에 실패했습니다.\n(${err && err.message ? err.message : err})` + (isSamsungInternet() ? SAMSUNG_PUSH_HELP : ""));
  }
}

async function unsubscribeFromPush(sub) {
  localStorage.removeItem(USER_PUSH_ENABLED_KEY);
  try {
    await pushStepTimeout(authFetch(`${API_BASE}/push/subscribe`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint }),
    }), 15000, "서버 응답 없음(구독 해지)").catch((e) => console.error(e));
    await pushStepTimeout(sub.unsubscribe(), 10000, "푸시 구독 해지 응답 없음");
  } catch (err) {
    console.error("푸시 구독 해지 오류:", err);
  }
}

// getSubscription()이 뭔가를 돌려준다고 해서 실제로 유효한 건 아니다 - 푸시 서비스(FCM 등)가
// 서버 쪽에서 조용히 구독을 만료시켜도 브라우저는 실제 발송이 실패하기 전까진 이를 스스로
// 알아채지 못하고 죽은 구독 객체를 계속 "있음"으로 돌려준다. subscribe()를 다시 불러도
// applicationServerKey가 같으면 스펙상 기존 구독을 그대로 반환할 뿐이라 이것만으로는
// 갱신되지 않으므로, 먼저 해지한 뒤 다시 구독해 강제로 새 유효한 구독을 받아온다.
const USER_PUSH_REFRESH_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6시간 - 매 화면복귀마다 돌릴 필요는 없음
const USER_PUSH_LAST_REFRESH_KEY = "user_push_last_refresh_at";

// onLoginSuccess와 userRealtime의 onResume(pageshow/visibilitychange/online)이 첫 로드 시
// 거의 동시에 발화해서 ensurePushSubscriptionFresh()가 겹쳐 호출될 수 있다 - 스로틀 체크가
// "읽고 나중에 쓰는" 방식이라 두 호출 다 통과해버리면 해지→재구독이 동시에 두 번 돌면서
// 서로 경쟁하게 되고(한쪽이 해지한 직후를 다른 쪽이 "구독 없음"으로 잘못 보는 등), 실제로
// 이 때문에 구독이 일시적으로 완전히 사라지거나 중복 행이 쌓이는 게 확인됨. 진행 중인
// 실행이 있으면 새로 시작하지 않고 그 결과를 그대로 기다리게 해서 항상 한 번에 하나만 돈다.
let _userPushRefreshInFlight = null;

// admin.js의 syncAdminPushSubscriptionToServer와 동일 - 토글은 브라우저 구독만 보고 켜지므로 서버
// DB에서 행이 사라지면 "켜짐"인 채 알림만 안 온다. 현재 구독을 서버에 upsert 해서 맞춘다.
const USER_PUSH_SYNC_MIN_GAP_MS = 60 * 1000;
let _userPushLastSyncAt = 0;
async function syncUserPushSubscriptionToServer(sub) {
  if (Date.now() - _userPushLastSyncAt < USER_PUSH_SYNC_MIN_GAP_MS) return;
  try {
    const subJson = sub.toJSON();
    const res = await authFetch(`${API_BASE}/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subJson.endpoint, keys: subJson.keys }),
    });
    if (res.ok) _userPushLastSyncAt = Date.now();
  } catch (err) {
    console.error("푸시 서버 동기화 오류:", err);
  }
}

// 로그인 직후/화면 복귀(resume) 시마다 호출.
function ensurePushSubscriptionFresh() {
  if (!_userPushRefreshInFlight) {
    _userPushRefreshInFlight = _doEnsurePushSubscriptionFresh().finally(() => {
      _userPushRefreshInFlight = null;
    });
  }
  return _userPushRefreshInFlight;
}

async function _doEnsurePushSubscriptionFresh() {
  if (!isInstalledUserAppContext() || !pushSupported()) return;
  if (Notification.permission !== "granted") return;
  // USER_PUSH_ENABLED_KEY는 이번 변경으로 새로 생긴 플래그라 예전부터 켜둔 사용자는 저장된
  // 적이 없다 - 그런 기존 사용자도 놓치지 않도록 "지금 브라우저에 남아있는 구독"도 켜짐
  // 의도로 간주한다.
  let existingSub = null;
  try { existingSub = await getCurrentPushSubscription(); } catch (e) { console.error(e); return; }
  if (localStorage.getItem(USER_PUSH_ENABLED_KEY) !== "true" && !existingSub) return;

  // 스로틀은 "이미 살아있는 구독을 굳이 자주 갈아치우지 않기" 위한 것이지, 구독 자체가
  // 통째로 없는 상태(브라우저가 조용히 만료시켰거나, 이전 재구독 도중 새로고침 등으로
  // 끊긴 경우)까지 6시간 동안 방치하라는 뜻이 아니다 - existingSub가 없으면 즉시 재시도한다.
  const lastRefresh = Number(localStorage.getItem(USER_PUSH_LAST_REFRESH_KEY) || 0);
  if (existingSub && Date.now() - lastRefresh < USER_PUSH_REFRESH_INTERVAL_MS) {
    // 갈아치울 시점은 아니어도 서버가 이 endpoint를 아직 갖고 있는지는 매번 보장한다.
    if (userToken) await syncUserPushSubscriptionToServer(existingSub);
    return;
  }

  try {
    const oldEndpoint = existingSub ? existingSub.endpoint : null;
    if (existingSub) await pushStepTimeout(existingSub.unsubscribe(), 10000, "푸시 구독 해지 응답 없음");
    const keyRes = await pushStepTimeout(fetch(`${API_BASE}/push/vapid-public-key`), 15000, "서버 응답 없음(공개키)");
    if (!keyRes.ok) return;
    const { publicKey } = await keyRes.json();
    if (!publicKey) return;
    const reg = await getPushRegistration();
    const sub = await pushStepTimeout(reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    }), 20000, "푸시 서비스 응답 없음");
    const subJson = sub.toJSON();
    // 등록 실패를 조용히 넘기면 브라우저만 새 구독이고 서버는 비게 된다 - 실패하면 예외로 던져
    // LAST_REFRESH를 갱신하지 않아, 다음 화면 복귀 때 위의 sync 경로가 다시 등록을 시도한다.
    const postRes = await authFetch(`${API_BASE}/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subJson.endpoint, keys: subJson.keys }),
    });
    if (!postRes.ok) throw new Error(`push subscribe ${postRes.status}`);
    _userPushLastSyncAt = Date.now();
    if (oldEndpoint && oldEndpoint !== subJson.endpoint) {
      // 옛 구독 행이 만료된 채로 DB에 남아있지 않도록 정리 - 실패해도 어차피 다음 발송
      // 실패(404/410) 시 서버가 알아서 지우므로 best-effort로만 시도한다.
      authFetch(`${API_BASE}/push/subscribe`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: oldEndpoint }),
      }).catch(() => {});
    }
    localStorage.setItem(USER_PUSH_ENABLED_KEY, "true");
    localStorage.setItem(USER_PUSH_LAST_REFRESH_KEY, String(Date.now()));
  } catch (err) {
    console.error("푸시 구독 갱신 오류:", err);
  }
}

// 지원 브라우저(설치된 PWA + 사이트 참여도 조건 충족 시)에서는 앱을 아예 안 열어도 브라우저가
// 알아서 주기적으로 sw.js를 깨워 구독을 갱신해준다(sw.js의 periodicsync 핸들러 참고). 미지원
// 브라우저/조건 미충족이면 조용히 무시되는 best-effort라 실패해도 문제 삼지 않는다.
async function registerPeriodicPushRefresh() {
  if (!isInstalledUserAppContext() || !pushSupported()) return;
  try {
    const reg = await getPushRegistration();
    if (!("periodicSync" in reg)) return;
    const status = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (status.state !== "granted") return;
    await reg.periodicSync.register("push-subscription-refresh", {
      minInterval: 12 * 60 * 60 * 1000, // 12시간 - 실제 주기는 브라우저가 기기 상태 보고 늘릴 수 있음
    });
  } catch (err) {
    console.error("Periodic Background Sync 등록 실패(미지원이거나 조건 미충족):", err);
  }
}

// ============ 실시간 갱신 (WebSocket) ============
// 관리자가 대신 충전해주거나, 계좌이체가 뒤늦게 매칭되거나, 키오스크에서 결제하는 등
// 다른 경로로 내 잔액/신청 상태가 바뀌면 새로고침 없이 반영한다.
// 재연결/화면복귀(resume) 로직 자체는 src/ws-client.js에 공유돼 있고(admin.js/kiosk.js와
// 동일), 여기서는 user 전용 설정(URL/인증 상태/메시지 처리/강제 재조회)만 주입한다.
const userRealtime = createRealtimeClient({
  buildUrl: () => {
    if (!userToken) return null;
    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${location.host}/ws/user?token=${encodeURIComponent(userToken)}`;
  },
  shouldReconnect: () => !!userToken, // 로그아웃으로 인한 정상 종료면 재연결 안 함
  onMessage: (data) => {
    if (data.type !== "refresh") return;
    if ((data.scopes || []).includes("me")) {
      refreshMyInfo();
      loadMyDeposits();
      loadUserStatsSummary();
    }
    if ((data.scopes || []).includes("family")) loadMyFamily();
    if ((data.scopes || []).includes("qr")) onQrUsedSignal();
  },
  onResume: () => {
    loadUserQrCard();
    refreshMyInfo();
    loadMyFamily();
    loadMyDeposits();
    loadUserStatsSummary();
    ensurePushSubscriptionFresh();
  },
});

// 이미 열려 있는 탭에서 푸시 알림을 누르면 sw.js가 포커스와 함께 이 메시지를 보낸다 -
// 다른 탭에 가 있어도 홈(잔액 카드)으로 돌아오고, 알림 내용(입금 확인 등)이 바로 보이게
// 최신 상태로 다시 불러온다(#home-b).
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    const data = event.data || {};
    if (data.type !== "user-notification-open" || !userToken) return;
    switchUserView(data.view || "home");
    refreshMyInfo();
    loadMyDeposits();
    loadUserStatsSummary();
  });
}

function connectUserWebSocket() { userRealtime.connect(); }
function disconnectUserWebSocket() { userRealtime.disconnect(); }

async function refreshMyInfo() {
  const res = await authFetch(`${API_BASE}/users/me`);
  if (res.ok) {
    loggedInUser = await res.json();
    renderUserBalance(loggedInUser.credit_balance);
  }
}

// ============ 계좌이체 충전 안내 & 확인된 입금 내역 ============

// 클립보드에 복사할 문구 - "{은행명} {계좌번호}" 형태로 복사되게 해달라는 요청(#17)에 맞춰
// 표시용 텍스트("(예금주: ...)" 포함)와 별개로 은행명+계좌번호만 담아둔다.
let _chargeGuideAccountCopyText = "";

async function loadChargeGuide() {
  try {
    const res = await authFetch(`${API_BASE}/settings/charge-guide`);
    if (!res.ok) return;
    const guide = await res.json();
    // 표시/복사 문구 모두 "NH농협"처럼 통신사/제휴 접두어가 붙은 은행명이어도 접두어를
    // 떼고 "농협 <번호>"만 쓴다(#33) - 예금주는 라벨 없이 괄호 안에만 표기.
    const displayBankName = guide.bank_name.replace(/^NH\s*/, "");
    // #pages-b - 은행/번호/예금주를 각각 따로 보여준다(번호만 크게).
    document.getElementById("charge-guide-bank").innerText = displayBankName;
    document.getElementById("charge-guide-account").innerText = guide.account_number;
    document.getElementById("charge-guide-holder").innerText = guide.account_holder;
    document.getElementById("charge-guide-depositor-name").innerText = guide.depositor_name;
    _chargeGuideAccountCopyText = `${displayBankName} ${guide.account_number}`;
  } catch (err) {
    console.error("loadChargeGuide error:", err);
  }
}

async function copyAccountNumber(btn) {
  if (!_chargeGuideAccountCopyText) return;
  try {
    await navigator.clipboard.writeText(_chargeGuideAccountCopyText);
  } catch (err) {
    console.error("copyAccountNumber error:", err);
    return;
  }
  // #pages-b - 복사 아이콘 대신 버튼 문구로 결과를 알린다.
  const label = "계좌번호 복사";
  btn.textContent = "복사했어요";
  btn.classList.add("is-done");
  clearTimeout(btn._resetTimer);
  btn._resetTimer = setTimeout(() => {
    btn.textContent = label;
    btn.classList.remove("is-done");
  }, 1500);
}

let _myDeposits = [];

// 회원 본인 이름으로 자동 매칭된 입금 내역(대기 중인 것 포함) - 대기중(PENDING) 카드용으로만
// 쓰인다. 지난 이용내역은 /api/history/me(백엔드가 계좌이체/결제/관리자충전을 통일된 형태로
// 병합해서 커서 페이지네이션으로 내려줌 - app/services/history.py)를 스크롤 시 이어서
// 불러온다(#history) - admin 회원상세(admin.js)와 완전히 같은 API/로직을 쓰므로 두 화면이
// 서로 다른 이력을 보여주는 일이 구조적으로 없다.
async function loadMyDeposits() {
  try {
    const depRes = await authFetch(`${API_BASE}/bank-transactions/me`);
    _myDeposits = depRes.ok ? await depRes.json() : [];
    renderPendingDepositCard();
  } catch (err) {
    console.error("loadMyDeposits error:", err);
  }
  setupHistoryInfiniteScroll();
  loadMoreHistory(true);
  loadRecentHistory();
}

// 홈 "최근 이용"(#home-b) - 이용 내역 탭과 같은 API/렌더러로 최근 3건만. 날짜 구분선도
// 탭과 똑같이 찍힌다(dateState를 매번 새로 넘김).
async function loadRecentHistory() {
  const box = document.getElementById("user-recent-list");
  if (!box) return;
  try {
    const res = await authFetch(`${API_BASE}/history/me?limit=3`);
    if (!res.ok) return;
    const data = await res.json();
    const dateState = { last: null };
    box.innerHTML = data.items.length === 0
      ? historyEmptyStateHtml("아직 이용 내역이 없습니다.")
      : data.items.map((item) => historyItemHtml(item, dateState)).join("");
  } catch (err) {
    console.error("loadRecentHistory error:", err);
  }
}

// ============ 홈 화면 이번 달 요약(#home-b) ============
// 예전엔 어드민 홈의 기간 통계(오늘/이번달 토글 + 타일 2장)를 그대로 이식했는데, 회원 홈에선
// 공간 대비 정보가 적어(오늘 충전 0원 타일 등) 이번 달 충전/사용 한 줄로 줄였다.
let _lastUserStats = null;

function renderUserHomeMonthStats() {
  if (!_lastUserStats) return;
  const month = _lastUserStats.this_month;
  document.getElementById("user-stat-month-deposit").innerHTML = `${Number(month.deposit_amount).toLocaleString()}<small>원</small>`;
  document.getElementById("user-stat-month-payment").innerHTML = `${Number(month.payment_amount).toLocaleString()}<small>원</small>`;
}

async function loadUserStatsSummary() {
  try {
    const res = await authFetch(`${API_BASE}/users/me/stats/summary`);
    if (!res.ok) return;
    _lastUserStats = await res.json();
    renderUserHomeMonthStats();
  } catch (err) {
    console.error("loadUserStatsSummary error:", err);
  }
}

// ============ 이용 내역 (계좌이체/결제/관리자충전 통합, 스크롤 지연 로딩) ============
// 카드 렌더링(historyItemHtml 등)은 admin.js 회원상세와 공통으로 src/history-render.js에
// 있다 - 여기서는 이 페이지만의 커서/스크롤 상태만 관리한다.
let _historyCursor = null;
let _historyHasMore = true;
let _historyLoading = false;
let _historyDateState = { last: null };

async function loadMoreHistory(reset) {
  const box = document.getElementById("my-deposits-list");
  if (!box) return;
  if (reset) {
    _historyCursor = null;
    _historyHasMore = true;
    _historyDateState = { last: null };
    box.innerHTML = "";
  }
  if (!_historyHasMore || _historyLoading) return;
  _historyLoading = true;
  try {
    const url = `${API_BASE}/history/me?limit=20` + (_historyCursor ? `&before=${encodeURIComponent(_historyCursor)}` : "");
    const res = await authFetch(url);
    if (!res.ok) return;
    const data = await res.json();
    if (data.items.length === 0) {
      _historyHasMore = false;
      if (box.children.length === 0) {
        box.innerHTML = historyEmptyStateHtml("아직 이용 내역이 없습니다.");
      }
      return;
    }
    box.insertAdjacentHTML("beforeend", data.items.map((item) => historyItemHtml(item, _historyDateState)).join(""));
    _historyCursor = data.next_cursor;
  } catch (err) {
    console.error("loadMoreHistory error:", err);
  } finally {
    _historyLoading = false;
  }
}

// 이 페이지는 목록 전용 스크롤 박스가 따로 없이 페이지 전체(window)가 스크롤된다 - 하단
// 80px 이내로 들어오면 다음 페이지를 이어서 불러온다(admin.js 인박스 탭의 무한스크롤과
// 같은 임계값, 대상만 전용 스크롤 박스 대신 window로 다름).
function setupHistoryInfiniteScroll() {
  if (window._historyScrollWired) return;
  window._historyScrollWired = true;
  window.addEventListener("scroll", () => {
    if (!_historyHasMore || _historyLoading) return;
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80) {
      loadMoreHistory(false);
    }
  });
}

// ============ 충전 대기 - 잔액 카드가 초록 안내로 바뀐다(#home-b) ============
// 대기 건이 있으면 홈 잔액 카드(#user-card-box)에 .has-pending을 걸어 위쪽을 초록 안내 +
// "충전하기", 아래 남색 띠를 현재/충전 후 잔액으로 바꾼다. 확정은 별도 모달 없이 같은 자리에서
// "충전하기" → "취소/충전하기" 2단계(모달 사용성이 나쁘다는 기존 요청 유지, #18). 대기 건이 여러
// 개면 가장 오래된 것부터 한 건씩 보여주고(한 번에 하나만 확인 대기 - 엉뚱한 건 확정 방지),
// 확정하면 다음 건이 이어서 뜬다. 홈 탭 아이콘 초록 점과 QR 결제 화면 안내 한 줄도 여기서 같이 갱신.
let _armedDepositId = null;

function renderPendingDepositCard() {
  const cardBox = document.getElementById("user-card-box");
  const slot = document.getElementById("user-card-pending");
  if (!cardBox || !slot) return;

  const pending = _myDeposits
    .filter(d => d.status === "PENDING")
    .sort((a, b) => a.id - b.id);
  const hasPending = pending.length > 0;
  cardBox.classList.toggle("has-pending", hasPending);
  document.querySelector('#user-shell .admin-tab-btn[data-view="home"]')?.classList.toggle("has-pending", hasPending);
  const qrHint = document.getElementById("user-qr-pending-hint");

  if (!hasPending) {
    _armedDepositId = null;
    slot.innerHTML = "";
    if (qrHint) qrHint.style.display = "none";
    return;
  }

  const d = pending[0];
  if (_armedDepositId !== d.id) _armedDepositId = null; // 확인 대기였던 건이 사라졌으면(다른 기기에서 확정 등) 해제
  const armed = _armedDepositId === d.id;
  const amount = d.amount.toLocaleString();
  const balance = loggedInUser ? loggedInUser.credit_balance : 0;
  const more = pending.length > 1 ? ` · 외 ${pending.length - 1}건` : "";
  const when = formatDateTimeKST(d.created_at);

  // 제외(2026-12-10)는 그 입금이 매칭된 본인에게만 - 가족 입금은 본인이 판단할 수 없다(서버도 본인만 허용).
  const canExclude = loggedInUser && d.matched_user_id === loggedInUser.id;
  const excludeBtn = canExclude
    ? `<button type="button" class="ucp-btn ucp-btn-exclude" onclick="openDepositExclude(${d.id})">제외</button>` : "";
  const head = armed
    ? `<div class="ucp-when">입금 확인 · ${when}</div>
       <div class="ucp-title">${amount}원을 충전할까요?</div>`
    : `<div class="ucp-when">${amount}원 입금 확인 · ${when}${more}</div>
       <div class="ucp-title">충전을 완료해 주세요</div>`;
  const actions = armed
    ? `<div class="ucp-actions">
         <button type="button" class="ucp-btn ucp-btn-cancel" onclick="armPendingDeposit(null)">취소</button>
         <button type="button" class="ucp-btn" onclick="confirmPendingDeposit(${d.id}, this)">충전하기</button>
       </div>`
    : excludeBtn
      // 제외는 충전하기 왼쪽에 같은 높이로(2026-12-13 사용자 요청 - 작은 테두리 버튼은 안 보였다).
      ? `<div class="ucp-actions">
           ${excludeBtn}
           <button type="button" class="ucp-btn" onclick="armPendingDeposit(${d.id})">충전하기</button>
         </div>`
      : `<button type="button" class="ucp-btn" onclick="armPendingDeposit(${d.id})">충전하기</button>`;

  slot.innerHTML = `
    <div class="ucp-top">${head}${actions}</div>
    <div class="ucp-band">
      <span><span class="ucp-band-label">현재 잔액</span> <strong>${balance.toLocaleString()}<small>원</small></strong></span>
      <span class="ucp-band-after">충전 후 <strong>${(balance + d.amount).toLocaleString()}원</strong></span>
    </div>
  `;

  if (qrHint) {
    // 두 줄 - 안내 / 행동(사용자 요청: 줄바꿈 넣어서 깔끔하게).
    qrHint.innerHTML = `<span>입금 확인된 ${amount}원이 아직 충전 전이에요</span><span class="user-qr-pending-hint-cta">홈에서 충전하기 ›</span>`;
    qrHint.style.display = "block";
  }
}

function armPendingDeposit(id) {
  _armedDepositId = (_armedDepositId === id) ? null : id;
  renderPendingDepositCard();
}

// 카드 바깥(또는 다른 대기 항목 바깥)을 누르면 확정 대기 상태를 취소한다 - 오버레이 버튼
// 클릭은 위에서 stopPropagation으로 여기까지 안 올라온다.
document.addEventListener("click", () => {
  if (_armedDepositId !== null) armPendingDeposit(null);
});

async function confirmPendingDeposit(id, btn) {
  if (btn.disabled) return;
  btn.disabled = true;
  try {
    const res = await authFetch(`${API_BASE}/bank-transactions/${id}/claim`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      await showAlertModal(`충전 실패: ${data.detail || '오류 발생'}`);
      btn.disabled = false;
      return;
    }
    _armedDepositId = null;
    // 서버 재조회 전에 로컬 목록에서 먼저 빼둔다 - 안 그러면 refreshMyInfo가 새 잔액으로 카드를
    // 다시 그릴 때 아직 남아있는 이 건 때문에 "충전 후" 금액이 이중으로 더해져 잠깐 보인다.
    _myDeposits = _myDeposits.filter(x => x.id !== id);
    await refreshMyInfo();
    await loadMyDeposits();
  } catch (err) {
    console.error("confirmPendingDeposit error:", err);
    await showAlertModal("서버 연결에 실패했습니다.");
    btn.disabled = false;
  }
}

// ============ 충전 대기 제외(2026-12-10) ============
// 계좌이체를 아직 다른 용도(헌금 등)와 병행하고 있어서 충전할 대상이 아닌 입금도 충전 대기에 뜬다.
// ① 내가 보낸 돈이 아님 → 관리자에게 "본인 입금 아님 신고"(충전함 "신고"), ② 내가 보냈지만 충전 건 아님 → 기타로 정리.
let _excludeDepositId = null;

function openDepositExclude(id) {
  const d = _myDeposits.find(x => x.id === id);
  if (!d) return;
  _excludeDepositId = id;
  const amt = document.getElementById("deposit-exclude-amount");
  if (amt) amt.textContent = `${d.amount.toLocaleString()}원 · ${formatDateTimeKST(d.created_at)}`;
  showModal("deposit-exclude-modal");
}

function closeDepositExclude() {
  _excludeDepositId = null;
  hideModal("deposit-exclude-modal");
}

async function submitDepositExclude(kind) {
  const id = _excludeDepositId;
  const d = _myDeposits.find(x => x.id === id);
  if (!d) { closeDepositExclude(); return; }
  hideModal("deposit-exclude-modal");
  const amount = d.amount.toLocaleString();
  const msg = kind === "NOT_MINE"
    ? `${amount}원은 내가 보낸 돈이 아니라고 관리자에게 알릴까요?\n\n제외하면 이 입금은 충전할 수 없어요. 관리자가 실제로 보낸 사람을 찾아 처리해요.`
    : `${amount}원을 충전하지 않고 제외할까요?\n\n제외하면 이 입금은 충전할 수 없어요. 잘못 눌렀다면 교회 사무실에 말씀해 주세요.`;
  const ok = await showConfirmModal(msg, "정말 제외할까요?");
  if (!ok) { _excludeDepositId = null; return; }
  try {
    const res = await authFetch(`${API_BASE}/bank-transactions/${id}/exclude`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      await showAlertModal(`제외하지 못했어요: ${data.detail || "오류 발생"}`);
      return;
    }
    _myDeposits = _myDeposits.filter(x => x.id !== id);
    renderPendingDepositCard();
    await loadMyDeposits();
    await showAlertModal(data.message || "제외했어요.");
  } catch (err) {
    console.error("submitDepositExclude error:", err);
    await showAlertModal("서버 연결에 실패했습니다.");
  } finally {
    _excludeDepositId = null;
  }
}

// ============ 비밀번호 변경 ============
// #pages-b - 입력칸은 평소 접어두고 "비밀번호 변경 ›" 행을 누르면 그 자리에서 펼친다.
// open을 안 넘기면 토글, false면 닫기(취소/변경 성공 시).
function toggleUserPasswordPanel(open) {
  const panel = document.getElementById("user-pw-panel");
  const toggle = document.getElementById("user-pw-toggle");
  if (!panel) return;
  const next = open === undefined ? panel.style.display === "none" : open;
  panel.style.display = next ? "block" : "none";
  if (toggle) {
    toggle.setAttribute("aria-expanded", String(next));
    toggle.classList.toggle("is-open", next);
  }
  const input = document.getElementById("edit-user-password");
  if (!next && input) {
    input.value = "";
    document.getElementById("change-password-btn").disabled = true;
  }
  if (next && input) input.focus();
}

async function changePassword() {
  const newPassword = document.getElementById("edit-user-password").value.trim();
  if (!newPassword) {
    await showAlertModal("변경할 비밀번호를 입력해주세요.");
    return;
  }

  try {
    const res = await authFetch(`${API_BASE}/users/me/password`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_password: newPassword })
    });

    if (res.ok) {
      toggleUserPasswordPanel(false); // 입력값 비우고 버튼 비활성화까지 같이 처리
      await showAlertModal("🎉 비밀번호가 변경되었습니다!");
    } else {
      const err = await res.json().catch(() => ({}));
      await showAlertModal(`비밀번호 변경 실패: ${err.detail || '오류 발생'}`);
    }
  } catch (e) {
    console.error("changePassword error:", e);
    await showAlertModal("서버 연결에 실패했습니다.");
  }
}
