// Strona „Pliki dla koordynatora”: każdy wybrany plik dostaje wiersz z paskiem postępu, wysyłka po kolei (wysylanie.js).
// Projekt wstępnie ten, który był ostatnio otwarty we Widokach (projekty.js zapisuje go w localStorage).
(() => {
  const T = JSON.parse(document.getElementById('teksty').textContent);
  const lista = document.getElementById('lista');
  const projekt = document.getElementById('projekt');
  const uwagi = document.getElementById('uwagi');
  const MAX = Number(lista.dataset.max);
  const BLEDY = { 413: 'za_duzy', 429: 'za_czesto', 507: 'pelno', sha256: 'niezgodne' };

  const wstaw = (szablon, ...wartosci) => wartosci.reduce((t, w) => t.replace('%s', w), szablon).replace('%%', '%');
  const rozmiar = (b) => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} kB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`;
  try {
    const ostatni = localStorage.getItem('widoki-projekt');
    for (const o of projekt.options) o.selected = !!ostatni && o.dataset.skrot === ostatni;
  } catch { /* bez pamięci: ogólne */ }

  let kolejka = Promise.resolve(), trwa = 0;

  const wiersz = (plik) => {
    const li = document.createElement('li');
    const pasek = Object.assign(document.createElement('progress'), { max: plik.size || 1, value: 0 });
    const stan = Object.assign(document.createElement('span'), { textContent: T.czeka });
    li.append(Object.assign(document.createElement('b'), { textContent: plik.name }), pasek, stan);
    lista.prepend(li);
    return { li, pasek, stan };
  };

  const dodaj = (plik) => {
    const w = wiersz(plik);
    const koniec = (klasa, tekst) => { w.li.className = klasa; w.stan.textContent = tekst; };
    if (plik.size > MAX) return koniec('blad', wstaw(T.za_duzy, rozmiar(plik.size)));
    const meta = { projekt: projekt.value, opis: uwagi.value };
    const postep = (mam, ponawia) => {
      w.pasek.value = mam;
      w.stan.textContent = wstaw(ponawia ? T.ponawia : T.wysyla, rozmiar(mam), rozmiar(plik.size), Math.floor(100 * mam / (plik.size || 1)));
    };
    trwa++;
    kolejka = kolejka
      .then(() => window.wyslijPlik(plik, meta, postep))
      .then((wynik) => koniec('gotowe', wstaw(wynik.sprawdzone ? T.gotowe : T.gotowe_bez, rozmiar(plik.size))))
      .catch((e) => koniec('blad', BLEDY[e.kod] ? T[BLEDY[e.kod]] : wstaw(T.blad, e.kod ?? e.message)))
      .finally(() => { trwa--; });
  };

  for (const pole of [document.getElementById('pliki'), document.getElementById('aparat')]) {
    pole.addEventListener('change', () => { [...pole.files].forEach(dodaj); pole.value = ''; });
  }
  addEventListener('beforeunload', (e) => { if (trwa > 0) { e.preventDefault(); e.returnValue = T.opusc; } });
})();
