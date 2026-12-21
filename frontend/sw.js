// SomangPay PWA Service Worker
// 네트워크 우선(Network-First) 전략: 항상 최신 콘텐츠를 먼저 시도하고,
// 오프라인 등으로 네트워크 요청이 실패할 때만 캐시로 대체 응답한다.
// (캐시 우선 전략은 배포 후 새 코드가 기기에 반영되지 않는 문제를 일으킬 수 있어 사용하지 않음)
const CACHE_NAME = "somangpay-pwa-v13";
const PRECACHE_URLS = [
  "/kiosk",
  "/user",
  "/admin",
  "/manifest.json",
  "/manifest-user.json",
  "/manifest-admin.json",
  "/icons/icon-192-kiosk.png",
  "/icons/icon-512-kiosk.png",
  "/icons/icon-192-admin.png",
  "/icons/icon-512-admin.png",
  "/icons/icon-192-user.png",
  "/icons/icon-512-user.png"
];

self.addEventListener("install", (event) => {
  // 프리캐시 URL 중 하나라도 실패하면 addAll은 전체를 실패시켜 설치 자체가 막히므로,
  // 개별 실패를 허용하고 나머지는 정상적으로 캐시되도록 처리
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// 활성화 단계에서 이전 버전 캐시 자동 정리
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // POST 등 비-GET 요청은 캐시 대상이 아니므로 그대로 네트워크로 통과
  if (event.request.method !== "GET") {
    return;
  }
  // 가이드 영상(장별 재생기)과 월페이퍼 미디어는 mp4/webm/이미지 대용량·Range(206) 요청이라 캐시에 넣지 않고 서비스워커를 거치지 않는다
  const reqPath = new URL(event.request.url).pathname;
  if (reqPath.startsWith("/guide-video/") || reqPath.startsWith("/api/screensaver/media/")) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Web Push 수신 - 앱이 완전히 꺼져있어도 OS 푸시 서비스가 이 서비스워커를 깨워서 호출한다.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { /* 페이로드가 JSON이 아니면 빈 알림으로 무시 */ }

  const url = data.url || "/user";
  // 알림 카드 안쪽 아이콘은 어느 앱(관리자/사용자/키오스크) 알림인지에 맞춰 고른다.
  const icon = url.startsWith("/admin") ? "/icons/icon-192-admin.png"
    : url.startsWith("/kiosk") ? "/icons/icon-192-kiosk.png"
    : "/icons/icon-192-user.png";

  event.waitUntil(showGroupedNotification(data, url, icon));
});

// 관리자 알림은 종류(category)별로 한 알림에 묶는다(2026-12-20 사용자 요청) - 점심때 결제 발생/충전 완료가
// 한 건씩 따로 쌓여 잠금화면을 덮었다. 같은 tag의 알림을 새로 띄우면 OS가 기존 것을 교체하므로, 떠 있던
// 알림에 실어 둔 목록(data.items)에 새 건을 더해 "결제 발생 3건" + 최근 건부터 한 줄씩으로 다시 그린다.
// 알림을 지우면 다음 건부터 새로 쌓인다. 회원 앱 알림과 category 없는 알림은 예전처럼 한 건씩.
const GROUP_MAX_ITEMS = 30;
const GROUP_BODY_LINES = 6;

async function showGroupedNotification(data, url, icon) {
  const title = data.title || "소망페이";
  const body = data.body || "";
  let category = null;
  try {
    const parsed = new URL(url, self.location.origin);
    if (parsed.pathname.startsWith("/admin")) category = parsed.searchParams.get("category");
  } catch (e) { /* 묶지 않음 */ }
  const base = { icon, badge: "/icons/badge-96.png" };
  // 상태바 아이콘(badge)은 Android가 실루엣(흰색+투명 알파)만 읽으므로 전용 단색 마스크 이미지를 쓴다.
  if (!category) {
    return self.registration.showNotification(title, { ...base, body, data: { url } });
  }
  const tag = `admin-${category}`;
  let items = [];
  try {
    const open = await self.registration.getNotifications({ tag });
    for (const n of open) {
      if (n.data && Array.isArray(n.data.items)) items = n.data.items;
      n.close();
    }
  } catch (e) { /* 못 읽으면 이번 건부터 새로 */ }
  items = [{ title, body, url }, ...items].slice(0, GROUP_MAX_ITEMS);
  const count = items.length;
  const lines = items.slice(0, GROUP_BODY_LINES).map(it => it.body);
  if (count > GROUP_BODY_LINES) lines.push(`외 ${count - GROUP_BODY_LINES}건`);
  // 여러 건이면 누르면 그 종류의 목록 화면으로(특정 건 대신) - entity_id를 뺀다.
  let clickUrl = url;
  if (count > 1) {
    try {
      const u = new URL(url, self.location.origin);
      u.searchParams.delete("entity_id");
      clickUrl = u.pathname + u.search;
    } catch (e) { /* 그대로 */ }
  }
  return self.registration.showNotification(count > 1 ? `${title} ${count}건` : title, {
    ...base,
    body: lines.join("\n"),
    tag,
    renotify: true,
    timestamp: Date.now(),
    data: { url: clickUrl, items },
  });
}

