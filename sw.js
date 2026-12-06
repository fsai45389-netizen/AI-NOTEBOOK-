const CACHE = "ai-notebook-v1";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => { if (k !== CACHE) return caches.delete(k); }))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("firestore") || e.request.url.includes("firebase") || e.request.url.includes("gstatic")) return;
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request).then((net) => { const copy = net.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return net; })).catch(() => caches.match("./index.html")));
});
