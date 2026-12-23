import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strona, zbierz } from '../scripts/decyzje.mjs';
import { powodUwagi } from '../scripts/sesja-uwaga.mjs';

const S = new URL('../scripts/', import.meta.url).pathname;
const D = { id: 'P1', pytanie: 'Co z kontem?', kontekst: 'Dwa konta.', ostrzezenie: 'Kasuje dane.', opcje: [{ tekst: 'Tak', skutek: 'Zniknie.' }, 'Nie'], rekomendacja: 0, dlaczego: 'bo prościej' };
const uruchom = (skrypt, ...a) => spawnSync('node', [S + skrypt, ...a], { encoding: 'utf8' });

test('karta: skutek, ostrzeżenie, uzasadnienie, jedna rekomendacja, nic zaznaczonego z góry', () => {
  const h = strona([D]);
  for (const t of ['Zniknie.', 'Kasuje dane.', 'bo prościej', 'data-tekst="Nie"', 'aria-label="Decyzja P1: inaczej"']) assert.ok(h.includes(t), t);
  assert.equal(h.split('rekomenduję').length - 1, 1);
  assert.ok(!/ checked/.test(h.split('<script>')[0]));
  assert.equal(powodUwagi(h, 'decyzje.html', []), 'decyzje do podjęcia');
  assert.equal(powodUwagi(strona([]), 'decyzje.html', []), null);
});
test('grupy opcji: nagłówek z liczbą, zwinięta bez rekomendacji, numeracja po całej liście', () => {
  const G = { id: 'P2', pytanie: 'Nazwa?', opcje: [{ tekst: 'A', grupa: 'Pierwsza' }, { tekst: 'B', grupa: 'Druga' }, { tekst: 'C', grupa: 'Druga' }], rekomendacja: 0, zwiniete: ['Pierwsza', 'Druga'] };
  const h = strona([G]);
  assert.ok(h.includes('<details class="grupa-op" open><summary>Pierwsza <span class="ile">(1)</span>'), 'grupa z rekomendacją otwarta');
  assert.ok(h.includes('<details class="grupa-op"><summary>Druga <span class="ile">(2)</span>'), 'zwinięta');
  assert.ok(h.includes('value="3" data-tekst="C"'));
});
test('ta sama decyzja z dwóch źródeł stoi raz, wygrywa decyzje.json', () => {
  assert.deepEqual(zbierz([[{ id: 'D1', pytanie: 'a' }], [{ id: 'D1', pytanie: 'b' }, { id: 'D2', pytanie: 'c' }]]).map((d) => d.pytanie), ['a', 'c']);
});
test('projekt bez decyzji nie dostaje zakładki, lista punktów nie powtarza decyzji', () => {
  const k = mkdtempSync(join(tmpdir(), 'dec-')), f = (n) => join(k, n);
  writeFileSync(f('do-sprawdzenia.json'), JSON.stringify({ punkty: [], decyzje: [] }));
  assert.equal(uruchom('decyzje.mjs', f('d.html'), f('decyzje.json'), f('do-sprawdzenia.json')).status, 3);
  writeFileSync(f('do-sprawdzenia.json'), JSON.stringify({ punkty: [], decyzje: [D] }));
  assert.equal(uruchom('decyzje.mjs', f('d.html'), f('decyzje.json'), f('do-sprawdzenia.json')).status, 0);
  assert.ok(readFileSync(f('d.html'), 'utf8').includes('Co z kontem?'));
  execFileSync('node', [S + 'sprawdzenie.mjs', f('do-sprawdzenia.json'), f('s.html'), '--bez-decyzji']);
  assert.ok(!readFileSync(f('s.html'), 'utf8').includes('Co z kontem?'));
  execFileSync('node', [S + 'sprawdzenie.mjs', f('do-sprawdzenia.json'), f('s.html')]);
  assert.ok(readFileSync(f('s.html'), 'utf8').includes('Co z kontem?'), 'widoki spoza strony sesji bez zmian');
});
