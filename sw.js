const SW_VERSION = "2026-11-29-4";
// AI 사옥 지휘 앱 서비스 워커: 홈 화면 설치 + 결재 알림 받기. 화면·데이터는 저장(캐시)하지 않는다.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: "AI 사옥", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "AI 사옥", {
    body: d.body || "", icon: "icon-192.png", badge: "badge-96.png", tag: d.tag || "ai-office",
    renotify: true, requireInteraction: !!d.important, data: { url: d.url || "./#orders" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data && e.notification.data.url || "./#orders", self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.navigate(url); return; } }
    await self.clients.openWindow(url);
  })());
});
