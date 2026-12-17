---
name: widoki
description: Widoki HTML dla pracy human-in-the-loop (backlog, plany, raporty, strona sesji sprintu) otwierane w przeglądarce przez Lavish. Użyj gdy trzeba pokazać człowiekowi backlog, plan, raport lub listę "co sprawdzić" w formie wizualnej, albo gdy user pisze "pokaż backlog w przeglądarce", "plan jako html", "strona sesji", "widok html". Pliki .md zostają źródłem prawdy; HTML to widok generowany lub edytor z eksportem do .md.
---

# widoki

Widok HTML dla człowieka. **Czat nadal podaje wszystko tekstowo jak dotąd; strona to alternatywa.** Plik .md jest źródłem prawdy (parsują go skille, hooki, git), HTML go tylko pokazuje.

## Zasady
1. Pliki: `docs/html/<kategoria>/` (`backlog/`, `plans/`, `reports/`, `sessions/`). Commitowane tylko `plans/` i `reports/`; `backlog/` i `sessions/` do `.gitignore`.
2. Otwieranie zawsze przez `scripts/lavish.sh <plik.html>` (Lavish przypięty do wersji, `npx`, Node 22+). **Nigdy `share`**: wrapper go blokuje (publiczny upload). Do udostępniania służą prywatne artefakty claude.ai. W sesji VSCode (`CLAUDE_CODE_ENTRYPOINT=claude-vscode` albo terminal VSCode; `env.sh` → `WIDOKI_VSCODE=1`) wrapper otwiera Lavish z `--no-open` i stronę przez `code --open-url` we wbudowanej przeglądarce VSCode; wymaga raz ustawienia VSCode `"workbench.browser.openLocalhostLinks": true` i restartu. Poza VSCode: przeglądarka systemowa.
3. Po otwarciu: `lavish.sh poll <plik>` tylko jako śledzony job tła harnessu (run_in_background), nigdy `nohup` / `&`. Bez pollu feedback ze strony czeka na serwerze.
4. Brak Node / Lavish: HTML działa jako zwykły plik w przeglądarce, bez adnotacji.
5. Styl: styl projektu, jeśli ma (makiety ekranów zawsze w stylu projektu), inaczej `assets/style.css`. HTML zaczyna się od `<!doctype html>`, plik samowystarczalny (CSS inline).
6. **Rysuj to, co łatwiej narysować niż opisać; resztę zostaw tekstem.** Do rysunku nadają się: wygląd ekranu przed i po zmianie, zależności i przepływy, kolejność w czasie, układ plików, kształt wykresu, wybór między opcjami. Tekst jest lepszy dla uzasadnień, warunków, wyjątków, krótkich list i wszystkiego, co obraz tylko by rozdmuchał. Obraz ma być szkicem do oceny okiem, nie wiernym projektem. Nie rysuj na siłę (wykres bez osi i podpisów jest gorszy niż zdanie), a każdy rysunek ma podpisy, które go tłumaczą.
7. Przy ręcznym pisaniu HTML najpierw `lavish.sh playbook <id>` (plan, table, comparison, input…).

## „Wyślij wszystko”: standard każdego widoku (Andrzej 2026-12-14)
Każda strona ma na dole **jeden** przycisk „Wyślij wszystko”. Wysyła zmienione teksty, wybrane opcje i zaznaczenia razem z komentarzami Lavisha. Powód: ręczne poprawki w polach przepadały, bo Lavish sam wysyła tylko komentarze.
- **Skąd się bierze:** `sesja.mjs` wstawia go do strony sesji, `lavish.sh <plik>` do każdego innego otwieranego pliku. Ręcznie: `node scripts/pasek.mjs <plik.html>`. Nie pisz własnego przycisku wysyłki ani własnego zbierania pól. Wyłączenie: `<meta name="widoki-pasek" content="nie">` (tylko strona bez niczego do odpowiedzi) albo `WIDOKI_PASEK=0`.
- **Co zbiera:** `input`, `textarea`, `select`, `contenteditable` ruszone ręką i inne niż na starcie. Jedna wiadomość na zakładkę, tag `wyslij-wszystko`, linia `- grupa · etykieta [id]: wartość`. Pomija szukajki, pola `readonly`, nawigację, `.bar` i pola wypełnione skryptem.
- **Pisząc widok:** to, na co Andrzej ma odpowiedzieć, jest polem, nie samym tekstem. Decyzja = `fieldset` z `legend`, radio (nic zaznaczone z góry, rekomendacja podpisana) i pole „Inaczej?”. Tekst do poprawienia = `textarea` z treścią w środku. Każde pole ma stałe `id` (radio: `name`) i czytelną etykietę.

