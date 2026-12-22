// Komentarze w kopii online: pole uwagi przy każdym punkcie i decyzji oraz tryb „Komentuj” (stuknij dowolny element).
// Niewysłane wpisy i przełączniki „OK” przeżywają zamknięcie karty (localStorage).
(() => {
  const KLUCZ = `widoki-online@${window.widokiProjekt}`, { selektor, karta } = window.widokiOnline;
  const wez = () => { try { return JSON.parse(localStorage.getItem(KLUCZ)) ?? {}; } catch { return {}; } };
  const stan = { pola: {}, zaznaczone: {}, komentarze: [], ...wez() };
  const zapisz = () => { try { localStorage.setItem(KLUCZ, JSON.stringify(stan)); } catch { /* bez pamięci działa dalej */ } };
  const czysty = (t) => (t ?? '').replace(/\s+/g, ' ').trim();

  // Pole uwagi zamiast „Skomentuj to pole w Lavishu”. Klucz z treścią punktu: ten sam numer przy innym pytaniu to inne pole.
  const uwagi = [...document.querySelectorAll('article[data-nr] .nie-ok, article[data-decyzja] .nie-ok')].map((div) => {
    const k = div.closest('article'), nr = k.dataset.nr, klucz = `${nr ?? k.dataset.decyzja}|${czysty(k.querySelector('.akcja')?.textContent).slice(0, 80)}`;
    const t = document.createElement('textarea');
    t.rows = 2; t.dataset.nieWysylaj = ''; t.placeholder = nr ? 'Nie ok? Napisz, co poprawić' : 'Inaczej? Napisz';
    t.setAttribute('aria-label', nr ? `Punkt ${nr}: uwaga` : `Decyzja ${k.dataset.decyzja}: inaczej`);
    t.value = stan.pola[klucz] ?? '';
    t.addEventListener('input', () => { if (t.value.trim()) stan.pola[klucz] = t.value; else delete stan.pola[klucz]; zapisz(); });
    div.replaceChildren(t); div.classList.add('wo-uwaga');
    for (const p of k.querySelectorAll('.odp-ok, .odp-nie, input[type=radio]')) {
      p.dataset.nieWysylaj = '';   // wysyła je formularz listy; pasek dołożyłby je drugi raz
      const kp = `${klucz}|${p.matches('.odp-nie') ? 'nie' : p.value}`;   // „OK” i „Nie” mają tę samą wartość „on”
      if (stan.zaznaczone[kp]) p.checked = true;
      p.addEventListener('change', () => {
        for (const x of Object.keys(stan.zaznaczone)) if (x.startsWith(`${klucz}|`)) delete stan.zaznaczone[x];
        if (p.checked) stan.zaznaczone[kp] = 1;
        zapisz();
      });
    }
    return { t, klucz, k, opis: nr ? `Punkt ${nr}, nie ok` : `Decyzja ${k.dataset.decyzja}, inaczej` };
  });

  // „Dodatkowe uwagi” wysyła formularz listy; tutaj tylko przeżywają przeładowanie (nowa wersja strony, zamknięta aplikacja).
  const dodatkowe = document.querySelector('section.uwagi textarea');
  if (dodatkowe) {
    dodatkowe.value ||= stan.dodatkowe ?? '';
    dodatkowe.addEventListener('input', () => { stan.dodatkowe = dodatkowe.value; zapisz(); });
  }

  const okno = document.createElement('dialog');
  okno.className = 'wo-okno';
  okno.innerHTML = '<label for="wo-tresc">Komentarz</label><blockquote></blockquote><textarea id="wo-tresc" rows="4" data-nie-wysylaj></textarea>'
    + '<div><button type="button" data-usun>Usuń</button><button type="button" data-ok>Zapisz</button></div>';
  document.body.append(okno);
  const tresc = okno.querySelector('textarea');
  const obwiedz = () => {
    document.querySelectorAll('.wo-komentarz').forEach((e) => e.classList.remove('wo-komentarz'));
    for (const c of stan.komentarze) { try { document.querySelector(c.selektor)?.classList.add('wo-komentarz'); } catch { /* element zniknął z nowej wersji */ } }
    przycisk.textContent = stan.komentarze.length ? `Komentuj (${stan.komentarze.length})` : 'Komentuj';
  };
  const przycisk = document.createElement('button');
  przycisk.type = 'button'; przycisk.className = 'wo-tryb'; przycisk.setAttribute('aria-pressed', 'false');
  przycisk.addEventListener('click', () => {
    const jest = document.body.classList.toggle('wo-komentuje');
    przycisk.setAttribute('aria-pressed', String(jest));
  });
  // Pasek „Wyślij wszystko” albo własny formularz strony z data-cala-strona (np. studio animacji, #studio-wyslij); ten drugi
  // dostaje przyciski skryptem strony, czasem po nas, więc czekamy na nie.
  const wstaw = () => { const b = document.querySelector('#wyslij-wszystko button, form[data-cala-strona] button'); b?.before(przycisk); return !!b; };
  if (!wstaw()) { const o = new MutationObserver(() => { if (wstaw()) o.disconnect(); }); o.observe(document.body, { childList: true, subtree: true }); }

  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('wo-komentuje') || e.target.closest('#wyslij-wszystko, form[data-cala-strona], .wo-okno, .sesja-zakladki, .wo-pasek, .wo-nowa, .wo-gora, .wo-ukryte, .wm-panel')) return;
    e.preventDefault(); e.stopPropagation();
    const s = selektor(e.target), wycinek = czysty(e.target.innerText || e.target.alt).slice(0, 300);
    const inne = () => stan.komentarze.filter((c) => c.selektor !== s);
    okno.querySelector('blockquote').textContent = wycinek.slice(0, 120);
    tresc.value = stan.komentarze.find((c) => c.selektor === s)?.tekst ?? '';
    const gdzie = karta(e.target), wiersz = e.target.closest('[data-komentarz-wiersz]');   // element zbierający komentarze w wiersze (plakietka czasu Wideo animacji): komentarz idzie do strony, element zostaje czysty
    if (wiersz) tresc.value = '';   // przy kliknięciu: nowa wersja strony mogłaby już nie mieć tej karty
    const koniec = (tekst) => { if (wiersz) { if (tekst) wiersz.dispatchEvent(new CustomEvent('widoki-komentarz-wiersz', { detail: { tekst, wycinek }, bubbles: true })); okno.close(); return; }
      stan.komentarze = tekst ? [...inne(), { selektor: s, karta: gdzie, wycinek, tekst }] : inne(); zapisz(); obwiedz(); okno.close(); };
    okno.querySelector('[data-ok]').onclick = () => koniec(tresc.value.trim());
    okno.querySelector('[data-usun]').onclick = () => koniec('');
    okno.showModal(); tresc.focus();
  }, true);

  window.widokiOnline.wlasne = () => [
    ...uwagi.filter((u) => u.t.value.trim()).map((u) => ({ tekst: `${u.opis}: ${u.t.value.trim()}`, tag: 'komentarz', opis: czysty(u.k.querySelector('.akcja')?.textContent), selektor: selektor(u.k), karta: karta(u.k) })),
    ...stan.komentarze.map((c) => ({ tekst: c.tekst, tag: 'komentarz', opis: c.wycinek, selektor: c.selektor, karta: c.karta ?? '' })),
  ];
  window.widokiOnline.poWysylce = () => {
    uwagi.forEach((u) => { u.t.value = ''; });
    if (dodatkowe) dodatkowe.value = '';
    stan.pola = {}; stan.zaznaczone = {}; stan.komentarze = []; stan.dodatkowe = ''; zapisz(); obwiedz();
  };
  obwiedz();
})();
