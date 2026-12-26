/* Dwell Well speed cache (27 Dec 2026). Files with ?v= never change, so they come from the device after the first visit.
   Pages always come from the network first, so an update shows at once; the saved copy is only used offline. */
const C = "dw-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then((x) => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then((c) => c.put(r, y))); } return x; }).catch(() => caches.match(r).then((m) => m || Response.error())));
    return;
  }
  if (!u.searchParams.has("v")) return;
  e.respondWith(caches.match(r).then((m) => m || fetch(r).then((x) => {
    if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(async (c) => {
      for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname && k.url !== r.url) await c.delete(k);
      await c.put(r, y); })); }
    return x; })));
});