| Atrybut | Działanie |
|---|---|
| `data-etykieta`, `data-grupa` (na polu / na bloku) | nazwy w wiadomości, gdy `label` albo nagłówek są niejasne |
| `data-nie-wysylaj` (pole albo blok) | pole pomocnicze, nie odpowiedź |
| `data-wyslij` (pole) | zbierz mimo tego, że widok ma własny formularz |
| `data-cala-strona` (`form`) | formularz sam zbiera całą stronę (Studio animacji) |

- **Na wierzchu tylko to, co czeka** (Andrzej 2026-12-14): pozycja z OK od razu idzie do zwiniętej sekcji „Rozstrzygnięte” (`details`), jej odnośnik znika z nawigacji, a u góry stoi lista „Czeka na Ciebie”. Odznaczenie OK przywraca ją na miejsce. Gdy agent zmieni treść zaakceptowanej pozycji, zdejmuje OK i pozycja wraca na wierzch.
- **Widok z własnym formularzem** (Pytania, Ciuch Ciuszki, Studio): pasek woła jego submit, formularz robi `preventDefault` i kolejkuje tylko nowości (`lavish.queuePrompt`, bez `sendQueuedPrompts`). Pól takiego widoku pasek drugi raz nie zbiera. Kontrakt: skill `ideo-app`, `references/widoki-aplikacji.md` §5.
- **Niewysłane zmiany** przeżywają przeładowanie strony (`sessionStorage`, ta sama karta przeglądarki i ten sam plik). Gdy agent zmienił w międzyczasie pole albo pytanie, wpis nie nadpisuje nowej treści, tylko idzie osobno z tagiem `wyslij-wszystko-stare`. Mimo to nie zapisuj pliku z innym `id` pól, gdy Andrzej właśnie go wypełnia.
- **Odbiór:** rozlicz każdą linię obu tagów: wpisz do źródła (.md), przebuduj widok, potwierdź przez `poll --agent-reply`. Bez Lavisha ta sama treść trafia do schowka i Andrzej wkleja ją w czat.
- Pliki: `assets/wyslij-wszystko.html` (wygląd), `assets/wyslij-wszystko.js` (zachowanie), `scripts/pasek.mjs`; test: `node --test tests/pasek.test.mjs`.

## Widoki
### Backlog (etap 1, gotowy)
```bash
node <skill>/scripts/backlog.mjs <backlog.md> docs/html/backlog/backlog.html --title "<Projekt> — Backlog"
<skill>/scripts/lavish.sh docs/html/backlog/backlog.html
```
Parser rozpoznaje dwa formaty: listę `- [ ] **KOD — tytuł** … · K · _typ_` pod nagłówkami `##`/`###`. Po zmianie backlogu: uruchom generator ponownie, Lavish odświeży stronę sam. Widok tylko do odczytu, ma wyszukiwarkę i filtry.

Drugi format (np. Lumenu): `# Grupa` + `## #NN [Priorytet] Tytuł` + pola `**Kontekst:**`, `**Co zrobić:**`…; wykrywany sam.

