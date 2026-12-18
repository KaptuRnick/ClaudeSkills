// Pasek projektów nad stroną projektu (plan wspólnych Widoków, 2026-12-17): „Projekty” wraca do listy, wybór przełącza
// projekt, „Pliki” otwiera wysyłkę plików dla koordynatora. Liczba w nawiasie = sprawy czekające na Andrzeja; czerwień
// tylko przy liczbie > 0. Ostatni wybór pamięta urządzenie.
(() => {
  const BAZA = window.widokiBaza ?? '/widoki/', TEN = window.widokiProjekt;
  const TEKSTY = { lista: 'Projekty', wybor: 'Wybierz projekt', pliki: '📎 Pliki', pliki_opis: 'Pliki dla koordynatora', nazwa: (p) => p.liczba > 0 ? `${p.nazwa} (${p.liczba})` : p.nazwa };
  const gora = document.createElement('div');
  gora.className = 'wo-gora';
  const lista = Object.assign(document.createElement('a'), { href: BAZA, textContent: `← ${TEKSTY.lista}` });
  const wybor = document.createElement('select');
  wybor.setAttribute('aria-label', TEKSTY.wybor);
  const pliki = Object.assign(document.createElement('a'), { href: `${BAZA}pliki/`, textContent: TEKSTY.pliki, title: TEKSTY.pliki_opis });
  pliki.setAttribute('aria-label', TEKSTY.pliki_opis);
  gora.append(lista, wybor, pliki);
  document.body.prepend(gora);
  try { localStorage.setItem('widoki-projekt', TEN); } catch { /* bez pamięci działa dalej */ }

  const pokaz = (projekty) => {
    wybor.replaceChildren(...projekty.map((p) => Object.assign(document.createElement('option'), { value: p.skrot, textContent: TEKSTY.nazwa(p), selected: p.skrot === TEN })));
    wybor.classList.toggle('uwaga', projekty.some((p) => p.skrot !== TEN && p.liczba > 0));
  };
  pokaz([{ skrot: TEN, nazwa: window.widokiNazwa ?? TEN, liczba: 0 }]);
  wybor.addEventListener('change', () => { location.href = `${BAZA}${encodeURIComponent(wybor.value)}/`; });
  fetch(`${BAZA}projekty.php`, { cache: 'no-store' }).then((r) => r.json()).then(pokaz).catch(() => { /* bez sieci: tylko ten projekt */ });
})();
