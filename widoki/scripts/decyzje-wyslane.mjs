// Wysłana decyzja znika z listy (Andrzej 2026-12-16: na wierzchu tylko to, co czeka). Lokalnie w Lavishu: po udanej wysyłce
// (zdarzenie „widoki:wyslane” z paska) karta idzie do zwiniętej sekcji „Wysłane” razem z odpowiedzią i zostaje tam po
// przeładowaniu. Klucz ma treść karty, więc decyzja zadana inaczej wraca na wierzch. W kopii online robi to ukrywanie.js.
export const STYL_WYSLANYCH = `
.wyslane-dec{margin-top:24px}.wyslane-dec summary{cursor:pointer;font-weight:600;padding:10px 0}.wyslane-dec .karta{margin-top:12px;opacity:.75}
.wyslane-dec .odp{display:none}.wyslana-tresc{margin:0;padding:8px 16px 14px;font-weight:600}
`;

export const SKRYPT_WYSLANYCH = `
if (!window.widokiOnline) {
  const KLUCZ = 'widoki-decyzje-wyslane:' + location.pathname;
  const wez = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } };
  const karty = [...document.querySelectorAll('[data-decyzja]')].map((el) => ({ el, klucz: el.textContent.replace(/\\s+/g, ' ').trim() }));
  const odpowiedz = (el) => [el.querySelector('input:checked')?.dataset.tekst, el.querySelector('.nie-ok textarea')?.value.trim()].filter(Boolean).join('; ');
  const sekcja = window.document.createElement('details'), tytul = window.document.createElement('summary');
  sekcja.className = 'wyslane-dec'; sekcja.append(tytul);
  const schowaj = ({ el }, co) => {
    const p = window.document.createElement('p'); p.className = 'wyslana-tresc'; p.textContent = 'Wysłane: ' + co;
    el.querySelectorAll('input:checked').forEach((x) => { x.checked = false; });   // inaczej poszłoby drugi raz
    el.querySelector('.nie-ok textarea').value = '';
    el.append(p); sekcja.append(el);
    tytul.textContent = 'Wysłane: ' + sekcja.querySelectorAll('[data-decyzja]').length;
    if (!sekcja.isConnected) document.querySelector('.wysylka').before(sekcja);
  };
  for (const k of karty) if (k.klucz in wez()) schowaj(k, wez()[k.klucz]);
  window.document.addEventListener('widoki:wyslane', () => {
    const nowe = karty.map((k) => [k, odpowiedz(k.el)]).filter(([, co]) => co);
    // Zostają tylko decyzje z tej strony: rozstrzygnięte znikają z pliku, więc pamięć nie rośnie.
    const d = Object.fromEntries(Object.entries(wez()).filter(([t]) => karty.some((k) => k.klucz === t)));
    for (const [k, co] of nowe) { d[k.klucz] = co; schowaj(k, co); }
    try { localStorage.setItem(KLUCZ, JSON.stringify(d)); } catch { /* do przeładowania działa dalej */ }
  });
}
`;
