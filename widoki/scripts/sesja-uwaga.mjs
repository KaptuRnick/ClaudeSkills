// Zakładki strony sesji, w których jest coś do sprawdzenia, świecą na czerwono (Andrzej 2026-12-03, stała zasada):
// „Do sprawdzenia” z co najmniej jedną kartą punktu, „Decyzje” z co najmniej jedną decyzją, plan bez pieczęci zatwierdzenia (nie starszy niż ostatni zatwierdzony
// plan tej zakładki; starsze niezatwierdzone to archiwum) i każdy widok z <meta name="widoki-uwaga" content="…">
// (raport z pytaniami albo decyzjami do podjęcia; treść to krótki powód, pokazywany w podpowiedzi zakładki).
import { basename } from 'node:path';

const dataPliku = (plik) => /^(\d{4}-\d{2}-\d{2})/.exec(basename(plik))?.[1] ?? '';
const zatwierdzony = (html) => /<meta name="widoki-plan" content="zatwierdzony;/i.test(html);

/** Powód uwagi widoku albo null. `plany`: wszystkie widoki zakładki ({ html, plik }), do reguły planów. */
export function powodUwagi(html, plik, plany) {
  const meta = /<meta name="widoki-uwaga" content="([^"]*)">/i.exec(html);
  if (meta) return meta[1] || 'do decyzji';
  if (/<article class="karta[^"]*" id="punkt-/.test(html)) return 'punkty do sprawdzenia';
  if (/<article class="karta decyzja"/.test(html)) return 'decyzje do podjęcia';
  if (!/^\d{4}-\d{2}-\d{2}/.test(basename(plik)) || !plik.includes('/plans/') || zatwierdzony(html)) return null;
  const ostatniZatwierdzony = plany.filter((p) => zatwierdzony(p.html)).map((p) => dataPliku(p.plik)).sort().at(-1) ?? '';
  return dataPliku(plik) >= ostatniZatwierdzony ? 'plan do akceptacji' : null; // ten sam dzień też: plany z jednej sesji
}

export const STYL_UWAGI = `nav.sesja-zakladki button.uwaga{background:#c62828;color:#fff;font-weight:600}
nav.sesja-zakladki button.uwaga::before{content:"● "}
nav.sesja-zakladki button.uwaga[aria-selected=true]{background:#c62828;box-shadow:inset 0 -3px 0 #fff}`;