### Plan (etap 2)
Plan to plan jak w trybie planowania: cel, stan obecny i docelowy, podejście, pliki, kroki, weryfikacja, ryzyka. **Bez listy „Do sprawdzenia”** (powstaje po realizacji) **i bez pytań do Andrzeja** (zakładka „Decyzje”, niżej). Fakty sprawdzone w kodzie (ścieżki z numerami linii w podpisach).
Strona planu: kopiuj `assets/szablon-plan.html` (bloki: przed/po, diagram, oś czasu kroków, pliki, akceptacja) do `docs/html/plans/<data>-<temat>.html` i wypełniaj wg zasady 6 oraz playbooków `plan`, `diagram`, `comparison`. Szablon ma przykładowe dane w nawiasach `[…]`, które trzeba podmienić. Typowe bloki: cel (karty), szkic ekranu dziś / po zmianie, diagram zależności, diagram „co zostaje pod spodem”, oś czasu kroków, mapa plików z legendą, na końcu pole akceptacji planu. Każdy węzeł SVG z `id` i `<title>` (adnotacje w Lavish).
**Decyzje a plan** (Andrzej 2026-11-23): *przed startem sprintu* (plan czeka na akceptację) wybór w zakładce „Decyzje” aktualizuje plan: rozstrzygnięcie wpisane w treść, karta decyzji znika, wpis w „Historii uzgodnień”; to nie jest akceptacja planu, kod dopiero po wyraźnej akceptacji. *W trakcie sprintu na zatwierdzonym planie* decyzje i uwagi z testu (także zmieniające projekt) wdrażasz od razu i oddajesz jako punkty „Do sprawdzenia”; bez powrotu do planu, bez zdejmowania pieczęci i bez pytania o plan v+1.
**Akceptacja planu** (Andrzej: „działamy”, „ok, wdrażamy” itp.): zaraz po niej `node scripts/plan-zatwierdz.mjs <plan.html> <historia.json>` (JSON `{wersja, data, kto, uzgodnienia:[{wersja, element, komentarz, odpowiedz}]}`: każdy komentarz z Lavisha do planu, dosłownie, z tym, jak go rozwiązano; źródło `docs/html/sessions/komentarze.done`). Skrypt dopisuje `<meta name="widoki-plan" content="zatwierdzony;DATA;WERSJA">`, pieczęć pod tytułem i sekcję „Historia uzgodnień” przed stopką; ponowne uruchomienie podmienia. Zatwierdzony plan zostaje w repo (`plans/` jest commitowane) jako zapis tego, na co się umówiliśmy.
`scripts/plan.mjs <plan.md> <out.html> [--backlog B.md]` to tylko szybki podgląd tekstowy planu z .md; nie zastępuje strony wizualnej.

