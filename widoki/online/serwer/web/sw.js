// Service worker aplikacji Widoki (zasięg /widoki/). Strony projektów mają po kilka MB, więc zamiast pobierać je za każdym
// razem pyta serwer o zmianę (ETag): 304 = kopia z urządzenia, 200 = świeża strona, brak sieci = ostatnia kopia.
// Dotyczy tylko stron (adres kończy się „/”); wysyłka (odbior.php), lista projektów i zasoby idą zawsze wprost do sieci.
const ZASIEG = new URL(self.registration.scope).pathname;
const PAMIEC = `widoki-wspolne-1@${ZASIEG}`;
const CZEKAJ_MS = 4000;

const pamiec = () => caches.open(PAMIEC);
const strona = (adres) => { const u = new URL(adres, self.location); return u.pathname.startsWith(ZASIEG) && u.pathname.endsWith('/') ? u.pathname : null; };

/** Pyta serwer o stronę. Zwraca { odp, nowa, zapis }; rzuca, gdy brak sieci. */
async function zapytaj(sciezka, sygnal) {
  const kopia = await (await pamiec()).match(sciezka);
  const etag = kopia?.headers.get('ETag');
  const odp = await fetch(sciezka, { cache: 'no-store', signal: sygnal, headers: etag ? { 'If-None-Match': etag } : {} });
  if (odp.status === 304 && kopia) return { odp: kopia, nowa: false };
  if (!odp.ok) return { odp: kopia ?? odp, nowa: false };
  const doZapisu = odp.clone();
  return { odp, nowa: true, zapis: pamiec().then((p) => p.put(sciezka, doZapisu)) };
}

async function otworz(zdarzenie, sciezka) {
  const kopia = await (await pamiec()).match(sciezka);
  const przerwij = new AbortController();
  const limit = kopia && setTimeout(() => przerwij.abort(), CZEKAJ_MS);   // słaba sieć: po chwili ostatnia kopia
  try {
    const { odp, zapis } = await zapytaj(sciezka, przerwij.signal);
    if (zapis) zdarzenie.waitUntil(zapis.catch(() => {}));
    return odp;
  } catch {
    return kopia ?? Response.error();
  } finally {
    clearTimeout(limit);
  }
}

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((klucze) => Promise.all(klucze.filter((k) => k !== PAMIEC && k.endsWith(`@${ZASIEG}`)).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const sciezka = e.request.mode === 'navigate' && strona(e.request.url);
  if (sciezka) e.respondWith(otworz(e, sciezka));
});

// Otwarta strona pyta o nowszą wersję siebie (strona/aktualizacja.js); odpowiedź dostają okna z tą stroną.
self.addEventListener('message', (e) => {
  const sciezka = strona(e.data?.sprawdz ?? '');
  if (!sciezka) return;
  e.waitUntil(zapytaj(sciezka).then(async ({ nowa, zapis }) => {
    await zapis;
    if (nowa) for (const okno of await self.clients.matchAll({ type: 'window' })) okno.postMessage({ nowaWersja: sciezka });
  }).catch(() => { /* bez sieci: następne sprawdzenie */ }));
});

// Powiadomienia: czujka poczty (~/Projekty/czujka-poczty, zakładka Mail) i Wieża (sprawy w Widokach, online/push.sh). Stuknięcie
// otwiera adres z powiadomienia, o ile leży w zasięgu aplikacji; bez niego /widoki/mail/. Ten sam tag zastępuje poprzednie i dzwoni od nowa.
const celPowiadomienia = (adres) => {
  try { const u = new URL(adres, self.location); return u.origin === self.location.origin && u.pathname.startsWith(ZASIEG) ? u.href : null; } catch { return null; }
};
self.addEventListener('push', (e) => {
  const { tytul, tresc, tag, adres } = e.data.json();
  const data = { adres: (adres && celPowiadomienia(adres)) || `${ZASIEG}mail/` };
  e.waitUntil(self.registration.showNotification(tytul, { body: tresc, tag, renotify: Boolean(tag), data, icon: `${ZASIEG}ikony/ikona-192.png`, lang: 'pl' }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const adres = e.notification.data?.adres ?? `${ZASIEG}mail/`;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async ([okno]) => {
    if (!okno) return self.clients.openWindow(adres);
    await okno.focus();
    return okno.navigate(adres);
  }));
});
