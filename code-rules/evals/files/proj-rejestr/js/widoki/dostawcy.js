// Widok DOSTAWCY: tabela dostawców z czasem dostawy.
import { t } from '../i18n.js';
import { liczba } from '../atomy/formaty.js';
import { znakBraku } from '../atomy/brak-danych.js';
import { DOSTAWCY } from '../dane/dostawcy.js';

const czas = (d) => (d.czasDostawyDni == null ? znakBraku(t('dostawcy.brak-czasu')) : liczba(d.czasDostawyDni));

const htmlWiersza = (d) => `<tr><td>${d.nazwa}</td><td>${d.kraj}</td><td class="liczba">${czas(d)}</td></tr>`;

export function renderujDostawcy(korzen) {
  korzen.innerHTML = `<h2>${t('dostawcy.tytul')}</h2>`
    + `<table class="tabela"><thead><tr><th>${t('dostawcy.kol.nazwa')}</th><th>${t('dostawcy.kol.kraj')}</th>`
    + `<th class="liczba">${t('dostawcy.kol.czas')}</th></tr></thead>`
    + `<tbody>${DOSTAWCY.map(htmlWiersza).join('')}</tbody></table>`;
}