### Raport (etap 3) i strona sesji (etap 4)
- Raport końca sesji: `node scripts/raport.mjs <CHANGELOG.md> <nr> docs/html/reports/checkpoint-<nr>.html [--znaczniki znaczniki.json] [--szkice szkice.json]`. Karty wpisów z pierwszym zdaniem i „więcej”, oś statusów (test → GO → produkcja) z `znaczniki.json`, opcjonalne szkice ekranów (`{"#NN": "<svg/html>"}`, rysowane ręcznie wg zasady 6).
- Strona sesji: `node scripts/sesja.mjs docs/html/sessions/sesja.html --tab "Sesja=raport.html" --tab "Backlog=backlog.html" --tab "Plan=nowy.html,starszy.html"`: jedna strona z paskiem zakładek, widoki jako sekcje jednego dokumentu (bez iframe, bo Lavish komentuje tylko elementy głównego dokumentu). Izolacja w `scripts/sesja-widok.mjs`: style w `@scope` sekcji (`:root`, `html`, `body` → `:scope`), identyfikatory z prefiksem `w<N>-` (także `href="#…"`, `url(#…)`, `for`, `aria-*`), skrypty z `document` zawężonym do sekcji. Kilka plików w zakładce = wybór u góry zakładki (etykieta „data · tytuł · status” z `scripts/sesja-plany.mjs`; `sprint-widok.sh` daje do zakładki Plan 10 najnowszych planów). Po zmianie widoku wygeneruj go i stronę sesji ponownie. Nowy widok: unikaj `@keyframes` w `@scope` (generator wyjmuje je na zewnątrz) i handlerów `onclick="…"` (funkcje skryptu widoku są lokalne).
- **„Potwierdzone” (Andrzej 2026-12-11, z Ciuch Ciuszki):** `assets/potwierdzone.js` + `.css`: generator widoku wkleja je do swojego skryptu i woła `potwierdzone(blok, klucz, wiersz, naglowek?)`; wiersz z „OK” albo zmianą chowa się do zwiniętej sekcji „Potwierdzone”, `data-potw` = rozstrzygnięty wcześniej, `data-otworz` = nowe pytanie; wybór zapamiętany w `localStorage` przepada, gdy dane od tego czasu się zmieniły. Szczegóły: skill `ideo-app`, `references/widoki-aplikacji.md`.
- Dodatkowa zakładka projektu: plik `docs/html/sessions/zakladka-<Nazwa>.html` (np. przegląd kroków przewodnika jako karty z `sprawdzenie.mjs <inny.json> <zakladka-….html>`; zdjęcia z `<katalog JSON>/zrzuty/`). `sprint-widok.sh` dokłada ją sam po zakładce Sesja; usunięcie pliku zdejmuje zakładkę.
- **Zakładka „Instrukcje” (Andrzej 2026-12-17):** łopatologiczne instrukcje krok po kroku dla Andrzeja (Stripe, Fakturownia, panel Simply…), które robi sam i melduje „gotowe”. Źródła: `Instrukcje/*.md` w projekcie i wspólny `~/Projekty/Instrukcje/*.md`. Format pliku: na górze blok `---` / `stan: czeka` / `projekt: <Nazwa>` / `---`, potem `# Tytuł`, „Do czego”, sekcje `## Część…`, kroki `1. …` z pustą linią między nimi, bez sekretów. Plik bez bloku albo ze `stan: gotowe` idzie do zwiniętego „Zrobione”. Kroki to pola do odhaczania (pamiętane w przeglądarce, nie wysyłane); na końcu karty pola „Gotowe” i „Uwagi / problem” idą paskiem „Wyślij wszystko” (grupa „Instrukcja: <tytuł> (<plik>)”). Po „Gotowe” agent zmienia `stan` na `gotowe` i przekazuje wiadomość sesji, która instrukcję napisała. Generator `scripts/instrukcje.mjs` (woła go `sprint-widok.sh`, zapis `.md` w `Instrukcje/` odświeża stronę hookiem), test `tests/instrukcje.test.mjs`.
- **Czerwone zakładki = coś czeka, z liczbą w nawiasie (Andrzej 2026-12-03, twarda zasada od 2026-12-17):** zakładka strony sesji świeci na czerwono i ma „(N)” („Plan (1)”, „Do sprawdzenia (21)”), gdy któryś jej widok czeka na Andrzeja. **Czerwień liczona wyłącznie z liczby w nawiasie: 0 = zakładka neutralna, bez nawiasu, nigdy czerwona.** Ta sama zasada dotyczy selektora projektów. Co się liczy: karty punktów „Do sprawdzenia”, karty decyzji, plan bez pieczęci zatwierdzenia nie starszy niż ostatni zatwierdzony (opcja w wyborze planów z „● (1)”), każdy widok z `<meta name="widoki-uwaga" content="krótki powód">`. Liczba bierze się z `<meta name="widoki-uwaga-liczba" content="N">`, inaczej z pierwszej liczby w powodzie, inaczej 1. Zakładka z kilkoma widokami pokazuje na starcie pierwszy czekający, żeby czerwona zakładka nie otwierała się na czymś zatwierdzonym. Raport albo inny widok z pytaniami lub decyzjami dostaje meta od razu przy zapisie; po rozstrzygnięciu meta znika. Reguła: `scripts/sesja-uwaga.mjs`, test `tests/uwaga.test.mjs`.

