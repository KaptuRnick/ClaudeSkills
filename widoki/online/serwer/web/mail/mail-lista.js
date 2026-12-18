// Zakładka „Mail”, wygląd listy. Treść pochodzi z cudzych maili: wstawiana wyłącznie jako tekst, nigdy jako HTML.
(() => {
  const M = window.widokiMail;
  const TEKSTY = { zrob: 'Zrób: ', termin: 'Termin: ', tresc: 'Pokaż treść', zalatwione: 'Załatwione', przywroc: 'Przywróć', podejrzany: 'podejrzany',
    nieoceniony: 'Nie udało się ocenić tego maila, sprawdź go w poczcie.', zalaczniki: 'Załączniki: ', pusto: 'Nic ważnego na Ciebie nie czeka.',
    grupaZalatwione: (n) => `Załatwione (${n})`, grupaPominiete: (n) => `Pominięte z ostatnich 7 dni (${n})` };
  const KATEGORIE = { praca: 'praca', pytanie: 'pytanie', pieniadze: 'pieniądze', umowa: 'umowa', termin: 'termin', konto: 'konto', uczelnia: 'uczelnia', rodzina: 'rodzina', inne: 'inne' };

  const el = (znacznik, klasa, tekst) => {
    const e = document.createElement(znacznik);
    if (klasa) e.className = klasa;
    if (tekst !== undefined) e.textContent = tekst;
    return e;
  };
  const rozwijane = (tytul, zawartosc) => { const d = el('details'); d.append(el('summary', '', tytul), ...zawartosc); return d; };
  const data = (iso) => new Date(iso).toLocaleString('pl-PL', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

  function karta(m, gotowy, przelacz) {
    const k = el('article'), gora = el('header'), b = el('button', '', gotowy ? TEKSTY.przywroc : TEKSTY.zalatwione);
    gora.append(el('span', 'kategoria', KATEGORIE[m.kategoria] ?? m.kategoria), el('b', '', m.od), el('time', '', data(m.kiedy)));
    k.append(gora, el('h2', '', m.temat), el('p', '', m.nieoceniony ? TEKSTY.nieoceniony : m.streszczenie));
    if (m.zrob) k.append(el('p', 'zrob', TEKSTY.zrob + m.zrob));
    if (m.termin) k.append(el('p', 'termin', TEKSTY.termin + m.termin));
    if (m.zalaczniki?.length) k.append(el('p', 'cichy', TEKSTY.zalaczniki + m.zalaczniki.join(', ')));
    if (m.tresc) k.append(rozwijane(TEKSTY.tresc, [el('p', 'cichy', `${m.adres} → ${m.konto}`), el('pre', '', m.tresc)]));
    b.type = 'button'; b.addEventListener('click', () => przelacz(m.id));
    k.append(b);
    return k;
  }
  const wiersz = (m) => {
    const w = el('p', 'wiersz');
    w.append(el('b', '', m.od), ` ${m.temat} `, el('time', '', data(m.kiedy)));
    if (m.podejrzany) w.append(' ', el('span', 'podejrzany', TEKSTY.podejrzany));
    return w;
  };

  /** Elementy listy: czekające, potem zwinięte załatwione i pominięte. `gotowe` = zbiór id odhaczonych na tym urządzeniu. */
  M.lista = (maile, gotowe, przelacz) => {
    const wazne = maile.filter((m) => m.wazne), czeka = wazne.filter((m) => !gotowe.has(m.id)), zrobione = wazne.filter((m) => gotowe.has(m.id)), reszta = maile.filter((m) => !m.wazne);
    return [
      ...(czeka.length ? czeka.map((m) => karta(m, false, przelacz)) : [el('p', 'pusto', TEKSTY.pusto)]),
      ...(zrobione.length ? [rozwijane(TEKSTY.grupaZalatwione(zrobione.length), zrobione.map((m) => karta(m, true, przelacz)))] : []),
      ...(reszta.length ? [rozwijane(TEKSTY.grupaPominiete(reszta.length), reszta.map(wiersz))] : []),
    ];
  };
})();
