# i18n i tokeny stylów — zero tekstów i „magicznych" wartości w kodzie

Obie reguły chronią przed tym samym: treść i wygląd rozsiane po komponentach. Tekst wklejony w kod nie da się przetłumaczyć
ani poprawić w jednym miejscu; kolor wpisany czterdzieści razy zamienia zmianę motywu w przeszukiwanie komponentów.
Rozwiązanie jest to samo — **jedno miejsce prawdy**: słownik dla tekstów, zestaw tokenów dla wyglądu.

## i18n — każdy tekst dla użytkownika przez zasoby
- Każdy tekst, który zobaczy użytkownik (słowo, zdanie, etykieta, `placeholder`, tooltip, `contentDescription`, komunikat
  błędu), idzie przez zasoby i18n — np. `strings.xml` + `stringResource`, `i18n.t(...)`, słowniki — wg stacku. Nigdy nie
  jest wpisany w kod.
- Wyjątek: czyste glify i symbole (`›`, `✓`, `∅`, `·`), emoji i szablony liczbowe (`"${rows}×${cols}"`, `"$d"`) — to nie
  jest treść do tłumaczenia.
- Nowy tekst → od razu klucz w zasobach. W projektach wielojęzycznych komplet języków jest bramą przed produkcją
  (WayPoint: PL `values/` + EN `values-en/`).
- Bramka przed wpisaniem literału (`Text("…")`, `placeholder="…"`): zapytaj „czy to zobaczy użytkownik?". Jeśli tak,
  najpierw klucz, potem kod. Bramka nie jest sugestią — literał, który prześlizgnął się do kodu, kosztuje później
  przeszukiwanie całej aplikacji.

## Tokeny stylów — każda wartość wyglądu z jednego zestawu
- Każdy kolor, odstęp, rozmiar czcionki, promień, cień i czas animacji pochodzi z **jednego centralnego zestawu tokenów**
  i nigdy nie jest wpisany na sztywno w komponencie.
- Implementacja zależy od stacku, zasada nie: web → zmienne CSS w `:root` (albo motyw Tailwind / SCSS); Compose →
  `MaterialTheme` lub własny `Theme.kt`; SwiftUI → asset catalog + `Color.nazwa`.
- **Test kontrolny:** „chcę zmienić kolorystykę całej aplikacji" musi oznaczać edycję jednego pliku z tokenami. Jeśli
  wymaga przeszukiwania komponentów, tokeny są w złym miejscu. Ten sam test dla trybu ciemnego i zmiany gęstości interfejsu.
- Nazwy **semantyczne, nie dosłowne**: `--kolor-ostrzezenie`, nie `--zolty`; `--odstep-sekcji`, nie `--16px`. Dosłowna
  nazwa blokuje zmianę motywu (co zrobisz, gdy ostrzeżenie ma być pomarańczowe, a `--zolty` siedzi w 30 miejscach?).
- Jeden plik stylów globalnych to jeszcze nie tokeny. Plik z 40 wklejonymi `#c00020` łamie regułę tak samo jak style
  rozsiane po komponentach — tylko mniej boli przy szukaniu.
- Wyjątek: wartości bez znaczenia semantycznego i bez szans na powtórzenie (`flex: 1`, `z-index: 1` w izolowanym kontekście,
  `border: 0`).
- Bramka przed wpisaniem koloru lub odstępu w komponencie: dodaj token, potem użyj. Dotyczy też jednorazowej poprawki stylu.
- Tokeny też podlegają strefom długości: gdy zestaw rośnie ponad 100 linii, podziel go wg domen (kolory, odstępy,
  typografia) — „jedno miejsce prawdy" to jeden folder, a zmiana kolorystyki nadal dotyka jednego pliku.