- **Kopia online (Andrzej 2026-12-10, podgląd z telefonu przez Remote Control):** projekt z wykonywalnym `bin/widoki-online.sh` dostaje każdą nową wersję strony sesji na swój serwer (`sprint-widok.sh` woła go po `sesja.mjs`, także po komentarzu z Lavisha); skrypt projektu drukuje linię „widok online: <adres>”. Kopia bez Lavisha: odpowiedzi idą czatem („NN ok”, „D5: 1”). Pythio: `https://silverspice.pl/pythio/widoki/` (bez hasła; od 2026-12-16 z wysyłką komentarzy do `komentarze.queue` przez `bin/widoki-odbior.sh`; noindex).

### Podpięcie pod sprint-start, checkpoint i end-session (etap 5)
Skille sprintu uruchamiają **jedno polecenie**: `<S>/scripts/sprint-widok.sh <backlog.md> "<Projekt>"` (z korzenia repo). Skrypt tworzy `docs/html/{backlog,plans,reports,sessions}/`, dopisuje `docs/html/backlog/` i `docs/html/sessions/` do `.gitignore`, generuje backlog i stronę sesji (zakładki Plan i Sesja dołączają się same, gdy istnieją najnowsze pliki w `plans/` i `reports/`) i drukuje linię z adresem. Brak Node albo błąd generatora → jedna linia „widok HTML pominięty: <powód>”, kod 0.
**Czat zostaje pełny tekstowo; strona to dodatek, ale uruchomienie skryptu jest obowiązkowe.**
Moment wywołania:
- **sprint-start:** krok 2b, zaraz po stanie, PRZED triażem i pytaniami (triaż i pytanie o cel kończą turę; krok po nich nigdy się nie wykonywał). Po ustaleniu celu ponownie (backlog się zmienił). Plan wizualny (zasada 6) zaraz po ustaleniu celu, przed kodem: plik w `plans/`, zapis odświeża stronę sesji hookiem `hook-post.sh` (zakładka „Plan”). Plan nigdy jako tekst w czacie i nigdy jako osobny link.
- **sprint-checkpoint:** po kroku 5, w tej samej turze.
- **end-session:** po kroku 11: `node <S>/scripts/raport.mjs <CHANGELOG> <nr> docs/html/reports/checkpoint-<nr>.html --znaczniki <rejestr>` (szkice ekranów opcjonalnie), potem skrypt. Raport powstaje po commicie wydania i nie jest do niego dodawany.
Otwarcie w Lavish (`lavish.sh` + `poll` jako zadanie tła) tylko na prośbę użytkownika albo gdy chce adnotować; nigdy `share`.

