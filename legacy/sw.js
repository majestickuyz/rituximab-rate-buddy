/* LEGACY (with BSA) copy. Own scope (/legacy/) and own cache prefix (rrbleg-), so it never touches the main app caches.
   Rituximab Rate Buddy service worker: cache-first precache of every file.
   The cache name carries a content hash, so any change to the app creates a new cache
   and the activate step deletes the old ones. */
const VERSION = "7c560ff1a68f";
const CACHE = "rrbleg-" + VERSION;
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "../icon-192.png",
  "../icon-512.png",
  "../apple-touch-icon.png",
  "../trust-rituximab-chart.pdf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rrbleg-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() =>
        req.mode === "navigate" ? caches.match("./index.html") : Response.error()
      );
    })
  );
});
