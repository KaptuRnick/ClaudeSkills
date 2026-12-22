// Po udanej wysyłce znika to, na co Andrzej odpowiedział wyborem (OK, wariant, akceptacja), zostaje to, co czeka na niego
// (2026-12-16). Sama uwaga albo komentarz nie chowa punktu (DS9, Andrzej 2026-12-22: „Powinna zostawać widoczna do momentu, kiedy nie
// dostaniesz jednoznacznego potwierdzenia, że zapadł ostateczny wybór lub zaakceptowałem propozycję”): zostaje z dopiskiem „Wysłane…”.
// Pamięta urządzenie: klucz zawiera treść punktu, więc punkt zmieniony po odpowiedzi pojawia się znowu.
(() => {
  const KLUCZ = `widoki-online-wyslane@${window.widokiProjekt}`, ILE_PAMIETAC = 400;
  const TEKSTY = { ukryte: (n) => `Wysłane i ukryte: ${n}.`, koniec: 'Nic tu na Ciebie nie czeka.', pokaz: 'Pokaż', schowaj: 'Ukryj', wyslane: 'Wysłane', uwaga: 'uwaga' };
  const PUNKTY = 'article[data-nr], article[data-decyzja], fieldset[data-grupa]';
  const wez = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } };
  const zapisz = (d) => { try { localStorage.setItem(KLUCZ, JSON.stringify(Object.fromEntries(Object.entries(d).slice(-ILE_PAMIETAC)))); } catch { /* do przeładowania działa dalej */ } };
  const skrot = (t) => { let h = 5381; for (const z of t) h = (h * 33 + z.codePointAt(0)) >>> 0; return h.toString(36); };

  // Klucze liczone raz, na starcie: później w punktach przybywa dopisek „Wysłane…”.
  const punkty = [...document.querySelectorAll(PUNKTY)].map((el) => ({
    el, widok: el.closest('[data-widok]') ?? document.body,
    klucz: `${el.dataset.nr ?? el.dataset.decyzja ?? el.dataset.grupa}|${skrot(el.textContent.replace(/\s+/g, ' ').trim())}`,
  }));
  const zaznaczone = (el) => [...el.querySelectorAll('input[type=radio], input[type=checkbox]')].filter((p) => p.checked && !p.defaultChecked);
  const odpowiedz = (el) => [
    ...zaznaczone(el).map((p) => (p.matches('.odp-ok') ? 'OK' : p.dataset.tekst ?? p.closest('label')?.textContent.trim() ?? '')),
    ...[...el.querySelectorAll('textarea')].filter((t) => t.value.trim() && t.value !== t.defaultValue).map((t) => `${TEKSTY.uwaga}: ${t.value.trim()}`),
    ...(el.matches('.wo-komentarz') || el.querySelector('.wo-komentarz') ? [TEKSTY.uwaga] : []),
  ].filter(Boolean).join('; ').slice(0, 300);

  const wybrano = (co) => !co.startsWith(TEKSTY.uwaga);   // odpowiedź zaczyna się od wyborów; sama uwaga = bez wyboru (działa też dla starszych wpisów)
  const pasek = (widok) => {
    const p = document.createElement('div'), opis = document.createElement('span'), b = document.createElement('button');
    p.className = 'wo-ukryte'; b.type = 'button'; p.append(opis, b); opis.setAttribute('role', 'status');
    b.addEventListener('click', () => { widok.classList.toggle('wo-pokaz-wyslane'); rysuj(); });
    (widok.querySelector('h1') ?? widok.firstElementChild).after(p);
    return { p, opis, b };
  };
  const paski = new Map();
  function rysuj() {
    const wyslane = wez();
    for (const { el, klucz } of punkty) {
      const jest = klucz in wyslane;
      el.classList.toggle('wo-wyslany', jest && wybrano(wyslane[klucz].co));
      el.querySelector(':scope > .wo-odpowiedz')?.remove();
      if (!jest) continue;
      const d = document.createElement('p');
      d.className = 'wo-odpowiedz'; d.textContent = `${TEKSTY.wyslane} ${wyslane[klucz].kiedy}: ${wyslane[klucz].co}`;
      el.append(d);
    }
    for (const widok of new Set(punkty.map((x) => x.widok))) {
      const jego = punkty.filter((x) => x.widok === widok), n = jego.filter((x) => x.el.matches('.wo-wyslany')).length;
      if (!n && !paski.has(widok)) continue;
      if (!paski.has(widok)) paski.set(widok, pasek(widok));
      const { p, opis, b } = paski.get(widok);
      p.hidden = !n;
      opis.textContent = [TEKSTY.ukryte(n), n === jego.length && TEKSTY.koniec].filter(Boolean).join(' ');
      b.textContent = widok.matches('.wo-pokaz-wyslane') ? TEKSTY.schowaj : TEKSTY.pokaz;
    }
    // Nagłówek „Do Twojej decyzji” nie zostaje nad pustym miejscem.
    for (const s of document.querySelectorAll('section.decyzje')) s.classList.toggle('wo-wyslany', !s.querySelector('article:not(.wo-wyslany)'));
  }

  const poWysylce = window.widokiOnline.poWysylce;   // z komentarze.js: czyści pola, więc odpowiedzi zbieramy przed nią
  window.widokiOnline.poWysylce = () => {
    const d = wez(), kiedy = new Date().toLocaleString('pl-PL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
    for (const { el, klucz } of punkty) {
      const co = odpowiedz(el);
      if (!co) continue;
      delete d[klucz]; d[klucz] = { co, kiedy };   // najświeższe na końcu: stare wypadają pierwsze
      for (const p of zaznaczone(el)) p.checked = false;   // inaczej poszłoby drugi raz z następną wysyłką
      el.querySelectorAll('textarea').forEach((t) => { t.value = t.defaultValue; });   // także pole opisu w karcie decyzji (2026-12-21: ta sama uwaga szła dwa razy)
    }
    zapisz(d); poWysylce(); rysuj();
  };
  rysuj();
})();