### Po wgraniu na test: zakładka „Do sprawdzenia” jako karty ze zrzutami (od 2026-11-23, wymuszone hookami)
Widok ma pokazywać, nie opisywać (Andrzej 2026-11-23). Po każdym wgraniu na test agent zapisuje narzędziem Write `docs/html/sessions/do-sprawdzenia.json`
(projekt z linią „Zrzuty” w `SPRINT.md`; bez niej zapasowo `.md` z numerowaną listą):
```json
{ "adres": "<adres testu>", "podsumowanie": "<jedno zdanie: co weszło>", "punkty": [
  { "nr": 2, "kod": "#124a", "akcja": "Stuknij „Menu ›”", "wynik": "Otwiera się Menu",
    "zrzut": { "ekran": "<ekran startowy skryptu projektu>", "przed": [{ "kliknij": "<sel>" }], "wskaz": "<sel do obwiedzenia>",
               "akcja": [{ "kliknij": "<sel>" }], "po": true } },
  { "nr": 11, "kod": "#124d", "ukryta": true, "akcja": "<nazwa zmiany>", "zmiana": "<co się zmieniło>", "jak": "<jak sprawdzić>",
    "regula": "<zdanie reguły silnika do potwierdzenia>" } ] }
```
**Każdy punkt ma opis (Andrzej 2026-12-03):** zwykły punkt zawsze z niepustym `wynik` („Ma być: …”), zmiana ukryta z `"ukryta": true` i polami `zmiana`, `jak`, `regula`. Punkt bez opisu nie ma sensu: karta dostaje czerwone ostrzeżenie „Brak opisu”, a generator wypisuje numery na stderr (punkt z `zmiana` bez `wynik` rysuje się jako ukryty także bez flagi).
- **Decyzje mają własną zakładkę i nie powtarzają się nigdzie indziej** (Andrzej 2026-12-16: „Decyzję to osobna kategoria rozważań i ma mieć własną osobną zakładkę i nigdzie indziej się nie powtarzać”). Każde pytanie do Andrzeja (z planu, z backlogu, decyzje agentów) idzie tylko do `docs/html/sessions/decyzje.json`:
  ```json
  { "decyzje": [ { "id": "P1", "pytanie": "…", "kontekst": "o co chodzi, zrozumiale bez czytania planu", "ostrzezenie": "np. kasuje dane na produkcji: co dokładnie zniknie",
    "opcje": [{ "tekst": "…", "skutek": "co się stanie po wyborze" }], "rekomendacja": 0, "dlaczego": "…", "szkice": ["<svg…>"] } ] }
  ```
  Zapis odświeża stronę sesji (hook), zakładka „Decyzje” świeci na czerwono, gdy coś czeka. Nic nie jest zaznaczone z góry, pod opcjami stoi pole „Inaczej?”. W planie i w „Do sprawdzenia” nie ma kopii pytania, najwyżej odsyłacz `<a href="#Decyzje" data-do-zakladki="Decyzje">decyzja P1</a>`. **Akceptacja całego planu to nie decyzja**: zostaje polem na końcu planu. Odpowiedź przychodzi z tagiem `decyzje` (linia „Decyzja P1: 2. …” albo „Decyzja P1, inaczej: …”); rozstrzygnięcie wpisz do źródła (plan, backlog, dokument decyzji) i usuń z JSON; pusta lista zostawia zakładkę z napisem, że nic nie czeka. W czacie te same pytania z tymi samymi identyfikatorami. Pole `decyzje` w `do-sprawdzenia.json` (starszy zapis) też trafia do tej zakładki. Pliki: `decyzje.mjs`, `decyzje-wyslane.mjs`, `sprawdzenie-decyzje.mjs`.
