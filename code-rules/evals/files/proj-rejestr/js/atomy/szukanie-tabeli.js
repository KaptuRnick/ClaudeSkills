// Wyszukiwarka tabeli na żywo — jeden mechanizm dla wszystkich tabel (zob. docs/mechanizmy.md).
export function normalizujFraze(tekst) {
  return String(tekst ?? '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

// Wiersz pasuje, gdy fraza jest pusta albo występuje w którejkolwiek widocznej komórce.
export function pasujeWiersz(htmlWiersza, fraza) {
  if (!fraza) return true;
  const tekst = String(htmlWiersza).replace(/<[^>]*>/g, ' ');
  return normalizujFraze(tekst).includes(fraza);
}

// Komórki z trafieniem dostają klasę .trafienie (styl: css/szukanie.css).
export function podswietlTrafienia(tbody, fraza) {
  for (const td of tbody.querySelectorAll('td')) {
    const trafiona = Boolean(fraza) && normalizujFraze(td.textContent).includes(fraza);
    td.classList.toggle('trafienie', trafiona);
  }
}

// Pole nad tabelą: po każdej zmianie wywołuje odswiez(frazaZnormalizowana).
export function podepnijSzukanie({ pole, odswiez }) {
  pole.addEventListener('input', () => odswiez(normalizujFraze(pole.value)));
}
