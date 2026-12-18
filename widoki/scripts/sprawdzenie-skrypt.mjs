// Wysyłka odpowiedzi z zakładek „Do sprawdzenia” i „Decyzje” (Lavish): punkty z włączonym „OK”, wybory i wpisy „Inaczej?” przy
// decyzjach, „Dodatkowe uwagi”. Każda zakładka kolejkuje jedną wiadomość, razem z komentarzami Lavisha (pole „Nie ok” przy
// karcie komentuje się jak resztę strony; sendQueuedPrompts wysyła wszystko).
export const SKRYPT = `
// „OK” i „Nie” przy zmianie ukrytej wykluczają się.
document.addEventListener('change', (e) => { const t = e.target; if (!t.checked || !t.matches('.odp-ok, .odp-nie')) return;
  t.closest('.przelaczniki')?.querySelectorAll('.odp-ok, .odp-nie').forEach((x) => { if (x !== t) x.checked = false; }); });
document.getElementById('odp-f').addEventListener('submit', (e) => {
  e.preventDefault();
  const s = document.getElementById('odp-s');
  const ok = [...document.querySelectorAll('[data-nr]')].filter((k) => k.querySelector('.odp-ok')?.checked).map((k) => k.dataset.nr);
  const nie = [...document.querySelectorAll('[data-nr]')].filter((k) => k.querySelector('.odp-nie')?.checked).map((k) => k.dataset.nr);
  // Kopia online podstawia własne pole „Inaczej?” (data-nie-wysylaj) i wysyła je sama.
  const decyzje = [...document.querySelectorAll('[data-decyzja]')].map((k) => { const w = k.querySelector('input:checked');
    return { id: k.dataset.decyzja, opcja: w?.value ?? '', tekst: w?.dataset.tekst ?? '', inaczej: k.querySelector('.nie-ok textarea:not([data-nie-wysylaj])')?.value.trim() ?? '' }; })
    .filter((d) => d.opcja || d.inaczej);
  const pole = document.getElementById('uwagi-t');
  const dodatkowe = pole?.value.trim() ?? '';
  if (!window.lavish?.queuePrompt) { s.textContent = 'Wysyłka działa tylko w Lavishu (adres http://127.0.0.1…).'; return; }
  const linie = [];
  if (ok.length) linie.push('OK: ' + ok.join(', '));
  if (nie.length) linie.push('NIE (ukryte, nie wydawać): ' + nie.join(', '));
  for (const d of decyzje) {
    if (d.opcja) linie.push('Decyzja ' + d.id + ': ' + d.opcja + '. ' + d.tekst);
    if (d.inaczej) linie.push('Decyzja ' + d.id + ', inaczej: ' + d.inaczej);
  }
  if (dodatkowe) linie.push('Dodatkowe uwagi (spoza zmian): ' + dodatkowe);
  const naglowek = pole ? 'Odpowiedzi „Do sprawdzenia” (OK → GO; NIE → zostaje prod-nogo, zapytać, co zmienić; komentarze przy „Nie ok” → poprawka; decyzje → wykonać):' : 'Odpowiedzi „Decyzje” (wpisać do źródeł, usunąć z decyzje.json i wykonać):';
  if (linie.length) window.lavish.queuePrompt(naglowek + '\\n' + linie.join('\\n'),
    { tag: pole ? 'odpowiedzi-sprawdzenia' : 'decyzje', text: linie.join(' | '), element: e.currentTarget, data: { ok, nie, decyzje, dodatkowe } });
  window.lavish.sendQueuedPrompts?.();
  s.textContent = 'Wysłane' + (ok.length ? ' (OK: ' + ok.join(', ') + ')' : '') + (nie.length ? ' (NIE: ' + nie.join(', ') + ')' : '') + '.';
});
`;
