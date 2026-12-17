#!/usr/bin/env node
// Pasek „Wyślij wszystko” w każdym widoku (Andrzej 2026-12-14). Użycie: node pasek.mjs <widok.html>  (wstawia albo odświeża; bez zmian = bez zapisu)
// Moduł: zPaskiem(html) dla generatorów, bezPaska(html) przy składaniu strony sesji (ma jeden wspólny pasek).
// Wyłączenie w pliku: <meta name="widoki-pasek" content="nie">. Widok z własnym paskiem (Studio animacji, wybór stylu) zostaje nietknięty.
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const plik = (n) => readFileSync(new URL('../assets/' + n, import.meta.url), 'utf8');
const OD = '<!-- widoki:pasek -->', DO = '<!-- /widoki:pasek -->';
const BLOK = new RegExp(OD + '[\\s\\S]*?' + DO + '\\n?', 'g');
export const PASEK = `${OD}\n${plik('wyslij-wszystko.html')}<script>\n${plik('wyslij-wszystko.js')}</script>\n${DO}\n`;

export const bezPaska = (html) => html.replace(BLOK, '');
/** Przeglądarka nie przywraca starych wyborów po F5; skryptów nie ruszamy (HTML bywa w napisach JS). */
export const bezPrzywracania = (html) => html.split(/(<script\b[\s\S]*?<\/script>)/i)
  .map((k, i) => (i % 2 ? k : k.replace(/<(form|input|textarea|select)\b(?![^>]*\bautocomplete=)/gi, '<$1 autocomplete="off"'))).join('');

const WLASNY = /\sid="(wyslij-wszystko|studio-wyslij)"|<button\b[^>]*>\s*Wyślij wszystko/i;   // sam tekst w treści widoku nie wyłącza paska
export function zPaskiem(html, { wymus = false } = {}) {
  const s = bezPaska(html);
  if (!wymus && (/<meta name="widoki-pasek" content="nie">/i.test(s) || WLASNY.test(s))) return s;
  const h = bezPrzywracania(s), k = h.lastIndexOf('</body>');   // ostatni: tekst „</body>” bywa też w komentarzach
  return k < 0 ? h + PASEK : h.slice(0, k) + PASEK + h.slice(k);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = process.argv[2];
  if (!p) { console.error('Użycie: pasek.mjs <widok.html>'); process.exit(2); }
  const stary = readFileSync(p, 'utf8');
  if (/<meta name="widoki-pasek" content="nie">/i.test(stary)) process.exit(0);
  const nowy = zPaskiem(stary); if (nowy !== stary) writeFileSync(p, nowy);
}
