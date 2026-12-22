# Projektowanie atomowe — gdzie ma trafić nowy kod

Poziomy to **role w składaniu aplikacji**, nie warstwy techniczne. Dzięki temu mały element można złożyć w większy i użyć
ponownie, a zmiana jednego poziomu nie rozlewa się na pozostałe.

## Poziomy (od najmniejszego)
| Poziom | Co to jest | Przykłady | Zna |
|---|---|---|---|
| Atom | najmniejszy element z jedną rolą, bez wiedzy o otoczeniu | pole, przycisk, formatowanie kwoty, „+ dodaj", tooltip | tylko tokeny i i18n |
| Komponent | kilka atomów i jedno zachowanie | wyszukiwarka tabeli (pole + filtr + podświetlenie), wiersz edytowalny z „×" | atomy |
| Sekcja | blok ekranu składający komponenty do jednego celu | sekcja KONTAKTY w modalu, tabela z paskiem filtrów | komponenty i atomy; dane dostaje z góry |
| Ekran / modal | rama, złożenie sekcji, spięcie stanu i zdarzeń | modal Dostawca, widok Produkty | sekcje i niżej |
| Logika | reguły, obliczenia, zapis, API — bez UI | wyliczenie marży, walidacja, zapis | tylko inną logikę |

**Zależności tylko w dół:** ekran → sekcja → komponent → atom. UI może wołać logikę, logika nie zna UI. Atom nie importuje
komponentu, komponent nie zna ekranu, sekcje nie importują się nawzajem (to, co wspólne, schodzi poziom niżej).

## Trzy pytania przed napisaniem pliku (w tej kolejności)
1. **Czy to już istnieje?** Rejestr i grep (`standaryzacja.md`). Jest — użyj. Jest prawie — rozszerz istniejące, nie kopiuj.
2. **Jaki to poziom?** Nazwij go w planie („plik X — atom", „plik Y — sekcja"). Jeśli plik robi dwa poziomy naraz, to są
   dwa pliki. Obliczenia, filtr i walidacja nie siedzą w kodzie widoku.
3. **Czy przyda się w drugim miejscu?** Mechanizm generyczny (filtr, picker, przeciąganie, tooltip) → atom lub komponent we
   wspólnym miejscu i wpis w rejestrze. Specyfika jednego ekranu → zostaje w sekcji, nadal oddzielona od logiki.

## Mapowanie na stack
Jeśli projekt ma już konwencję (CLAUDE.md, istniejące foldery), trzymaj się jej. Domyślnie:
- **Web (JS/TS/React):** `atomy/` (współdzielone), folder per ekran lub modal (`modale/<modal>/`: plik ekranu, `sekcja-*.js`,
  zdarzenia), `model/` (logika bez DOM).
- **Android Compose:** atom i komponent to małe `@Composable` bez stanu domenowego; sekcja i `Screen` składają je; stan i
  logika w ViewModelu lub osobnym pliku, nie w composable.
- **SwiftUI:** małe `View`; ViewModel albo Store poza widokiem.
- **Backend (Python, PHP, Go):** handler cienki → serwis (logika) → repozytorium lub klient (I/O); „atomy" to czyste funkcje
  pomocnicze.

Przykład konwencji projektowej (Omnilist): modal = folder `js/modale/<modal>/` — plik modalu (rama, lista sekcji, spięcie
zdarzeń), `sekcja-*.js` (zawartość sekcji), pliki atomów i wierszy, logika bez DOM osobno (zapis, walidacja); wspólne cegiełki
w `js/atomy/`, opisane w `docs/mechanizmy.md`.

## Kontrola po zmianie (krok 6 listy)
Dla każdego nowego lub zmienionego pliku: czy poziom zgadza się z rolą? Czy importy idą w dół? Czy logika jest poza kodem
widoku? Czy to, co powstało jako wielokrotnego użytku, leży we wspólnym miejscu i ma wpis w rejestrze?

## Typowe błędy
- Atom, który zna rodzica (import z modalu, odwołanie do konkretnego ekranu).
- Uproszczona kopia atomu „na szybko" zamiast użycia istniejącego.
- Filtr, licznik albo walidacja wewnątrz widoku lub `@Composable`.
- Zbiorczy `utils.js` albo podział po warstwie technicznej (`handlers.js`, `render.js` dla wszystkich ekranów naraz). Pliki,
  które zmieniają się razem, trzymaj razem — folder per ekran.
