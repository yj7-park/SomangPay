// 도움말 · 가이드 영상(2026-12-08) - 회원 앱·관리자 앱 공용(관리자 앱은 관리자 편 영상).
// 앱바 오른쪽 "가가"(글자 크기) 버튼 왼쪽에 물음표 버튼 → 글자 크기 창처럼 앱바 바로 아래 붙는 창 → "가이드 영상".
// 영상은 mp4가 아니라 ~/somangpay-guide 모션그래픽을 그대로 재생하는 페이지(frontend/guide-video/player.html)를 iframe으로
// 띄우고, 장(chapter) 목록(guide-video/chapters.json)에서 골라 그 장만 본다. 첫 로그인(이 기기에서 처음, localStorage
// user_guide_seen) 때는 같은 영상 화면을 한 번 자동으로 띄운다(user.js onLoginSuccess → maybeShowGuideOnFirstLogin).
(function () {
  // 회원 앱: 기본값. 관리자 앱: <script data-base="guide-video/admin/" data-seen-key="admin_guide_seen">
  var script = document.currentScript;
  var SEEN_KEY = (script && script.dataset.seenKey) || "user_guide_seen";
  var BASE = (script && script.dataset.base) || "guide-video/";
  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4"/><circle cx="12" cy="17.3" r="0.6" fill="currentColor"/></svg>';

  // ---------- 물음표 창 ----------
  var overlay = null, panel = null, anchorHeader = null;
  var stack = []; // 뒤로 가기로 닫을 것들(위에서부터)

  function pushBack(name) {
    try { history.pushState({ guideHelp: name }, ""); stack.push(name); } catch (e) { /* 그냥 둔다 */ }
  }
  function popBack(name) {
    var i = stack.lastIndexOf(name);
    if (i === -1) return;
    stack.splice(i, 1);
    history.back();
  }
  window.addEventListener("popstate", function () {
    var name = stack.pop();
    if (name === "panel") hidePanel();
    else if (name === "viewer") hideViewer();
  });

  function placePanel() {
    var top = anchorHeader ? anchorHeader.getBoundingClientRect().bottom : 0;
    panel.style.top = Math.max(0, Math.round(top)) + "px";
  }

  function buildPanel() {
    overlay = document.createElement("div");
    overlay.className = "text-scale-overlay";
    panel = document.createElement("div");
    panel.className = "text-scale-panel guide-help-panel";
    panel.setAttribute("aria-label", "도움말");
    panel.innerHTML =
      '<div class="text-scale-head"><span>도움말</span></div>' +
      '<button type="button" class="guide-help-video-btn">' +
      '<span class="guide-help-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>' +
      '<span>가이드 영상 보기</span></button>';
    panel.querySelector(".guide-help-video-btn").addEventListener("click", function () {
      closePanel();
      // 창이 history.back()으로 닫히는 걸 기다렸다가 영상 화면을 쌓는다
      setTimeout(function () { openGuideViewer(); }, 60);
    });
    overlay.addEventListener("click", closePanel);
    document.body.appendChild(overlay);
    document.body.appendChild(panel);
  }

  function panelOpen() { return !!(panel && panel.classList.contains("open")); }

  function openPanel(e) {
    if (!panel) buildPanel();
    if (panelOpen()) { closePanel(); return; }
    anchorHeader = (e && e.currentTarget && e.currentTarget.closest(".app-header")) || null;
    overlay.classList.add("open");
    panel.classList.add("open");
    placePanel();
    pushBack("panel");
  }
  function hidePanel() {
    if (!panel) return;
    overlay.classList.remove("open");
    panel.classList.remove("open");
  }
  function closePanel() {
    if (!panelOpen()) return;
    hidePanel();
    popBack("panel");
  }

  // ---------- 영상 화면 ----------
  var viewer = null, frame = null, listEl = null, chapters = null, currentIdx = -1;

  function fmt(s) {
    s = Math.max(0, Math.round(s));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function buildViewer() {
    viewer = document.createElement("div");
    viewer.className = "guide-viewer";
    viewer.innerHTML =
      '<div class="guide-viewer-bar">' +
      '<strong>가이드 영상</strong>' +
      '<button type="button" class="guide-viewer-close" aria-label="닫기">' +
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="guide-viewer-body">' +
      '<div class="guide-viewer-stage"><div class="guide-viewer-placeholder">아래에서 보고 싶은 내용을 골라 주세요</div></div>' +
      '<p class="guide-viewer-tip">화면이 작으면 휴대폰을 가로로 눕히거나 영상의 전체 화면 버튼을 눌러 보세요.</p>' +
      '<div class="guide-viewer-list" role="list"><p class="guide-viewer-msg">목록을 불러오는 중…</p></div>' +
      '</div>';
    viewer.querySelector(".guide-viewer-close").addEventListener("click", closeGuideViewer);
    listEl = viewer.querySelector(".guide-viewer-list");
    document.body.appendChild(viewer);
  }

  function renderList() {
    if (!chapters) return;
    listEl.innerHTML = chapters.map(function (c, i) {
      return '<button type="button" role="listitem" class="guide-chapter' + (i === currentIdx ? " is-on" : "") + '" data-i="' + i + '">' +
        '<span class="guide-chapter-no">' + (c.no || i + 1) + '</span>' +
        '<span class="guide-chapter-title">' + c.title + '</span>' +
        '<span class="guide-chapter-len">' + fmt(c.end - c.start) + '</span></button>';
    }).join("");
    listEl.querySelectorAll(".guide-chapter").forEach(function (b) {
      b.addEventListener("click", function () { playChapter(Number(b.dataset.i)); });
    });
  }

  function loadChapters() {
    if (chapters) { renderList(); return; }
    fetch(BASE + "chapters.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { chapters = data.chapters || data; renderList(); })
      .catch(function () {
        listEl.innerHTML = '<p class="guide-viewer-msg">영상 목록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>';
      });
  }

  function playChapter(i) {
    currentIdx = i;
    renderList();
    var stage = viewer.querySelector(".guide-viewer-stage");
    var ph = stage.querySelector(".guide-viewer-placeholder");
    if (ph) ph.remove();
    if (!frame) {
      frame = document.createElement("iframe");
      frame.className = "guide-viewer-frame";
      frame.setAttribute("allow", "autoplay; fullscreen");
      frame.setAttribute("allowfullscreen", "");
      frame.title = "가이드 영상";
      stage.appendChild(frame);
    }
    // 같은 페이지 안에서 장만 바꿀 수 있으면 그쪽으로(다시 불러오지 않게), 아니면 주소로
    var c = chapters[i];
    try {
      if (frame.contentWindow && frame.contentWindow.guidePlayChapter && frame.dataset.loaded === "1") {
        frame.contentWindow.guidePlayChapter(c.id != null ? c.id : i);
        return;
      }
    } catch (e) { /* 다른 출처면 주소로 */ }
    frame.dataset.loaded = "";
    frame.onload = function () { frame.dataset.loaded = "1"; };
    frame.src = BASE + "player.html?ch=" + encodeURIComponent(c.id != null ? c.id : i) + "&autoplay=1";
  }

  // 영상 화면을 열 때 재생기를 미리 띄워 둔다(장 없이 = 재생 안 함). 그러면 첫 장도 누르는 순간 같은 페이지에서
  // guidePlayChapter로 바로 재생돼 자동재생이 막히지 않는다. 미리 띄운 동안은 위에 안내 문구를 덮어 둔다.
  function preloadPlayer() {
    if (frame) return;
    var stage = viewer.querySelector(".guide-viewer-stage");
    frame = document.createElement("iframe");
    frame.className = "guide-viewer-frame";
    frame.setAttribute("allow", "autoplay; fullscreen");
    frame.setAttribute("allowfullscreen", "");
    frame.title = "가이드 영상";
    frame.dataset.loaded = "";
    frame.onload = function () { frame.dataset.loaded = "1"; };
    frame.src = BASE + "player.html?ch=" + (chapters && chapters[0] ? chapters[0].id : 0);
    stage.insertBefore(frame, stage.firstChild);
  }

  function viewerOpen() { return !!(viewer && viewer.classList.contains("open")); }

  function openGuideViewer() {
    if (!viewer) buildViewer();
    if (viewerOpen()) return;
    viewer.classList.add("open");
    document.documentElement.classList.add("guide-viewer-lock");
    try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* 무시 */ }
    loadChapters();
    preloadPlayer();
    pushBack("viewer");
  }
  function hideViewer() {
    if (!viewer) return;
    viewer.classList.remove("open");
    document.documentElement.classList.remove("guide-viewer-lock");
    // 소리가 계속 나지 않게 재생기를 내린다
    if (frame) { frame.remove(); frame = null; }
    currentIdx = -1;
    var stage = viewer.querySelector(".guide-viewer-stage");
    stage.innerHTML = '<div class="guide-viewer-placeholder">아래에서 보고 싶은 내용을 골라 주세요</div>';
    renderList();
  }
  function closeGuideViewer() {
    if (!viewerOpen()) return;
    hideViewer();
    popBack("viewer");
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (viewerOpen()) closeGuideViewer();
    else if (panelOpen()) closePanel();
  });
  window.addEventListener("resize", function () { if (panelOpen()) placePanel(); });

  // 이 기기에서 처음 로그인했을 때 한 번
  function maybeShowGuideOnFirstLogin() {
    var seen = false;
    try { seen = localStorage.getItem(SEEN_KEY) === "1"; } catch (e) { seen = true; }
    if (!seen) openGuideViewer();
  }

  // 앱바 "가가" 버튼 왼쪽에 붙인다(가가 버튼은 text-size.js가 DOMContentLoaded에 붙임)
  function mountGuideHelpButton() {
    document.querySelectorAll(".app-header-actions").forEach(function (box) {
      if (box.querySelector(".guide-help-btn")) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "admin-page-title-action guide-help-btn";
      b.title = "도움말";
      b.setAttribute("aria-label", "도움말");
      b.innerHTML = ICON;
      b.addEventListener("click", openPanel);
      var ts = box.querySelector(".text-scale-btn");
      if (ts) box.insertBefore(b, ts); else box.appendChild(b);
    });
  }

  window.openGuideViewer = openGuideViewer;
  window.closeGuideViewer = closeGuideViewer;
  window.maybeShowGuideOnFirstLogin = maybeShowGuideOnFirstLogin;
  window.mountGuideHelpButton = mountGuideHelpButton;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountGuideHelpButton);
  else mountGuideHelpButton();
})();
