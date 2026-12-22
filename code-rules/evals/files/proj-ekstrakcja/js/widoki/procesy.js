// Widok PROCESY: tabela procesów z kolejnością zmienianą przeciąganiem wierszy.
import { t } from '../i18n.js';
import { PROCESY } from '../dane/procesy.js';

const kolejnosc = PROCESY.map((p) => p.id);

const htmlWiersza = (id) => {
  const p = PROCESY.find((x) => x.id === id);
  return `<tr draggable="true" data-id="${p.id}"><td>${p.nazwa}</td><td class="liczba">${p.czasMin}</td></tr>`;
};

function przestaw(zrodlo, cel) {
  const z = kolejnosc.indexOf(zrodlo);
  const c = kolejnosc.indexOf(cel);
  if (z < 0 || c < 0 || z === c) return;
  kolejnosc.splice(c, 0, kolejnosc.splice(z, 1)[0]);
}

function podepnijPrzeciaganie(tbody, odswiez) {
  let zrodlo = null;
  const czysc = () => tbody.querySelectorAll('.przeciagany, .cel-upuszczenia')
    .forEach((w) => w.classList.remove('przeciagany', 'cel-upuszczenia'));

  tbody.addEventListener('dragstart', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr) return;
    zrodlo = tr.dataset.id;
    tr.classList.add('przeciagany');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', zrodlo);
  });

  tbody.addEventListener('dragover', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr || !zrodlo) return;
    e.preventDefault();
    tbody.querySelectorAll('.cel-upuszczenia').forEach((w) => w.classList.remove('cel-upuszczenia'));
    if (tr.dataset.id !== zrodlo) tr.classList.add('cel-upuszczenia');
  });

  tbody.addEventListener('drop', (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (!tr || !zrodlo) return;
    e.preventDefault();
    przestaw(zrodlo, tr.dataset.id);
    zrodlo = null;
    odswiez();
  });

  tbody.addEventListener('dragend', () => {
    zrodlo = null;
    czysc();
  });
}

export function renderujProcesy(korzen) {
  korzen.innerHTML = `<h2>${t('procesy.tytul')}</h2>`
    + `<table class="tabela"><thead><tr><th>${t('procesy.kol.nazwa')}</th>`
    + `<th class="liczba">${t('procesy.kol.czas')}</th></tr></thead><tbody></tbody></table>`;
  const tbody = korzen.querySelector('tbody');
  const rysuj = () => { tbody.innerHTML = kolejnosc.map(htmlWiersza).join(''); };
  podepnijPrzeciaganie(tbody, rysuj);
  rysuj();
}
