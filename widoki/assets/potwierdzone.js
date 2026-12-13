// Sekcja „Potwierdzone” (Andrzej 2026-12-11: „umrę od scrollowania przez opcje, które już zaznaczałem”). Wiersz, który Andrzej
// już ustawił (zmiana opcji albo przycisk „OK”) albo rozstrzygnął wcześniej (atrybut data-potw), chowa się do zwijanej sekcji
// na końcu bloku. Wybory przeżywają przerysowanie strony: localStorage pod kluczem bloku, pole = id wiersza + data-p wejścia.
// Wiersz z data-otworz (nowe pytanie do już potwierdzonego) wraca na wierzch raz na każdą wartość atrybutu.
// Zapamiętany wybór pamięta też stan z danych w chwili kliknięcia; gdy dane się od tego czasu zmieniły (agent rozstrzygnął
// inaczej), wybór przepada (2026-12-11: stare kliknięcie „Manekin” wracało mimo zmiany w danych). Wejścia oceniane: input[data-p].
// Skill widoki, assets/: generator widoku wkleja ten plik do swojego <script> i woła:
// potwierdzone(blok, klucz, selektorWiersza, selektorNaglowka?) po wstawieniu wierszy, przed pierwszym przeliczeniem widoku.
// Zwraca { nowe() }: id wierszy potwierdzonych w widoku (bez tych z data-potw), do wysyłki „Wyślij wszystko”.
function potwierdzone(blok, klucz, wiersz, naglowek) {
  let pam; try { pam = JSON.parse(localStorage.getItem(klucz)) ?? {}; } catch { pam = {}; }
  pam.w ??= {}; pam.p ??= {}; pam.o ??= {};
  const id = (w) => w.id.replace(/^w\d+-/, '');   // bez prefiksu zakładki strony sesji (zmienia się z kolejnością zakładek)
  const zapisz = () => { try { localStorage.setItem(klucz, JSON.stringify(pam)); } catch { /* bez pamięci: działa do przeładowania */ } };
  const tabela = blok.querySelector(wiersz)?.tagName === 'TR';
  // Stan wejścia z danych (zaznaczenie w HTML generatora), nie z klików: punkt odniesienia zapamiętanego wyboru.
  const wDanych = (w, i) => i.type === 'radio'
    ? ([...w.querySelectorAll(`input[data-p="${i.dataset.p}"]`)].find((r) => r.defaultChecked)?.value ?? null) : i.defaultChecked;
  blok.insertAdjacentHTML(tabela ? 'afterend' : 'beforeend', '<details class="potw" hidden><summary></summary>'
    + (tabela ? '<table class="potw-l"><tbody></tbody></table>' : '<div class="potw-l"></div>') + '</details>');
  const box = tabela ? blok.nextElementSibling : blok.lastElementChild, cel = box.querySelector(tabela ? 'tbody' : '.potw-l');
  const odNowa = () => {
    const n = cel.children.length;
    box.hidden = !n; box.querySelector('summary').textContent = `Potwierdzone (${n}): kliknij, żeby rozwinąć i zmienić`;
    if (naglowek) for (const h of blok.querySelectorAll(naglowek)) {
      let s = h.nextElementSibling, ma = false;
      while (s && !s.matches(naglowek) && !s.matches('details.potw')) { ma ||= s.matches(wiersz); s = s.nextElementSibling; }
      h.hidden = !ma;
    }
  };
  const schowaj = (w) => { if (!cel.contains(w)) cel.appendChild(w); odNowa(); };
  const potwierdz = (w) => { pam.p[id(w)] = 1; zapisz(); if (!cel.contains(w)) setTimeout(() => schowaj(w), 450); };
  for (const w of blok.querySelectorAll(wiersz)) {
    for (const i of w.querySelectorAll('input[data-p]')) {
      const kl = id(w) + '|' + i.dataset.p, z = pam.w[kl], [v, baza] = Array.isArray(z) ? z : [z, z];
      if (z === undefined) continue;
      if (baza !== wDanych(w, i)) { delete pam.w[kl]; zapisz(); continue; }
      i.checked = i.type === 'radio' ? i.value === v : v;
    }
    const ok = '<button type="button" class="potw-ok" title="Zostaje tak, jak jest">OK</button>';
    w.insertAdjacentHTML('beforeend', tabela ? `<td>${ok}</td>` : ok);
    const o = w.dataset.otworz; if (o && pam.o[id(w)] !== o) { delete pam.p[id(w)]; pam.o[id(w)] = o; zapisz(); }
    if ((w.dataset.potw && !o) || pam.p[id(w)]) schowaj(w);
  }
  const zdarzenie = (ev) => {
    const w = ev.target.closest(wiersz); if (!w) return;
    if (ev.type === 'click') { if (ev.target.closest('.potw-ok')) potwierdz(w); return; }
    const i = ev.target.closest('input[data-p]'); if (!i) return;
    pam.w[id(w) + '|' + i.dataset.p] = [i.type === 'radio' ? i.value : i.checked, wDanych(w, i)]; potwierdz(w);
  };
  for (const el of tabela ? [blok, box] : [blok]) { el.addEventListener('change', zdarzenie); el.addEventListener('click', zdarzenie); }
  odNowa();
  return { nowe: () => [...cel.children].filter((w) => !w.dataset.potw || w.dataset.otworz).map(id) };
}
