#!/usr/bin/env node
// Zakładka „Decyzje” strony sesji: jedyne miejsce, w którym stoją pytania do Andrzeja (2026-12-16: „Decyzje to osobna kategoria
// rozważań i ma mieć własną osobną zakładkę i nigdzie indziej się nie powtarzać”). Plan i „Do sprawdzenia” najwyżej odsyłają:
// <a href="#Decyzje" data-do-zakladki="Decyzje">decyzja P1</a>. Źródła: decyzje.json i pole „decyzje” z do-sprawdzenia.json.
// Brak obu = kod 3, strona sesji nie ma tej zakładki; plik decyzje.json z pustą listą = zakładka z informacją, że nic nie czeka.
// Użycie: node decyzje.mjs <out.html> <decyzje.json> <do-sprawdzenia.json>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { SKRYPT_WYSLANYCH, STYL_WYSLANYCH } from './decyzje-wyslane.mjs';
import { STYL_DECYZJI, kartyDecyzji } from './sprawdzenie-decyzje.mjs';
import { SKRYPT } from './sprawdzenie-skrypt.mjs';
import { STYL } from './sprawdzenie-styl.mjs';

/** Decyzje ze wszystkich źródeł, każda raz: przy tym samym `id` wygrywa wcześniejsze źródło. */
export function zbierz(listy) {
  const w = new Map();
  for (const d of listy.flat()) if (!w.has(String(d.id))) w.set(String(d.id), d);
  return [...w.values()];
}

export function strona(decyzje) {
  const tresc = decyzje.length ? kartyDecyzji(decyzje) : '<p class="pods">Nic nie czeka na Twoją decyzję.</p>';
  return `<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Decyzje</title><style>${STYL}${STYL_DECYZJI}${STYL_WYSLANYCH}</style></head><body><form class="wrap" id="odp-f" data-pamietaj>
<h1>Decyzje</h1>
${tresc}
<div class="wysylka"><button type="submit">Wyślij odpowiedzi</button><span id="odp-s" role="status"></span></div>
</form>
<script>${SKRYPT}${SKRYPT_WYSLANYCH}</script></body></html>`;
}

if (process.argv[1]?.endsWith('/decyzje.mjs')) {
  const [out, ...zrodla] = process.argv.slice(2);
  if (!out || !zrodla.length) { console.error('Użycie: decyzje.mjs <out.html> <decyzje.json> <do-sprawdzenia.json>'); process.exit(2); }
  const jest = zrodla.filter(existsSync).filter((z) => z.endsWith('.json'));
  const decyzje = zbierz(jest.map((z) => JSON.parse(readFileSync(z, 'utf8')).decyzje ?? []));
  if (!decyzje.length && !jest.some((z) => z.endsWith('/decyzje.json'))) process.exit(3);
  writeFileSync(out, strona(decyzje));
  console.log(`OK ${out}: ${decyzje.length}`);
}
