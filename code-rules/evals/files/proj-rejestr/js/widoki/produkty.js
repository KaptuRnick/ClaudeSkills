// Widok PRODUKTY: tabela z wyszukiwarką na żywo (wzorzec: docs/mechanizmy.md → Wyszukiwarka tabeli).
import { t } from '../i18n.js';
import { zl } from '../atomy/formaty.js';
import { pasujeWiersz, podswietlTrafienia, podepnijSzukanie } from '../atomy/szukanie-tabeli.js';
import { PRODUKTY } from '../dane/produkty.js';

const htmlWiersza = (p) => `<tr><td>${p.sku}</td><td>${p.nazwa}</td><td class="liczba">${zl(p.cena)}</td></tr>`;

export function renderujProdukty(korzen) {
  korzen.innerHTML = `<h2>${t('produkty.tytul')}</h2>`
    + `<input class="szukaj" type="search" placeholder="${t('rama.szukaj-tabela')}">`
    + `<table class="tabela"><thead><tr><th>${t('produkty.kol.sku')}</th><th>${t('produkty.kol.nazwa')}</th>`
    + `<th class="liczba">${t('produkty.kol.cena')}</th></tr></thead><tbody></tbody></table>`;
  const tbody = korzen.querySelector('tbody');

  const rysuj = (fraza = '') => {
    tbody.innerHTML = PRODUKTY.filter((p) => pasujeWiersz(htmlWiersza(p), fraza)).map(htmlWiersza).join('');
    podswietlTrafienia(tbody, fraza);
  };

  podepnijSzukanie({ pole: korzen.querySelector('.szukaj'), odswiez: rysuj });
  rysuj();
}
