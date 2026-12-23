// Lista „Do sprawdzenia” jako karty (do-sprawdzenia.json): zmiana widoczna = numer, akcja, zrzut „tu stuknij” (ramka na
// miejscu do kliknięcia) i zrzut „ma się pokazać”; zmiana ukryta = co się zmieniło, jak sprawdzić, gdzie zobaczyć na teście
// (link), reguła do potwierdzenia i odpowiedź „OK” albo „Nie” (Andrzej 2026-12-18, 0152: ukryte tylko po zatwierdzeniu).
// Pod każdą kartą wynik jako nagłówek i stałe miejsce odpowiedzi: przełącznik „OK” i pole „Nie ok” do komentarza (Andrzej 2026-11-23).
// Zdjęcia z <katalog JSON>/zrzuty/NN-przed.png i NN-po.png (robi je skrypt projektu, SPRINT.md → Zrzuty), wklejone base64.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { decyzjeHtml } from './sprawdzenie-decyzje.mjs';
import { esc, inline } from './sprawdzenie-md.mjs';

const nr = (n) => String(n).padStart(2, '0');
function zdjecie(kat, n, rodzaj, alt) {
  const p = join(kat, 'zrzuty', `${nr(n)}-${rodzaj}.png`);
  return existsSync(p) ? `<img alt="${esc(alt)}" src="data:image/png;base64,${readFileSync(p).toString('base64')}">` : '';
}

/** Wynik (nagłówek) i odpowiedź: przełącznik „OK” (domyślnie wyłączony) i obok pole „Nie ok” — zwykły element do skomentowania
 *  w Lavishu jak reszta strony (Andrzej 2026-11-23). Przełączniki wysyła przycisk pod listą (sprawdzenie-skrypt.mjs). */
const przel = (klasa, etykieta, tekst) => `<label class="przel"><input type="checkbox" role="switch" class="${klasa}" aria-label="${etykieta}"><span class="tor" aria-hidden="true"></span>${tekst}</label>`;
function odpowiedz(p, wynik, nie = false) {
  const nieP = nie ? przel('odp-nie', `Punkt ${p.nr}: nie wydawać`, 'Nie') : '';
  return `<div class="odp">${wynik ? `<h3 class="ma-byc">${wynik}</h3>` : ''}<div class="odp-rzad"><div class="przelaczniki">${przel('odp-ok', `Punkt ${p.nr}: OK`, 'OK')}${nieP}</div><div class="nie-ok">Nie ok? Skomentuj to pole w Lavishu (punkt ${p.nr}).</div></div></div>`;
}

function kartaUi(p, kat) {
  const przed = zdjecie(kat, p.nr, 'przed', `Punkt ${p.nr}: ${p.akcja}`);
  const po = zdjecie(kat, p.nr, 'po', `Punkt ${p.nr}: ${p.wynik ?? ''}`);
  const fig = (img, opis) => `<figure>${img}<figcaption>${opis}</figcaption></figure>`;
  const zr = przed && po ? `<div class="zr">${fig(przed, 'tu stuknij')}<span class="strz">→</span>${fig(po, 'ma się pokazać')}</div>`
    : przed ? `<div class="zr jeden">${fig(przed, 'tak ma być')}</div>` : '';
  return `<article class="karta" id="punkt-${p.nr}" data-nr="${p.nr}"><header><span class="nr">${p.nr}</span><span class="akcja">${inline(p.akcja)}</span><span class="kod">${esc(p.kod ?? '')}</span></header>${zr}${odpowiedz(p, `Ma być: ${inline(p.wynik ?? '')}`)}</article>`;
}

/** Ukryta: `gdzie` = adres na teście, pod którym widać skutek; bez niego adres całego testu z listy. */
function kartaUkryta(p, adres) {
  const pole = (etykieta, w) => (w ? `<p><b>${etykieta}</b> ${inline(w)}</p>` : '');
  const cel = p.gdzie || adres;
  const link = cel ? `<p><b>Gdzie zobaczyć na teście:</b> <a href="${esc(cel)}" target="_blank" rel="noopener">${esc(p.gdzieOpis || cel)}</a></p>` : '';
  return `<article class="karta ukryta" id="punkt-${p.nr}" data-nr="${p.nr}"><header><span class="nr">${p.nr}</span><span class="akcja">${inline(p.akcja)}</span><span class="kod">${esc(p.kod ?? '')} · zmiana ukryta</span></header><div class="opis">${pole('Co się zmieniło:', p.zmiana)}${pole('Jak sprawdzić:', p.jak)}${link}</div>${odpowiedz(p, p.regula ? `Reguła: ${inline(p.regula)}` : '', true)}</article>`;
}

export function kartyHtml(lista, kat) {
  const adres = lista.adres ? `<p class="adres"><a href="${esc(lista.adres)}" target="_blank" rel="noopener">${esc(lista.adres)}</a></p>` : '';
  const pods = lista.podsumowanie ? `<p class="pods">${inline(lista.podsumowanie)}</p>` : '';
  // Punkt z opisem zmiany (`zmiana`), a bez `wynik`, to zmiana ukryta także bez flagi `ukryta` (2026-12-03: karta z pustym
  // „Ma być:” była bez sensu). Karta bez żadnego opisu dostaje czerwone ostrzeżenie, a generator wypisuje je na stderr.
  const ukryta = (p) => p.ukryta || (p.zmiana && !p.wynik);
  const bezOpisu = (lista.punkty ?? []).filter((p) => !p.w_pracy && (ukryta(p) ? !(p.zmiana || p.jak || p.regula) : !p.wynik)).map((p) => p.nr);
  if (bezOpisu.length) console.error(`widoki: punkty bez opisu (dodaj "wynik", a dla ukrytej "zmiana", "jak", "regula"): ${bezOpisu.join(', ')}`);
  const bezLinku = (lista.punkty ?? []).filter((p) => !p.w_pracy && ukryta(p) && !p.gdzie).map((p) => p.nr);
  if (bezLinku.length) console.error(`widoki: ukryte bez "gdzie" (adres na teście, pod którym widać skutek): ${bezLinku.join(', ')}`);
  const karty = (lista.punkty ?? []).map((p) => {
    if (p.w_pracy) return `<i data-w-pracy="${esc(`punkt ${p.nr}: ${p.w_pracy}`)}"></i>`;   // w pracy: bez karty, strona sesji wycina (w-pracy.mjs)
    const k = ukryta(p) ? kartaUkryta(p, lista.adres) : kartaUi(p, kat);
    return bezOpisu.includes(p.nr) ? k.replace('</header>', '</header><p class="brak-opisu">Brak opisu, co ma być: punkt do uzupełnienia przez agenta.</p>') : k;
  }).join('\n');
  // Decyzje nad kartami: nie mogą zginąć pod listą punktów (Andrzej 2026-11-23).
  return `<h1>Do sprawdzenia</h1>${adres}${pods}${decyzjeHtml(lista.decyzje)}<div class="karty">${karty}</div>`;
}
