// Formaty liczb i kwot (pl-PL) — wspólne dla wszystkich widoków.
const KWOTA = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

export const zl = (x) => KWOTA.format(x);

export const liczba = (x, miejsca = 0) => x.toLocaleString('pl-PL', {
  minimumFractionDigits: miejsca,
  maximumFractionDigits: miejsca,
});
