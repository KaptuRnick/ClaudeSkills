// Kopia online: wpis przywrócony po ponownym otwarciu aplikacji (zaznaczenia.js) idzie zdarzeniem z widokiPrzywrocone, które pasek
// „Wyślij wszystko” liczy jak ruszone ręką (2026-12-23: tekst wracał do pola, a wysyłka mówiła „Nic nowego do wysłania”).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const skrypt = readFileSync(new URL('../online/strona/zaznaczenia.js', import.meta.url), 'utf8');
function pole(typ, dane) {
  const zdarzenia = [];
  return { zdarzenia, value: '', defaultValue: '', checked: false, defaultChecked: false, name: '', attributes: [{ name: 'data-etykieta', value: 'Uwagi' }],
    matches: (s) => (typ === 'tekst' ? s.startsWith('textarea') : s.startsWith('input')), dispatchEvent: (e) => zdarzenia.push(e), ...dane };
}
test('przywrócony tekst i zaznaczenie: zdarzenie z widokiPrzywrocone; nietknięte pole bez zdarzenia', () => {
  const t = pole('tekst'), c = pole('wybor', { value: 'on' }), pusty = pole('tekst', { attributes: [{ name: 'data-etykieta', value: 'Inne' }] });
  const pamiec = new Map([['widoki-zaznaczenia@proba', JSON.stringify({ 'data-etykieta=Uwagi|tekst': 'http://localhost/?code=1', 'data-etykieta=Uwagi|on': true })]]);
  const document = { querySelectorAll: (s) => (s.startsWith('textarea') ? [t, pusty] : [c]), addEventListener() {} };
  const ctx = vm.createContext({ document, Event: class { constructor(typ) { this.type = typ; } }, Object,
    localStorage: { getItem: (k) => pamiec.get(k) ?? null, setItem: (k, v) => pamiec.set(k, v), removeItem: (k) => pamiec.delete(k) } });
  ctx.window = ctx; ctx.widokiProjekt = 'proba'; ctx.widokiOnline = { poWysylce: () => {} };
  vm.runInContext(skrypt, ctx);
  assert.equal(t.value, 'http://localhost/?code=1'); assert.equal(c.checked, true);
  assert.deepEqual(t.zdarzenia.map((e) => [e.type, e.widokiPrzywrocone]), [['input', true]]);
  assert.deepEqual(c.zdarzenia.map((e) => [e.type, e.widokiPrzywrocone]), [['change', true]]);
  assert.equal(pusty.zdarzenia.length, 0);
});
