// 글자 크기(2026-12-07) - 회원 앱·관리자 앱 공용.
// 앱바 오른쪽 끝 "가가" 버튼 → 앱바 바로 아래 붙어 뜨는 창에 볼륨 막대 같은 가로 슬라이더(80~120%, 5 단위,
// 눈금 80/90/100/110/120). 움직이는 즉시 적용, 바깥을 누르거나 뒤로 가기로 닫힌다(사용자 결정 - 설명 문구 없음).
// 적용은 루트 font-size 배율 --text-scale(style.css·각 HTML의 html font-size 규칙에 곱함). somang-plus/my-cfo는
// CSS zoom이지만 소망페이는 100dvh/vw가 많아 zoom이면 화면 밖으로 넘친다. 창 자체는 px로 잡아 드래그 중
// 배율이 바뀌어도 막대가 손가락 밑에서 움직이지 않게 했다. 기기에만 저장(data-key = localStorage 키).
// <head>에서 동기 로드해 첫 페인트 전에 적용한다. 관리자 앱은 updateAdminHeader가 앱바 액션을 다시 그린 뒤
// mountTextScaleButton()을 불러 버튼을 다시 붙인다.
(function () {
  var MIN = 80, MAX = 120, STEP = 5, TICKS = [80, 90, 100, 110, 120];
  var script = document.currentScript;
  var KEY = (script && script.dataset.key) || "text_scale";
  var ICON = '<span class="text-scale-glyph" aria-hidden="true"><small>가</small>가</span>';

  function valid(p) { return p >= MIN && p <= MAX && p % STEP === 0; }

  function stored() {
    try {
      var p = Math.round(Number(localStorage.getItem(KEY)) * 100);
      return valid(p) ? p : 100;
    } catch (e) { return 100; }
  }

  var current = stored(); // 퍼센트(정수)

  function apply() {
    var root = document.documentElement;
    if (current === 100) root.style.removeProperty("--text-scale");
    else root.style.setProperty("--text-scale", String(current / 100));
    document.querySelectorAll(".text-scale-btn").forEach(function (b) {
      b.setAttribute("aria-label", "글자 크기 " + current + "%");
    });
    if (panel) {
      var range = panel.querySelector("input");
      if (Number(range.value) !== current) range.value = String(current);
      range.style.setProperty("--fill", ((current - MIN) / (MAX - MIN) * 100) + "%");
      panel.querySelector(".text-scale-value").textContent = current + "%";
      placePanel();
    }
  }

  function setTextScale(p) {
    p = Math.round(Number(p) / STEP) * STEP;
    current = valid(p) ? p : 100;
    try {
      if (current === 100) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, String(current / 100));
    } catch (e) { /* 저장이 막혀도 지금 화면에는 적용 */ }
    apply();
  }

  var overlay = null, panel = null, pushedState = false, anchorHeader = null;

  // 앱바 바로 아래(앱바 높이도 rem이라 배율 따라 바뀌므로 바뀔 때마다 다시 맞춘다)
  function placePanel() {
    var top = anchorHeader ? anchorHeader.getBoundingClientRect().bottom : 0;
    panel.style.top = Math.max(0, Math.round(top)) + "px";
  }

  function build() {
    overlay = document.createElement("div");
    overlay.className = "text-scale-overlay";
    panel = document.createElement("div");
    panel.className = "text-scale-panel";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "글자 크기");
    var ticks = TICKS.map(function (t) {
      return '<span style="left:' + ((t - MIN) / (MAX - MIN) * 100) + '%">' + t + '</span>';
    }).join("");
    panel.innerHTML =
      '<div class="text-scale-head"><span>글자 크기</span><strong class="text-scale-value"></strong></div>' +
      '<div class="text-scale-track">' +
      '<span class="text-scale-a small" aria-hidden="true">가</span>' +
      '<div class="text-scale-range-wrap">' +
      '<input type="range" min="' + MIN + '" max="' + MAX + '" step="' + STEP + '" aria-label="글자 크기">' +
      '<div class="text-scale-ticks" aria-hidden="true">' + ticks + '</div></div>' +
      '<span class="text-scale-a big" aria-hidden="true">가</span></div>';
    var range = panel.querySelector("input");
    range.addEventListener("input", function () { setTextScale(range.value); });
    overlay.addEventListener("click", closePanel);
    document.body.appendChild(overlay);
    document.body.appendChild(panel);
  }

  function isOpen() { return !!(panel && panel.classList.contains("open")); }

  function openPanel(e) {
    if (!panel) build();
    anchorHeader = (e && e.currentTarget && e.currentTarget.closest(".app-header")) || null;
    if (isOpen()) { closePanel(); return; }
    overlay.classList.add("open");
    panel.classList.add("open");
    apply();
    // 안드로이드 뒤로 가기로 닫히게
    try { history.pushState({ textScale: true }, ""); pushedState = true; } catch (e) { pushedState = false; }
  }

  function hide() {
    if (!panel) return;
    overlay.classList.remove("open");
    panel.classList.remove("open");
  }

  function closePanel() {
    if (!isOpen()) return;
    hide();
    if (pushedState) { pushedState = false; history.back(); }
  }

  window.addEventListener("popstate", function () {
    if (pushedState) { pushedState = false; hide(); }
  });
  window.addEventListener("resize", function () { if (isOpen()) placePanel(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });

  // 앱바(.app-header-actions) 맨 오른쪽에 버튼을 붙인다(이미 있으면 그대로).
  function mountTextScaleButton() {
    document.querySelectorAll(".app-header-actions").forEach(function (box) {
      if (box.querySelector(".text-scale-btn")) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "admin-page-title-action text-scale-btn";
      b.title = "글자 크기";
      b.innerHTML = ICON;
      b.addEventListener("click", openPanel);
      box.appendChild(b);
    });
    apply();
  }

  window.setTextScale = setTextScale;
  window.mountTextScaleButton = mountTextScaleButton;
  apply();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountTextScaleButton);
  else mountTextScaleButton();
})();
