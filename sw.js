/* Opens instantly and offline; fetches updates in the background for next time. */
const CACHE = "mithu-app-7";
const FILES = ["./", "index.html", "style.css", "manifest.webmanifest", "js/art.js", "js/data.js", "js/core.js", "js/voice.js", "js/learn.js", "js/games.js", "js/parents.js", "js/main.js", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mithu-app-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreVary: true, ignoreSearch: own });
    if (!own) return hit || fetch(e.request);
    const net = fetch(e.request, { cache: "no-cache" }).then(async r => { if (r.ok) { const copy = r.clone(); await (await caches.open(CACHE)).put(e.request, copy); } return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
