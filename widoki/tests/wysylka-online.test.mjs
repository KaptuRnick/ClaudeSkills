// Kopia online: pola odpowiedzi czyszczą się dopiero po udanej wysyłce (skrypty strony na atrapie DOM, serwer = atrapa fetch).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const skrypt = (n) => readFileSync(new URL('../online/strona/' + n, import.meta.url), 'utf8');
function element(dane = {}) {
  const klasy = new Set();
  return { dataset: {}, textContent: '', hidden: false, append() {}, after() {}, remove() {}, setAttribute() {}, addEventListener() {}, closest: () => null, matches: () => false, querySelector: () => null, querySelectorAll: () => [],
    classList: { toggle(k, jest) { if (jest ?? !klasy.has(k)) klasy.add(k); else klasy.delete(k); }, contains: (k) => klasy.has(k) }, ...dane };
}
/** Karta decyzji (article) z wyborem i polem opisu; kod = odpowiedź serwera. */
function strona(kod) {
  const pole = { value: '', defaultValue: '' }, wybor = { checked: false, defaultChecked: false, dataset: { tekst: 'Pierwsza' }, matches: () => false };
  const karta = element({ dataset: { decyzja: 'D1' }, textContent: 'Pytanie' });
  karta.matches = (s) => s.includes('.wo-wyslany') && karta.classList.contains('wo-wyslany');
  karta.querySelectorAll = (s) => (s === 'textarea' ? [pole] : s.startsWith('input') ? [wybor] : []);
  const pamiec = new Map(), wyslane = [], body = element({ firstElementChild: element() });
  const document = { body, createElement: () => element(), querySelector: () => null, querySelectorAll: (s) => (s.startsWith('article') ? [karta] : []) };
  const c = vm.createContext({ document, setTimeout: (f) => f(), localStorage: { getItem: (k) => pamiec.get(k) ?? null, setItem: (k, v) => pamiec.set(k, v) },
    fetch: async (_, o) => { wyslane.push(o.body); if (kod === 0) throw new TypeError('brak sieci'); return { status: kod }; } });
  c.window = c; c.widokiProjekt = 'proba';
  vm.runInContext(skrypt('wysylka.js'), c); vm.runInContext(skrypt('ukrywanie.js'), c);
  const wyslij = () => { if (pole.value) c.lavish.queuePrompt('Decyzja D1 — opis: ' + pole.value); return c.lavish.sendQueuedPrompts(); };
  return { pole, wybor, wyslane, wyslij, karta };
}
test('udana wysyłka czyści pole opisu i wybór, więc następna nie powtarza uwagi', async () => {
  const s = strona(204); s.pole.value = 'Gdzie są obrazki?'; s.wybor.checked = true;
  await s.wyslij(); assert.equal(s.pole.value, ''); assert.equal(s.wybor.checked, false); assert.equal(s.wyslane.length, 1);
  await s.wyslij(); assert.equal(s.wyslane.length, 1);
});
test('DS9: sama uwaga zostawia kartę na wierzchu, wybór wariantu ją chowa', async () => {
  const s = strona(204); s.pole.value = 'Opisz szerzej';
  await s.wyslij(); assert.equal(s.karta.classList.contains('wo-wyslany'), false);
  const t = strona(204); t.pole.value = 'Dobrze'; t.wybor.checked = true;
  await t.wyslij(); assert.equal(t.karta.classList.contains('wo-wyslany'), true);
});
for (const [nazwa, kod] of [['błąd serwera', 500], ['limit wysyłek', 429], ['brak sieci', 0]]) test('nieudana wysyłka (' + nazwa + ') zostawia treść i wybór', async () => {
  const s = strona(kod); s.pole.value = 'Uwaga'; s.wybor.checked = true;
  await assert.rejects(s.wyslij()); assert.equal(s.pole.value, 'Uwaga'); assert.equal(s.wybor.checked, true);
});
