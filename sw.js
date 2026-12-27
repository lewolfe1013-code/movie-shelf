// Movie Shelf offline support. Bump VERSION whenever you upload changed files.
const VERSION = "movie-shelf-v3";
const SHELL = ["./", "index.html", "manifest.webmanifest", "vendor/zxing.min.js", "vendor/tesseract.min.js",
  "fonts/oswald-latin-600-normal.woff2", "fonts/oswald-latin-700-normal.woff2", "icons/icon-192.png", "icons/apple-touch-icon.png"];
// Large text-reader files: fetched in the background after install so the app opens fast.
const HEAVY = ["vendor/worker.min.js", "vendor/core/tesseract-core-simd-lstm.wasm.js", "vendor/core/tesseract-core-lstm.wasm.js", "vendor/lang/eng.traineddata.gz"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
    const c = await caches.open(VERSION);
    for (const u of HEAVY) { try { if (!(await c.match(u))) await c.add(u); } catch (err) {} }
  })());
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
    catch (err) { return (await c.match("index.html")) || Response.error(); }
  })());
});
