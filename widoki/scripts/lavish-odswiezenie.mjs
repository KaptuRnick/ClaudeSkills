// Czy przeglądarka wczytała nową wersję strony (Andrzej 2026-12-10: „widoki się nie odświeżają, kiedy pojawia się ich nowa
// wersja; widziałem cały czas starą i dlatego czekałem bez odpowiedzi”). Lavish przeładowuje stronę sam tylko wtedy, gdy okno
// jest z nim połączone; zerwane połączenie niczego nie zgłasza. Każde wczytanie strony w przeglądarce podbija
// `artifact_revision` sesji w ~/.lavish-axi/state.json, więc brak podbicia po zapisie = okno pokazuje starą wersję.
// Użycie: node lavish-odswiezenie.mjs rewizja <plik.html>             → numer wczytania (pusto: brak sesji Lavisha)
//         node lavish-odswiezenie.mjs czekaj <plik.html> <rewizja> [s] → jedna linia z wynikiem (domyślnie czeka 15 s)
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const [tryb, plik, przed, sekundy = '15'] = process.argv.slice(2);
const sciezka = resolve(plik ?? '');

function rewizja() {
  try {
    const stan = JSON.parse(readFileSync(`${homedir()}/.lavish-axi/state.json`, 'utf8'));
    const sesja = Object.values(stan.sessions ?? {}).find((s) => s.file === sciezka);
    return sesja ? { nr: Number(sesja.artifact_revision ?? 0), url: sesja.url } : null;
  } catch {
    return null;
  }
}

if (tryb === 'rewizja') {
  console.log(rewizja()?.nr ?? '');
} else if (tryb === 'czekaj') {
  const start = Number(przed);
  if (przed === undefined || przed === '' || Number.isNaN(start)) process.exit(0); // bez sesji Lavisha nie ma czego sprawdzać
  const koniec = Date.now() + Number(sekundy) * 1000;
  let r = rewizja();
  while ((r?.nr ?? start) <= start && Date.now() < koniec) {
    await new Promise((ok) => setTimeout(ok, 1000));
    r = rewizja();
  }
  if (r && r.nr > start) console.log(`odświeżenie: przeglądarka wczytała nową wersję strony (wczytanie ${r.nr})`);
  else console.log(`UWAGA odświeżenie: okno ${r?.url ?? 'Lavisha'} NIE wczytało nowej wersji (brak połączenia z Lavishem albo strona zamknięta). Napisz Andrzejowi od razu w czacie, na początku odpowiedzi: „Odśwież stronę sesji (F5), jest nowa wersja”.`);
}