- Każdy niepotwierdzony punkt, **także każda zmiana `ukryta`** (karta bez zdjęć: co, jak sprawdzić, reguła do potwierdzenia „NN tak ma działać”).
- Każda karta ma pod zrzutami wynik jako nagłówek („Ma być: …”, przy ukrytej „Reguła: …”) i **stałe miejsce odpowiedzi**: przełącznik „OK” (domyślnie wyłączony) i obok pole „Nie ok” — zwykły element, który Andrzej komentuje w Lavishu jak resztę strony (Andrzej 2026-11-23). Pod kartami pole **„Dodatkowe uwagi”** (obserwacje spoza zmian), a wysyłka idzie paskiem „Wyślij wszystko” na dole strony (od 2026-12-11; przycisk formularza „Wyślij odpowiedzi” jest ukryty): jedna wiadomość przez Lavish (tag `odpowiedzi-sprawdzenia`, linia „OK: 16, 20”) razem z komentarzami Lavisha (komentarz przy polu „Nie ok” punktu NN = uwaga do NN). Agent rozlicza każdy numer (OK → GO, komentarz → poprawka), dodatkowe uwagi wpisuje do backlogu w tej samej turze. Wszystko „ok” i brak uwag ⇒ checkpoint (zasada 9 `sprint-start`), nigdy koniec sesji. Pliki: `sprawdzenie-karty.mjs`, `sprawdzenie-styl.mjs`, `sprawdzenie-skrypt.mjs`.
- `zrzut`: `akcja` domyślnie kliknięcie `wskaz`; `"po": false` = tylko zdjęcie „ma być” (stan bez akcji). Brak `zrzut` = karta z samym tekstem.
- Zdjęcia robi skrypt projektu z `SPRINT.md` (linia „Zrzuty”, pierwszy fragment w backtickach) do `docs/html/sessions/zrzuty/NN-przed.png` i `NN-po.png`; `scripts/sprawdzenie.mjs` (+ `sprawdzenie-karty.mjs`, `sprawdzenie-md.mjs`) składa karty z obrazami w środku jako pierwszą zakładkę strony sesji. W czacie zostaje ta sama lista tekstowa (odpowiedzi „NN ok”).
- `hook-test.sh` (PostToolUse, Bash): komenda wgrania z `SPRINT.md` (linia „Wgranie”) → odświeża stronę, zostawia znacznik `docs/html/sessions/.wgranie-test`, każe zapisać listę;
- `hook-post.sh` (PostToolUse, Write|Edit, timeout 300): zapis `.json` → skrypt zrzutów, potem strona sesji; `.md`, planu albo raportu → strona sesji;
- `hook-stop.sh` (Stop): po wgraniu bez nowszej listy zatrzymuje zakończenie odpowiedzi (raz na turę).
**Niebieska ramka na skomentowanych miejscach** (Andrzej 2026-11-23): od razu po dodaniu komentarza (strona sesji słucha komunikatu Lavisha `lavish:queuedAnchors` i oznacza elementy z kolejki atrybutem `data-lavish-w-kolejce`), a po wysłaniu `scripts/sesja-komentarze.mjs` czyta `docs/html/sessions/komentarze.done` i obwodzi elementy z komentarzy nowszych od ostatniego zapisu listy `do-sprawdzenia.(json|md)`; `lavish-watch.sh` po odebraniu komentarza przerysowuje stronę sesji (`WIDOKI_LAVISH=0 sprint-widok.sh`, bez otwierania Lavisha). Zapis nowej listy po poprawce zdejmuje ramki.
**Odświeżenie w przeglądarce (Andrzej 2026-12-10, stała zasada):** Lavish przeładowuje stronę sam tylko w oknie połączonym z serwerem; okno po zerwanym połączeniu pokazuje starą wersję bez żadnego sygnału („widziałem cały czas starą i dlatego czekałem bez odpowiedzi”). `sprint-widok.sh` po każdym zapisie strony sesji czeka do 15 s na nowe wczytanie (`scripts/lavish-odswiezenie.mjs`, `artifact_revision` w `~/.lavish-axi/state.json`) i drukuje linię `odświeżenie: …` albo `UWAGA odświeżenie: …`. Przy `UWAGA` agent pisze Andrzejowi od razu, na początku odpowiedzi: „Odśwież stronę sesji (F5), jest nowa wersja”. Każda nowa wersja widoku = sprawdzona linia odświeżenia, nigdy założenie, że Andrzej ją widzi.
Okno Lavisha nie ma „Send & End”, „End session” ani „Publish link” (`scripts/lavish-latka.sh` na przypiętej wersji, wołany przez `lavish.sh`), a `sprint-widok.sh` otwiera sesję z `--reopen`, więc strona sesji zawsze wraca i jest aktualna.

### Triaż i edytory (kolejne etapy)
Zaplanowane, jeszcze niezbudowane: triaż zgłoszeń i edytory z eksportem do .md. Do czasu budowy: nie udawaj, że istnieją.
