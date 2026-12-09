/* Spirit's phone app: keeps the app's own page and pictures so it opens fast, and always asks the website first
   for the list of films, so new films appear on their own. */
const SHELL = "spirit-app-v1";
const FILES = ["./", "app.css", "app.js", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png", "../images/spirit.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   /* YouTube goes straight to YouTube */
  e.respondWith(fetch(e.request).then(r => {                              /* the website first, the copy if offline */
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
