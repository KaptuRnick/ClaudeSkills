// Zakładki strony sesji, w których coś czeka na Andrzeja, świecą na czerwono z liczbą w nawiasie: „Plan (1)”.
// Twarda zasada (Andrzej 2026-12-17): czerwień liczona wyłącznie z tej samej liczby, która stoi w nawiasie; 0 = zakładka
// neutralna, bez nawiasu. Co się liczy: karty punktów „Do sprawdzenia”, karty decyzji, plan bez pieczęci zatwierdzenia
// (nie starszy niż ostatni zatwierdzony plan tej zakładki; starsze niezatwierdzone to archiwum) i każdy widok z
// <meta name="widoki-uwaga" content="powód">; liczba z <meta name="widoki-uwaga-liczba" content="N">, inaczej pierwsza
// liczba z powodu, inaczej 1.
import { basename } from 'node:path';

const dataPliku = (plik) => /^(\d{4}-\d{2}-\d{2})/.exec(basename(plik))?.[1] ?? '';
const zatwierdzony = (html) => /<meta name="widoki-plan" content="zatwierdzony;/i.test(html);
const ile = (html, re) => (html.match(re) ?? []).length;

function zMeta(html) {
  const meta = /<meta name="widoki-uwaga" content="([^"]*)">/i.exec(html);
  if (!meta) return null;
  const jawna = /<meta name="widoki-uwaga-liczba" content="(\d+)">/i.exec(html)?.[1];
  const liczba = Number(jawna ?? /\d+/.exec(meta[1])?.[0] ?? 1);
  return { powod: meta[1] || 'do decyzji', liczba };
}

function zPlanu(html, plik, plany) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(basename(plik)) || !plik.includes('/plans/') || zatwierdzony(html)) return null;
  const ostatniZatwierdzony = plany.filter((p) => zatwierdzony(p.html)).map((p) => dataPliku(p.plik)).sort().at(-1) ?? '';
  return dataPliku(plik) >= ostatniZatwierdzony ? { powod: 'plan do akceptacji', liczba: 1 } : null; // ten sam dzień też: plany z jednej sesji
}

/** { powod, liczba } albo null (nic nie czeka). `plany`: wszystkie widoki zakładki ({ html, plik }), do reguły planów. */
export function uwagaWidoku(html, plik, plany) {
  const u = zMeta(html) ?? (() => {
    const punkty = ile(html, /<article class="karta[^"]*" id="punkt-/g);
    const decyzje = ile(html, /<article class="karta decyzja"/g);
    if (punkty) return { powod: 'punkty do sprawdzenia', liczba: punkty + decyzje };
    if (decyzje) return { powod: 'decyzje do podjęcia', liczba: decyzje };
    return zPlanu(html, plik, plany);
  })();
  return u && u.liczba > 0 ? u : null;
}

/** Sam powód (zgodność wstecz). */
export const powodUwagi = (html, plik, plany) => uwagaWidoku(html, plik, plany)?.powod ?? null;

// Wybór w bloku zatwierdzenia planu (fieldset[data-zatwierdzenie]: „Zatwierdzam plan” / „Nie zatwierdzam”) od razu zdejmuje
// liczbę widoku z zakładki: ruch jest po stronie agenta. Po F5 pasek przywraca niewysłany wybór, stąd ponowne liczenie.
export const SKRYPT_UWAGI = `(()=>{const licz=()=>document.querySelectorAll('section[data-zakladka]').forEach((s)=>{
const b=document.querySelector('nav.sesja-zakladki button[data-i="'+s.dataset.zakladka+'"]');if(!b)return;let n=0;
s.querySelectorAll(':scope > [data-widok][data-liczba]').forEach((w)=>{const ok=!!w.querySelector('[data-zatwierdzenie] input[type=radio]:checked');
const o=s.querySelector('option[value="'+w.dataset.widok+'"]');if(o)o.textContent=o.textContent.replace(/^● \\(\\d+\\) /,'');
if(o&&!ok)o.textContent='● ('+w.dataset.liczba+') '+o.textContent;if(!ok)n+=+w.dataset.liczba});
b.textContent=b.dataset.n+(n?' ('+n+')':'');b.classList.toggle('uwaga',n>0)});
document.addEventListener('change',(e)=>{if(e.target.closest?.('[data-zatwierdzenie]'))licz()});setTimeout(licz,800)})();`;

export const STYL_UWAGI = `[data-zatwierdzenie] .powod{display:none}
[data-zatwierdzenie]:has(input[value="nie zatwierdzam"]:checked) .powod{display:block}
nav.sesja-zakladki button.uwaga{background:#c62828;color:#fff;font-weight:600}
nav.sesja-zakladki button.uwaga::before{content:"● "}
nav.sesja-zakladki button.uwaga[aria-selected=true]{background:#c62828;box-shadow:inset 0 -3px 0 #fff}`;
