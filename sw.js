// Movie Shelf offline support. Bump VERSION whenever you upload changed files.
const VERSION = "movie-shelf-v19";
const SHELL = ["./", "index.html", "manifest.webmanifest", "vendor/zxing.min.js", "vendor/tesseract.min.js",
  "fonts/oswald-latin-600-normal.woff2", "fonts/oswald-latin-700-normal.woff2", "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png"];
// Large text-reader files: fetched in the background after install so the app opens fast.
const HEAVY = ["vendor/worker.min.js", "vendor/core/tesseract-core-simd-lstm.wasm.js", "vendor/core/tesseract-core-lstm.wasm.js", "vendor/lang/eng.traineddata.gz"];
// cache: "reload" skips the browser's HTTP cache, so a new version never stores a stale copy of a file.
const fresh = (u) => new Request(u, { cache: "reload" });

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map(fresh))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
    const c = await caches.open(VERSION);
    for (const u of HEAVY) { try { if (!(await c.match(u))) await c.add(fresh(u)); } catch (err) {} }
  })());
});
self.addEventListener("fetch", (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const isPage = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    if (isPage) {
      // The page itself: always try the network first so updates show up; use the saved copy when offline.
      try { const res = await fetch(url.href, { cache: "no-cache", credentials: "same-origin" }); if (res.ok) c.put("index.html", res.clone()); return res; }
      catch (err) { return (await c.match("index.html")) || (await c.match("./")) || Response.error(); }
    }
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
    catch (err) { return Response.error(); }
  })());
});
