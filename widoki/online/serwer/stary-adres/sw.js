// Dawny service worker aplikacji pod /pythio/widoki/. Ta wersja tylko sprząta: kasuje swoją pamięć, przenosi otwarte okna
// na /widoki/ (jedyny adres aplikacji od 2026-12-18) i wyrejestrowuje się.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  const zasieg = new URL(self.registration.scope).pathname;
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.endsWith(`@${zasieg}`)) await caches.delete(k);
    await self.clients.claim();
    for (const okno of await self.clients.matchAll({ type: 'window' })) okno.navigate(`/widoki/${new URL(okno.url).hash}`).catch(() => {});
    await self.registration.unregister();
  })());
});
