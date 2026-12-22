// Widok KONTAKTY: tabela kontaktów do dostawców.
import { t } from '../i18n.js';
import { KONTAKTY } from '../dane/kontakty.js';

const htmlWiersza = (k) => `<tr data-id="${k.id}"><td>${k.imie}</td><td>${k.telefon}</td></tr>`;

export function renderujKontakty(korzen) {
  korzen.innerHTML = `<h2>${t('kontakty.tytul')}</h2>`
    + `<table class="tabela"><thead><tr><th>${t('kontakty.kol.imie')}</th><th>${t('kontakty.kol.telefon')}</th></tr></thead>`
    + `<tbody>${KONTAKTY.map(htmlWiersza).join('')}</tbody></table>`;
}
