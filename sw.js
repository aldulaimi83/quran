// Quran YouOOO service worker: makes the site installable and readable offline.
const CACHE = "quran-v10";
const API_CACHE = "quran-api-v1";
const API_MAX = 400; // most recent Quran API responses kept on the device
const STATIC = [
  "/",
  "/index.html",
  "/offline.html",
  "/style.css?v=20261208b",
  "/script.js?v=20261208b",
  "/install.js?v=1",
  "/manifest.json",
  "/favicon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/resources.html",
  "/about.html",
  "/contact.html",
  "/privacy.html",
  "/sources.html",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC.map((u) => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE && k !== API_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

async function trimApiCache() {
  const cache = await caches.open(API_CACHE);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - API_MAX; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Audio streams use range requests and are large: always go to the network.
  if (url.hostname.includes("qurancdn.com") || url.hostname.includes("everyayah") || req.destination === "audio") return;

  // Quran text API: show the network answer, keep a copy so surahs already
  // read open again offline.
  if (url.hostname === "api.quran.com") {
    e.respondWith(
      fetch(req).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(API_CACHE).then((cache) => cache.put(req, clone)).then(trimApiCache);
        }
        return response;
      }).catch(() => caches.match(req, { cacheName: API_CACHE }).then((hit) => hit || Response.error()))
    );
    return;
  }

  // Google Fonts: cache first (the Mushaf font is needed offline too).
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((response) => {
        const clone = response.clone();
        caches.open(CACHE).then((cache) => cache.put(req, clone));
        return response;
      }))
    );
    return;
  }

  // Other sites (ads, analytics): leave alone.
  if (url.origin !== self.location.origin) return;

  // Pages: newest version first, cached copy when offline, then the offline page.
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith(".json") || url.pathname === "/") {
    e.respondWith(
      fetch(req.url, { cache: "no-cache", credentials: "same-origin" }).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE).then((cache) => cache.put(req, clone));
        }
        return response;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match("/offline.html"))
      )
    );
    return;
  }

  // Static files: cache first.
  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE).then((cache) => cache.put(req, clone));
        }
        return response;
      }).catch(() => new Response("Offline", { status: 503 }));
    })
  );
});
