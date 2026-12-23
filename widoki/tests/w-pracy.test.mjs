import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bezWPracy, widokWPracy, liniaWPracy } from '../scripts/w-pracy.mjs';
import { kartyHtml } from '../scripts/sprawdzenie-karty.mjs';

const S = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts');
const strona = (body, glowa = '') => '<!doctype html><html><head>' + glowa + '</head><body>' + body + '</body></html>';

test('data-w-pracy wycina element z całą treścią, zostawia resztę', () => {
  const { html, opisy } = bezWPracy('<p>a</p><section data-w-pracy="Story3: napisy"><div><div>x</div></div><video></video></section><p>b</p><img data-w-pracy="obraz" src="x">');
  assert.equal(html, '<p>a</p><p>b</p>');
  assert.deepEqual(opisy, ['Story3: napisy', 'obraz']);
  assert.equal(widokWPracy('<meta name="widoki-w-pracy" content="plan v2">'), 'plan v2');
  assert.equal(widokWPracy('<p>'), null);
  assert.equal(liniaWPracy([]), '');
});
test('punkt do-sprawdzenia w pracy nie ma karty ani ostrzeżenia o opisie', () => {
  const h = kartyHtml({ punkty: [{ nr: 1, akcja: 'A', wynik: 'B' }, { nr: 2, akcja: 'C', w_pracy: 'poprawka' }] }, tmpdir());
  assert.match(h, /id="punkt-1"/); assert.doesNotMatch(h, /id="punkt-2"/); assert.match(h, /data-w-pracy="punkt 2: poprawka"/);
});
test('strona sesji: widok w pracy znika, element wycięty, liczba zakładki bez niego, jedna linia', () => {
  const d = mkdtempSync(join(tmpdir(), 'wpracy-')), f = (n, h) => (writeFileSync(join(d, n), h), join(d, n));
  const a = f('a.html', strona('<article class="karta" id="punkt-1">1</article><article class="karta" id="punkt-2" data-w-pracy="punkt 2: w poprawce">2</article>'));
  const b = f('b.html', strona('<p>plan</p>', '<meta name="widoki-w-pracy" content="plan w pracy">'));
  execFileSync('node', [join(S, 'sesja.mjs'), join(d, 'out.html'), '--tab', 'Do sprawdzenia=' + a, '--tab', 'Plan=' + b], { stdio: 'pipe' });
  const o = readFileSync(join(d, 'out.html'), 'utf8');
  assert.match(o, />Do sprawdzenia \(1\)</); assert.doesNotMatch(o, /data-n="Plan"/); assert.doesNotMatch(o, /punkt-2/);
  assert.match(o, /W pracy, pokażę, gdy gotowe: punkt 2: w poprawce · plan w pracy/);
});
