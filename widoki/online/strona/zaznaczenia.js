// Niewysłane zaznaczenia w kopii online (checkboxy i wybory strony, np. akceptacje i zatwierdzenia wersów Studio) przeżywają
// zamknięcie karty, jak pola komentarzy (komentarze.js). Klucz = atrybuty data-* i name pola + wartość, bo selektor zmienia się
// z każdą nową wersją strony. Pola z data-nie-wysylaj pamięta komentarze.js. Po wysyłce pamięć znika.
(() => {
  const KLUCZ = `widoki-zaznaczenia@${window.widokiProjekt}`, POLA = 'input[type=checkbox]:not([disabled]):not([data-nie-wysylaj]), input[type=radio]:not([disabled]):not([data-nie-wysylaj])';
  const wez = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } };
  const klucz = (p) => {
    const a = [...p.attributes].filter((x) => x.name.startsWith('data-')).map((x) => `${x.name}=${x.value}`);
    if (p.name) a.push(`name=${p.name}`);
    return a.length ? `${a.join('&')}|${p.value}` : null;
  };
  const zapisz = () => {
    const stan = {};
    for (const p of document.querySelectorAll(POLA)) { const k = klucz(p); if (k && p.checked !== p.defaultChecked) stan[k] = p.checked; }
    try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); } catch { /* bez pamięci działa dalej */ }
  };

  const stan = wez();
  for (const p of document.querySelectorAll(POLA)) {
    const k = klucz(p);
    if (k && k in stan && p.checked !== stan[k]) { p.checked = stan[k]; p.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  document.addEventListener('change', (e) => { if (e.target.matches?.(POLA)) zapisz(); });

  const poWysylce = window.widokiOnline.poWysylce;
  window.widokiOnline.poWysylce = () => {
    poWysylce();
    try { localStorage.removeItem(KLUCZ); } catch { /* jw. */ }
  };
})();
