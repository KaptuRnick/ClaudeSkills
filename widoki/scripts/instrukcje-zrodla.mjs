// Źródła zakładki „Instrukcje” (instrukcje.mjs). Folder projektu (Instrukcje/) idzie cały. Wspólny ~/Projekty/Instrukcje/ tylko do projektu,
// którego dotyczy (Andrzej 2026-12-23, Głosówka 0210: „pokazywać wyłącznie rzeczy, które są gotowe do zaprezentowania mi”; Marka osobista
// miała 5 cudzych instrukcji Ideo w liczniku): pole `projekt:` pliku (kilka nazw po przecinku) = jedna z nazw projektu (--projekt: nazwa
// ze sprint-widok.sh, folder, nazwa Widoków online), bez wielkości liter i znaków innych niż litery i cyfry. Bez pola = nigdzie.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const klucz = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/** Czy instrukcja ze wspólnego folderu dotyczy projektu o którejś z nazw. */
export const dlaProjektu = (i, nazwy) => { const n = nazwy.map(klucz).filter(Boolean); return i.projekt.split(',').map(klucz).some((p) => p && n.includes(p)); };
const pliki = (f, wczytaj) => (existsSync(f) ? readdirSync(f).filter((p) => p.endsWith('.md')).sort().map((p) => wczytaj(join(f, p), readFileSync(join(f, p), 'utf8'))) : []);

/** argumenty CLI: <folder>... [--wspolny <folder>]... [--projekt <nazwa>]... → lista instrukcji (wczytaj: instrukcje.mjs). */
export function zbierz(arg, wczytaj) {
  const wlasne = [], wspolne = [], nazwy = [];
  for (let i = 0; i < arg.length; i++) {
    if (arg[i] === '--wspolny') wspolne.push(arg[++i]); else if (arg[i] === '--projekt') nazwy.push(arg[++i]); else wlasne.push(arg[i]);
  }
  return [...wlasne.flatMap((f) => pliki(f, wczytaj)), ...wspolne.flatMap((f) => pliki(f, wczytaj)).filter((i) => dlaProjektu(i, nazwy))];
}
