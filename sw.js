// Réseau d'abord (les mises à jour arrivent à l'ouverture), cache si hors ligne ou trop lent.
const CACHE = "la-forge";
const FILES = ["./", "plan.js", "carte.js", "temps.js", "grammaire.js", "app.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { cache: "no-cache", signal: AbortSignal.timeout(4000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      await cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
