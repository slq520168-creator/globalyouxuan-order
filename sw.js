/* GlobalYouXuan service worker: push notifications + instant page switching.
   Pages: served from cache instantly and refreshed in the background (stale-while-revalidate),
   so switching tabs never waits on the network or on the Pages .html -> pretty-URL redirect.
   Assets: URLs carry a content hash (tools/build_assets.py), so they are cache-first. */
/*BUILD:START*/
const VERSION = "gyx-sw-2b732cf7d469";
const PAGES = ["shop", "community", "free-zone", "member", "login", "face-translate"];
const PRECACHE = [
 "aimusic-guest-link.js?v=9e18ec1bd5",
 "assets/member-logo.webp?v=0ee42fa49d",
 "auth.js?v=90980626dc",
 "business-growth-cloud.js?v=215557b713",
 "community-page.js?v=b7f52e0f25",
 "core-foundation.js?v=9e0647386a",
 "entry-auth-modal.js?v=85b07b8a5f",
 "face-translate.js?v=cb2a3bd55e",
 "fixed-modules.js?v=a1295e977b",
 "free-zone-tools.js?v=a9ba821bb5",
 "guest-register-gate.js?v=49e9cb9c5b",
 "home-ios-nav-lock.js?v=894d6170d8",
 "home-register-support.js?v=622ba48984",
 "home-spare-time-plan.js?v=7021732235",
 "home.css?v=5b1a755ceb",
 "i18n-member.js?v=de1269e912",
 "i18n.js?v=21aadc369c",
 "knowledge-decision-v2.js?v=90ca68467d",
 "learning-loop.js?v=678a85ad4f",
 "member-accordion.css?v=f8b48d4ccb",
 "member-accordion.js?v=b3a64f07a7",
 "member-action-layout.css?v=36185dde4a",
 "member-bootstrap.js?v=c676266d73",
 "member-checkout.js?v=0624723272",
 "member-cloud-service.js?v=f0bd606a56",
 "member-dashboard-v2.css?v=a9a5f7eff3",
 "member-dashboard-v2.js?v=eaff7b5a76",
 "member-delivery-content.js?v=8aff2993ef",
 "member-download-action.js?v=2a157dfe2b",
 "member-fold-refresh-fix.js?v=b5d2bfc6fe",
 "member-growth-execution.js?v=5c5ceb39b0",
 "member-growth-favorite.js?v=fb009d2fa5",
 "member-inbox.js?v=aeada38e04",
 "member-order-watch.js?v=9871968a42",
 "member-page.css?v=00396209b2",
 "member-payment.js?v=87d20f0313",
 "member-points.css?v=0f2a22b978",
 "member-points.js?v=6bc1b642b7",
 "member-profile-support-v4.js?v=87ccdeedf6",
 "member-state-sync.js?v=4e4a4aa8bc",
 "member.js?v=bbbbb099dc",
 "pwa-install.js?v=01f29f37f5",
 "responsive.css?v=1c16294e79",
 "search-actions-v2.js?v=6baa77cadb",
 "site-ui.js?v=5ba76be68d",
 "site.css?v=826461de42",
 "speed-boost.js?v=3a493c48a5",
 "supabase-client.js?v=558c731a0c",
 "support-payment-intent.js?v=b375f5c84a",
 "ui-stability.js?v=3d6f1060c3",
 "vendor/supabase-js-2.112.0.umd.js?v=5911578d8a"
];
/*BUILD:END*/
const PAGE_KEY = new Map();
for (const p of PAGES) {
  PAGE_KEY.set("/" + p, p);
  PAGE_KEY.set("/" + p + ".html", p);
}
PAGE_KEY.set("/", "shop");
PAGE_KEY.set("/index.html", "shop");
const pageCacheKey = (p) => new Request(self.location.origin + "/__page/" + p);

async function fetchPage(p) {
  // canonical pretty URL: no redirect, so the response can answer any navigation
  const res = await fetch("/" + p, {
    credentials: "same-origin",
    cache: "no-cache",
  });
  if (!res || !res.ok || res.redirected || res.type !== "basic") return null;
  return res;
}

async function refreshPage(p) {
  try {
    const res = await fetchPage(p);
    if (res)
      await (await caches.open(VERSION)).put(pageCacheKey(p), res.clone());
    return res;
  } catch (e) {
    return null;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      await Promise.allSettled(
        PRECACHE.map((u) => cache.add(new Request(u, { cache: "reload" }))),
      );
      await Promise.allSettled(PAGES.map((p) => refreshPage(p)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

async function servePage(event, p) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(pageCacheKey(p));
  const fresh = refreshPage(p);
  event.waitUntil(fresh);
  if (cached) return cached;
  const res = await fresh;
  return res || fetch(event.request);
}

async function networkFirstDocument(request) {
  try {
    return await fetch(request);
  } catch (e) {
    const cache = await caches.open(VERSION);
    return (await cache.match(pageCacheKey("shop"))) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok && res.type === "basic")
    cache.put(request, res.clone()).catch(() => {});
  return res;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/cdn-cgi/")) return;

  if (request.mode === "navigate") {
    const p = PAGE_KEY.get(url.pathname);
    event.respondWith(p ? servePage(event, p) : networkFirstDocument(request));
    return;
  }

  if (
    /\.(js|css|webp|png|jpg|svg)$/.test(url.pathname) &&
    url.searchParams.has("v")
  ) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type === "GYX_CLEAR_PRIVATE") {
    // 退出登录时清除会员/登录页面壳，避免共享设备上残留可见页面
    event.waitUntil(
      (async () => {
        const names = await caches.keys();
        for (const name of names) {
          const cache = await caches.open(name);
          await cache.delete(pageCacheKey("member"));
          await cache.delete(pageCacheKey("login"));
        }
      })(),
    );
    return;
  }
  if (data.type !== "GYX_SHOW_NOTIFICATION") return;
  const title = data.title || "GlobalYouXuan";
  const options = {
    body: data.body || "",
    icon: "assets/member-logo.webp?v=0ee42fa49d",
    badge: "assets/member-logo.webp?v=0ee42fa49d",
    data: { url: data.url || "shop.html" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const title = payload.title || "GlobalYouXuan";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "assets/member-logo.webp?v=0ee42fa49d",
    badge: payload.badge || "assets/member-logo.webp?v=0ee42fa49d",
    data: { url: payload.url || "shop.html" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(
    event.notification.data?.url || "shop.html",
    self.location.origin,
  ).href;
  event.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      for (const client of list) {
        if ("focus" in client) {
          if ("navigate" in client) await client.navigate(target);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })(),
  );
});
