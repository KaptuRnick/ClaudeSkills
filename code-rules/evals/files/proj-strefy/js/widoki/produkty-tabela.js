// Widok PRODUKTY: tabela z sortowaniem po nagłówku i wierszem sum.
import { t } from '../i18n.js';
import { zl, liczba } from '../atomy/formaty.js';
import { PRODUKTY } from '../dane/produkty.js';

// --- definicja kolumn -------------------------------------------------------
const KOLUMNY = [
  { klucz: 'sku', etykieta: 'produkty.kol.sku', typ: 'tekst', wartosc: (p) => p.sku },
  { klucz: 'nazwa', etykieta: 'produkty.kol.nazwa', typ: 'tekst', wartosc: (p) => p.nazwa },
  { klucz: 'cena', etykieta: 'produkty.kol.cena', typ: 'kwota', wartosc: (p) => p.cena },
  { klucz: 'koszt', etykieta: 'produkty.kol.koszt', typ: 'kwota', wartosc: (p) => p.koszt },
];

// --- stan widoku ------------------------------------------------------------
const stan = { klucz: 'sku', kierunek: 1 };

// --- sortowanie -------------------------------------------------------------
function kolumna(klucz) {
  return KOLUMNY.find((k) => k.klucz === klucz);
}

function porownaj(a, b, kol) {
  const wa = kol.wartosc(a);
  const wb = kol.wartosc(b);
  if (kol.typ === 'tekst') {
    return String(wa).localeCompare(String(wb), 'pl') * stan.kierunek;
  }
  return (wa - wb) * stan.kierunek;
}

function posortowane() {
  const kol = kolumna(stan.klucz);
  return [...PRODUKTY].sort((a, b) => porownaj(a, b, kol));
}

function przelaczSortowanie(klucz) {
  if (stan.klucz === klucz) {
    stan.kierunek = -stan.kierunek;
  } else {
    stan.klucz = klucz;
    stan.kierunek = 1;
  }
}

// --- sumy -------------------------------------------------------------------
function sumy(lista) {
  return lista.reduce(
    (s, p) => ({ cena: s.cena + p.cena, koszt: s.koszt + p.koszt }),
    { cena: 0, koszt: 0 },
  );
}

// --- HTML -------------------------------------------------------------------
function strzalka(klucz) {
  if (stan.klucz !== klucz) return '';
  return stan.kierunek === 1 ? ' ▲' : ' ▼';
}

function klasaKomorki(kol) {
  return kol.typ === 'kwota' ? ' class="liczba"' : '';
}

function htmlKomorki(kol, p) {
  const w = kol.wartosc(p);
  if (kol.typ === 'kwota') {
    return `<td${klasaKomorki(kol)}>${zl(w)}</td>`;
  }
  return `<td>${w}</td>`;
}

function htmlNaglowka() {
  const komorki = KOLUMNY.map((kol) => {
    const tekst = `${t(kol.etykieta)}${strzalka(kol.klucz)}`;
    return `<th${klasaKomorki(kol)} data-sort="${kol.klucz}">${tekst}</th>`;
  });
  return `<tr>${komorki.join('')}</tr>`;
}

function htmlWiersza(p) {
  const komorki = KOLUMNY.map((kol) => htmlKomorki(kol, p));
  return `<tr data-sku="${p.sku}">${komorki.join('')}</tr>`;
}

function htmlStopki(lista) {
  const s = sumy(lista);
  return `<tr><td colspan="2">${t('produkty.suma')} (${liczba(lista.length)})</td>`
    + `<td class="liczba">${zl(s.cena)}</td>`
    + `<td class="liczba">${zl(s.koszt)}</td></tr>`;
}

function htmlTabeli() {
  const lista = posortowane();
  if (lista.length === 0) return `<p>${t('produkty.brak')}</p>`;
  return `<table class="tabela"><thead>${htmlNaglowka()}</thead>`
    + `<tbody>${lista.map(htmlWiersza).join('')}</tbody>`
    + `<tfoot>${htmlStopki(lista)}</tfoot></table>`;
}

// --- zdarzenia i start ------------------------------------------------------
function podepnijSortowanie(korzen) {
  const naglowek = korzen.querySelector('thead');
  if (!naglowek) return;
  naglowek.addEventListener('click', (e) => {
    const th = e.target.closest('th[data-sort]');
    if (!th) return;
    przelaczSortowanie(th.dataset.sort);
    rysuj(korzen);
  });
}

function rysuj(korzen) {
  korzen.innerHTML = `<h1>${t('produkty.tytul')}</h1>${htmlTabeli()}`;
  podepnijSortowanie(korzen);
}

export function renderujProdukty(korzen) {
  rysuj(korzen);
}
