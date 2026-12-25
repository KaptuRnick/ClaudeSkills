// Push w Widokach (koordynator 2026-12-25, Andrzej: „Wieża powinna używać aplikacji Widoki do wysyłania powiadomień push”):
// sprawy czekające w meta.json (sklej.py + sprawy.py), adres kliknięcia w sw.js, walidacja push.mjs (bez sieci).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

const ONLINE = new URL('../online/', import.meta.url).pathname;
const KARTA = (id, t) => '<article class="karta decyzja" id="w0-decyzja-' + id + '" data-decyzja="' + id + '"><header><span class="nr">' + id + '</span><span class="akcja">' + t + '</span></header></article>';
const NAV = '<nav class="sesja-zakladki" role="tablist"><button role="tab" data-i="0" data-n="Decyzje" aria-selected="false" class="uwaga">Decyzje (2)</button><button data-n="Plan">Plan</button></nav>';

function sklej(strona, env = {}) {
  const t = mkdtempSync(join(tmpdir(), 'widoki-sprawy-'));
  try {
    mkdirSync(join(t, 'p')); writeFileSync(join(t, 'p/.widoki-online'), 'nazwa=Próba\nstrona=s.html\n'); writeFileSync(join(t, 'p/s.html'), '<html><head></head><body>' + strona + '</body></html>');
    const e = { ...process.env, WIDOKI_REJESTR: join(t, 'rej'), WIDOKI_SPRAWY_STAN: env.stan ?? join(t, 'stan'), ...env };
    delete e.WIDOKI_LICZBA; if (env.WIDOKI_LICZBA) e.WIDOKI_LICZBA = env.WIDOKI_LICZBA;
    execFileSync('python3', ['-B', ONLINE + 'sklej.py', join(t, 'p'), join(t, 'etap')], { env: e });
    return JSON.parse(readFileSync(join(t, 'etap/meta.json'), 'utf8'));
  } finally { rmSync(t, { recursive: true, force: true }); }
}

test('sprawy: karty decyzji z tytułem, „od” stałe między wysyłkami, załatwiona znika', () => {
  const stan = mkdtempSync(join(tmpdir(), 'widoki-stan-'));
  try {
    const a = sklej(NAV + KARTA('Z15', 'Co z poprawkami &amp; kopią?') + KARTA('Z16', 'Drugie'), { stan });
    assert.deepEqual(a.sprawy.map((s) => [s.id, s.tytul]), [['Z15', 'Co z poprawkami & kopią?'], ['Z16', 'Drugie']]);
    const b = sklej(NAV + KARTA('Z16', 'Drugie') + KARTA('Z17', 'Nowe'), { stan });
    assert.deepEqual(b.sprawy.map((s) => s.id), ['Z16', 'Z17']);
    assert.equal(b.sprawy[0].od, a.sprawy[1].od);
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(stan, 'proba.json'), 'utf8'))), ['Z16', 'Z17']);
  } finally { rmSync(stan, { recursive: true, force: true }); }
});
test('sprawy: data-czeka, WIDOKI_SPRAWY, zakładka bez kart i sama liczba', () => {
  assert.deepEqual(sklej('<div data-czeka="film-3" data-czeka-tytul="Akceptacja filmu 3"></div>').sprawy.map((s) => [s.id, s.tytul]), [['film-3', 'Akceptacja filmu 3']]);
  assert.deepEqual(sklej('', { WIDOKI_SPRAWY: JSON.stringify([{ id: 'S6/k18', tytul: 'Korekta Story6' }]) }).sprawy.map((s) => s.id), ['S6/k18']);
  assert.deepEqual(sklej(NAV).sprawy.map((s) => [s.id, s.tytul]), [['Decyzje', 'Decyzje (2)']]);
  assert.deepEqual(sklej('<p>Studio</p>', { WIDOKI_LICZBA: '3' }).sprawy.map((s) => [s.id, s.tytul]), [['czeka', '3 do sprawdzenia']]);
  assert.deepEqual(sklej('<script>q(\'[data-decyzja="x"]\')</script><p>nic</p>').sprawy, []);
});

function sw() {
  const nasluch = {}, pokazane = [], otwarte = [];
  const self = { registration: { scope: 'https://silverspice.pl/widoki/', showNotification: async (t, o) => pokazane.push([t, o]) }, location: new URL('https://silverspice.pl/widoki/sw.js'),
    addEventListener: (n, f) => { nasluch[n] = f; }, clients: { matchAll: async () => [], openWindow: async (a) => otwarte.push(a), claim() {} }, skipWaiting() {} };
  vm.runInContext(readFileSync(ONLINE + 'serwer/web/sw.js', 'utf8'), vm.createContext({ self, URL, caches: {}, fetch() {}, setTimeout, clearTimeout, AbortController, Response }));
  const zdarzenie = (dane) => { const czekaj = []; return { czekaj, e: { data: { json: () => dane }, waitUntil: (p) => czekaj.push(p) } }; };
  return { nasluch, pokazane, otwarte, zdarzenie };
}
test('sw.js: stuknięcie otwiera adres sprawy z Widoków; obcy adres albo brak = Mail', async () => {
  const s = sw();
  for (const adres of ['https://silverspice.pl/widoki/julek-i-julka/', 'https://zly.example/widoki/x/', undefined]) {
    const { e, czekaj } = s.zdarzenie({ tytul: 'T', tresc: 'x', tag: 'widoki-czeka', adres });
    s.nasluch.push(e); await Promise.all(czekaj);
  }
  assert.deepEqual(s.pokazane.map(([, o]) => o.data.adres), ['https://silverspice.pl/widoki/julek-i-julka/', '/widoki/mail/', '/widoki/mail/']);
  assert.equal(s.pokazane[0][1].renotify, true);
  const czekaj = [];
  s.nasluch.notificationclick({ notification: { close() {}, data: s.pokazane[0][1].data }, waitUntil: (p) => czekaj.push(p) });
  await Promise.all(czekaj);
  assert.deepEqual(s.otwarte, ['https://silverspice.pl/widoki/julek-i-julka/']);
});

test('push.sh: zły adres, brak argumentów i brak subskrypcji = kod ≠ 0 z powodem (bez sieci)', () => {
  const d = mkdtempSync(join(tmpdir(), 'widoki-push-'));
  try {
    writeFileSync(join(d, 'klucze.json'), JSON.stringify({ vapid: { publicKey: 'x', privateKey: 'y' } })); writeFileSync(join(d, 'stan.json'), JSON.stringify({ abonenci: [] }));
    const uruchom = (...a) => spawnSync(ONLINE + 'push.sh', a, { env: { ...process.env, CZUJKA_DANE: d }, encoding: 'utf8' });
    assert.equal(uruchom('T').status, 2);
    const obcy = uruchom('T', 'x', 'https://example.com/'); assert.equal(obcy.status, 2); assert.match(obcy.stderr, /spoza Widoków/);
    const pusto = uruchom('TEST', 'x', 'https://silverspice.pl/widoki/'); assert.equal(pusto.status, 4); assert.match(pusto.stderr, /brak subskrypcji/);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