// 알림 클릭 시 이미 열려있는 탭이 있으면 포커스, 없으면 새로 연다. url에는 관리자 알림의 경우
// send_push_to_admins()가 붙여준 ?category=&entity_id= 쿼리스트링이 실려올 수 있는데(어느
// 처리 화면으로 이동할지 - admin.js 참고), 매 알림마다 값이 달라서 그대로 비교하면 이미 열려있는
// 탭도 못 찾고 매번 새 창을 열게 된다 - path만 비교해서 탭을 찾는다.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/user";
  const targetPath = targetUrl.split("?")[0];

  let deepLinkCategory = null;
  let deepLinkEntityId = null;
  try {
    const parsed = new URL(targetUrl, self.location.origin);
    deepLinkCategory = parsed.searchParams.get("category");
    const rawEntityId = parsed.searchParams.get("entity_id");
    deepLinkEntityId = rawEntityId != null ? Number(rawEntityId) : null;
  } catch (e) { /* url이 상대경로가 아니거나 파싱 불가 - 딥링크 없이 그냥 이동만 시킨다 */ }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.includes(targetPath) && "focus" in client) {
          // 이미 로드/로그인까지 끝나 있는 탭이므로 새로고침 대신 postMessage로 딥링크만 전달한다
          // (admin.js의 navigator.serviceWorker "message" 리스너 참고).
          if (deepLinkCategory) {
            client.postMessage({ type: "admin-notification-deeplink", category: deepLinkCategory, entityId: deepLinkEntityId });
          }
          // 회원 앱 알림(입금 확인/결제 완료 등)은 이미 열린 탭이 다른 탭(이용내역/내 정보 등)에
          // 가 있어도 홈으로 돌려보낸다 - 입금 확인 알림을 눌렀는데 충전 대기 잔액 카드가 안 보이면
          // 안 되므로(#home-b). user.js의 navigator.serviceWorker "message" 리스너 참고.
          if (targetPath === "/user" || targetPath === "/user.html") {
            client.postMessage({ type: "user-notification-open", view: "home" });
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// ============ 앱을 안 열어도 구독을 스스로 갱신 ============
// 이 시점(pushsubscriptionchange/periodicsync)엔 페이지가 안 열려있을 수 있어 localStorage의
// 로그인 토큰에 접근할 방법이 없다 - 그래서 인증 없이 옛 endpoint(추측 불가능한 긴 문자열)
// 자체를 소유 증명으로 삼아 갱신하는 /api/push/resubscribe를 쓴다(backend/app/main.py 참고).
async function reportResubscribe(oldEndpoint, sub) {
  if (!oldEndpoint) return; // 옛 endpoint를 모르면 서버 쪽 어느 행을 갱신할지 알 수 없어 포기
  const subJson = sub.toJSON();
  try {
    await fetch("/api/push/resubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ old_endpoint: oldEndpoint, endpoint: subJson.endpoint, keys: subJson.keys }),
    });
  } catch (e) { /* 실패해도 다음 pushsubscriptionchange/periodicsync/앱 실행 때 다시 시도됨 */ }
}

// 브라우저가 스스로 구독을 회전(rotate)시켰을 때 오는 이벤트 - push 이벤트처럼 앱이 완전히
// 꺼져있어도 이 서비스워커가 깨워져서 호출될 수 있다. 여기서 서버에 새 endpoint를 안 알려주면
// 브라우저 안에서는 이미 새 구독으로 넘어갔는데 서버 DB엔 죽은 옛 endpoint가 남아 발송이
// 계속 실패한다. (브라우저가 스스로 만료를 알아채지 못하고 조용히 죽이는 경우는 이 이벤트
// 자체가 안 오므로 아래 periodicsync가 대신 커버한다.)
self.addEventListener("pushsubscriptionchange", (event) => {
  const oldEndpoint = event.oldSubscription ? event.oldSubscription.endpoint : null;
  const options = (event.oldSubscription && event.oldSubscription.options) || undefined;
  event.waitUntil(
    (async () => {
      try {
        const newSub = event.newSubscription || await self.registration.pushManager.subscribe(options);
        await reportResubscribe(oldEndpoint, newSub);
      } catch (e) { /* applicationServerKey를 모르면(options 없음) 재구독 자체가 불가능 - 무시 */ }
    })()
  );
});

// Periodic Background Sync - 지원 브라우저(설치 + 사이트 참여도 조건 충족 시)에서 페이지를
// 안 열어도 이 서비스워커를 주기적으로 깨워준다(등록은 user.js/admin.js에서 로그인 시 시도).
// getSubscription()이 "있다"고 돌려줘도 푸시 서비스 쪽에서 조용히 만료됐을 수 있고 브라우저는
// 이를 스스로 알 방법이 없어서, 매번 해지 후 재구독해 강제로 유효성을 새로 받아온다.
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "push-subscription-refresh") return;
  event.waitUntil(
    (async () => {
      const existing = await self.registration.pushManager.getSubscription();
      if (!existing) return; // 구독한 적 없으면 할 일 없음 - 권한 요청은 SW 혼자 못 한다
      const oldEndpoint = existing.endpoint;
      const options = existing.options;
      try {
        await existing.unsubscribe();
        const fresh = await self.registration.pushManager.subscribe(options);
        await reportResubscribe(oldEndpoint, fresh);
      } catch (e) { /* 실패해도 다음 주기나 다음 앱 실행 때 다시 시도됨 */ }
    })()
  );
});
