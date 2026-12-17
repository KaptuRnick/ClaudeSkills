// Czerwień zakładki = ta sama liczba co w nawiasie; 0 = neutralnie (Andrzej 2026-12-17).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uwagaWidoku } from '../scripts/sesja-uwaga.mjs';

const plan = (data, ok) => ({ plik: `docs/html/plans/${data}-x.html`, html: ok ? '<meta name="widoki-plan" content="zatwierdzony;2026-12-16;v2">' : '<title>Plan</title>' });

test('karty punktów liczone pojedynczo', () => {
  const h = '<article class="karta" id="punkt-1"></article><article class="karta ukryta" id="punkt-2"></article>';
  assert.deepEqual(uwagaWidoku(h, 'do-sprawdzenia.html', []), { powod: 'punkty do sprawdzenia', liczba: 2 });
});

test('meta z liczbą 0 nie daje czerwieni', () => {
  const h = '<meta name="widoki-uwaga" content="nic"><meta name="widoki-uwaga-liczba" content="0">';
  assert.equal(uwagaWidoku(h, 'x.html', []), null);
});

test('liczba z treści powodu, inaczej 1', () => {
  assert.equal(uwagaWidoku('<meta name="widoki-uwaga" content="Instrukcje do zrobienia: 3">', 'i.html', []).liczba, 3);
  assert.equal(uwagaWidoku('<meta name="widoki-uwaga" content="pytanie">', 'r.html', []).liczba, 1);
});

test('zatwierdzony plan nie czeka, niezatwierdzony z tego samego dnia czeka', () => {
  const ok = plan('2026-12-16', true), nowy = plan('2026-12-16', false), stary = plan('2026-12-01', false);
  const wszystkie = [ok, nowy, stary];
  assert.equal(uwagaWidoku(ok.html, ok.plik, wszystkie), null);
  assert.deepEqual(uwagaWidoku(nowy.html, nowy.plik, wszystkie), { powod: 'plan do akceptacji', liczba: 1 });
  assert.equal(uwagaWidoku(stary.html, stary.plik, wszystkie), null);
});
