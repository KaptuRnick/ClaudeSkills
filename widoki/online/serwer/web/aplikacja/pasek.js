// Pasek aplikacji Widoki na każdej stronie (Andrzej 2026-12-18, Głosówka 0159 i 0170–0172): lista projektów, zakładka „Mail”
// z liczbą ważnych maili i „Pliki dla koordynatora”. Liczba przy projekcie = sprawy czekające na Andrzeja; czerwień listy,
// gdy czeka coś w innym projekcie. Strona projektu ustawia window.widokiProjekt, strony Mail i Pliki window.widokiZakladka.
(() => {
  const BAZA = window.widokiBaza ?? '/widoki/', TEN = window.widokiProjekt ?? '', ZAKLADKA = window.widokiZakladka ?? 'projekt';
  const TEKSTY = { wybor: 'Wybierz projekt', pusty: 'Projekty…', wszystkie: 'Wszystkie projekty', mail: 'Mail', pliki: '📎 Pliki',
    pliki_opis: 'Pliki dla koordynatora', licznik: (n) => `ważne maile: ${n}`, nazwa: (p) => (p.liczba > 0 ? `${p.nazwa} (${p.liczba})` : p.nazwa) };
  const el = (z, w = {}) => Object.assign(document.createElement(z), w);
  const opcja = (value, textContent, w = {}) => el('option', { value, textContent, ...w });

  const gora = el('nav', { className: 'wo-gora' }), wybor = el('select');
  wybor.setAttribute('aria-label', TEKSTY.wybor);
  const mail = el('a', { href: `${BAZA}mail/`, textContent: TEKSTY.mail }), licznik = el('span', { className: 'wo-licznik', hidden: true });
  const pliki = el('a', { href: `${BAZA}pliki/`, textContent: TEKSTY.pliki, title: TEKSTY.pliki_opis });
  pliki.setAttribute('aria-label', TEKSTY.pliki_opis);
  mail.append(licznik);
  for (const [nazwa, a] of [['mail', mail], ['pliki', pliki]]) if (ZAKLADKA === nazwa) a.setAttribute('aria-current', 'page');
  if (ZAKLADKA === 'projekt') wybor.setAttribute('aria-current', 'page');
  gora.append(wybor, mail, pliki);
  document.body.prepend(gora);
  if (TEN) try { localStorage.setItem('widoki-projekt', TEN); } catch { /* bez pamięci działa dalej */ }

  const pusty = opcja('', TEKSTY.pusty, { hidden: true });
  const ustaw = () => { wybor.value = TEN; };
  const pokaz = (projekty) => {
    wybor.replaceChildren(pusty, ...projekty.map((p) => opcja(p.skrot, TEKSTY.nazwa(p))), el('hr'), opcja('#lista', TEKSTY.wszystkie));
    wybor.classList.toggle('uwaga', projekty.some((p) => p.skrot !== TEN && p.liczba > 0));
    ustaw();
  };
  pokaz(TEN ? [{ skrot: TEN, nazwa: window.widokiNazwa ?? TEN, liczba: 0 }] : []);
  wybor.addEventListener('change', () => {
    if (wybor.value === '#lista') location.href = `${BAZA}#lista`;
    else if (wybor.value) location.href = `${BAZA}${encodeURIComponent(wybor.value)}/`;
  });
  addEventListener('pageshow', ustaw);   // powrót „wstecz”: lista znów pokazuje bieżący projekt
  fetch(`${BAZA}projekty.php`, { cache: 'no-store' }).then((r) => r.json()).then(pokaz).catch(() => { /* bez sieci: tylko ten projekt */ });

  addEventListener('widoki-mail', ({ detail: d }) => {
    licznik.textContent = d.czeka; licznik.hidden = !d.czeka;
    licznik.setAttribute('aria-label', TEKSTY.licznik(d.czeka));
  });
})();
