const CACHE = "fahrschulescope-v44";
const PRECACHE = ["/css/app.css", "/img/hero-car-bg.jpg", "/js/data.js", "/js/i18n.js", "/js/app.js", "/js/hero-3d.js", "/js/wizard.js", "/index.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api/") || url.pathname.startsWith("/cockpit") || url.pathname.startsWith("/video/")) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
