// Niewysłane zaznaczenia i teksty w kopii online (checkboxy, wybory i pola tekstowe strony, np. akceptacje, wersy i opis w karcie decyzji Studio) przeżywają
// zamknięcie karty, jak pola komentarzy (komentarze.js). Klucz = atrybuty data-* i name pola + wartość, bo selektor zmienia się
// z każdą nową wersją strony. Pola z data-nie-wysylaj pamięta komentarze.js. Po wysyłce pamięć znika.
(() => {
  const KLUCZ = `widoki-zaznaczenia@${window.widokiProjekt}`, POLA = 'input[type=checkbox]:not([disabled]):not([data-nie-wysylaj]), input[type=radio]:not([disabled]):not([data-nie-wysylaj])';
  const TEKSTY = 'textarea:not([disabled]):not([readonly]):not([data-nie-wysylaj])';
  const wez = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } };
  const klucz = (p) => {
    const a = [...p.attributes].filter((x) => x.name.startsWith('data-')).map((x) => `${x.name}=${x.value}`);
    if (p.name) a.push(`name=${p.name}`);
    return a.length ? `${a.join('&')}|${p.matches(TEKSTY) ? 'tekst' : p.value}` : null;
  };
  const zapisz = () => {
    const stan = {};
    for (const p of document.querySelectorAll(POLA)) { const k = klucz(p); if (k && p.checked !== p.defaultChecked) stan[k] = p.checked; }
    for (const p of document.querySelectorAll(TEKSTY)) { const k = klucz(p); if (k && p.value !== p.defaultValue) stan[k] = p.value; }
    try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); } catch { /* bez pamięci działa dalej */ }
  };

  // Przywrócony wpis to wpis Andrzeja: pasek „Wyślij wszystko” liczy go jak ruszony ręką (2026-12-23: wklejony adres wracał po ponownym otwarciu
  // aplikacji, ale wysyłka mówiła „Nic nowego do wysłania”, bo pasek pomija zdarzenia skryptów).
  const przywrocone = (typ) => Object.assign(new Event(typ, { bubbles: true }), { widokiPrzywrocone: true });
  const stan = wez();
  for (const p of document.querySelectorAll(POLA)) {
    const k = klucz(p);
    if (k && k in stan && p.checked !== stan[k]) { p.checked = stan[k]; p.dispatchEvent(przywrocone('change')); }
  }
  for (const p of document.querySelectorAll(TEKSTY)) {
    const k = klucz(p);
    if (k && typeof stan[k] === 'string' && p.value !== stan[k]) { p.value = stan[k]; p.dispatchEvent(przywrocone('input')); }
  }
  zapisz();   // także to, co pasek „Wyślij wszystko” przywrócił po przeładowaniu tej samej karty przeglądarki
  document.addEventListener('change', (e) => { if (e.target.matches?.(POLA)) zapisz(); });
  document.addEventListener('input', (e) => { if (e.target.matches?.(TEKSTY)) zapisz(); });

  const poWysylce = window.widokiOnline.poWysylce;
  window.widokiOnline.poWysylce = () => {
    poWysylce();
    try { localStorage.removeItem(KLUCZ); } catch { /* jw. */ }
  };
})();
