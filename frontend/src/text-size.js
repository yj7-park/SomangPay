// 글자 크기(2026-12-07, somang-plus "화면 크기"와 같은 모양/단계) - 회원 앱·관리자 앱 공용.
// 앱바 오른쪽 끝 버튼 → 고르기 창(80~120%, 누르는 즉시 적용). 기기에만 저장(data-key = localStorage 키).
// somang-plus는 html에 CSS zoom을 걸지만, 소망페이는 100dvh/vw를 쓰는 곳이 많아(zoom이 걸리면 뷰포트 단위도
// 같이 배율이 붙어 화면 밖으로 넘친다) 루트 글자 크기 배율 --text-scale로 바꾼다(style.css·각 HTML의
// html font-size 규칙). 스타일이 거의 rem이라 글자와 함께 여백·카드도 같이 커진다.
// <head>에서 동기 로드해 첫 페인트 전에 적용한다. 관리자 앱은 updateAdminHeader가 앱바 액션을 다시 그린 뒤
// mountTextScaleButton()을 불러 버튼을 다시 붙인다.
(function () {
  var STEPS = [0.8, 0.85, 0.9, 1, 1.1, 1.2];
  var script = document.currentScript;
  var KEY = (script && script.dataset.key) || "text_scale";
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 14h-5"/><path d="M16 16v-3.5a2.5 2.5 0 0 1 5 0V16"/><path d="M4.5 13h6"/><path d="m3 16 4.5-9 4.5 9"/></svg>';

  function stored() {
    try {
      var v = Number(localStorage.getItem(KEY));
      return STEPS.indexOf(v) >= 0 ? v : 1;
    } catch (e) { return 1; }
  }

  var current = stored();
  var pct = function (z) { return Math.round(z * 100) + "%"; };

  function apply() {
    var root = document.documentElement;
    if (current === 1) root.style.removeProperty("--text-scale");
    else root.style.setProperty("--text-scale", String(current));
    document.querySelectorAll(".text-scale-seg button").forEach(function (b) {
      var on = Number(b.dataset.scale) === current;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll(".text-scale-btn").forEach(function (b) {
      b.setAttribute("aria-label", "글자 크기 " + pct(current));
    });
  }

  function setTextScale(z) {
    current = STEPS.indexOf(z) >= 0 ? z : 1;
    try {
      if (current === 1) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, String(current));
    } catch (e) { /* 저장이 막혀도 지금 화면에는 적용 */ }
    apply();
  }

  var modal = null;
  var pushedState = false;

  function buildModal() {
    modal = document.createElement("div");
    modal.id = "text-scale-modal";
    modal.className = "modal-overlay";
    modal.style.display = "none";
    modal.innerHTML = '<div class="modal-box-large" style="max-width: 400px;" aria-modal="true" aria-label="글자 크기">' +
      '<h2 style="font-size: 1.3rem; color: var(--text-main); margin-bottom: 1rem;">글자 크기</h2>' +
      '<div class="seg-control text-scale-seg" role="group" aria-label="글자 크기"></div></div>';
    var seg = modal.querySelector(".text-scale-seg");
    STEPS.forEach(function (z) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.scale = String(z);
      b.textContent = pct(z);
      b.addEventListener("click", function () { setTextScale(z); });
      seg.appendChild(b);
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.body.appendChild(modal);
  }

  function openModal() {
    if (!modal) buildModal();
    apply();
    modal.style.display = "flex";
    modal.classList.add("active");
    // 안드로이드 뒤로 가기로 닫히게(somang-plus와 같음)
    try { history.pushState({ textScale: true }, ""); pushedState = true; } catch (e) { pushedState = false; }
  }

  function hide() {
    if (!modal) return;
    modal.style.display = "none";
    modal.classList.remove("active");
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("active")) return;
    hide();
    if (pushedState) { pushedState = false; history.back(); }
  }

  window.addEventListener("popstate", function () {
    if (pushedState) { pushedState = false; hide(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  // 앱바(.app-header-actions) 맨 오른쪽에 버튼을 붙인다(이미 있으면 그대로).
  function mountTextScaleButton() {
    document.querySelectorAll(".app-header-actions").forEach(function (box) {
      if (box.querySelector(".text-scale-btn")) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "admin-page-title-action text-scale-btn";
      b.title = "글자 크기";
      b.innerHTML = ICON;
      b.addEventListener("click", openModal);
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
