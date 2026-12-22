# Mechanizmy — rejestr (jeden mechanizm na funkcję)

Zanim zbudujesz coś, co przypomina pozycję z tej listy, użyj istniejącego mechanizmu albo przenieś go z miejsca, w którym
działa — nie pisz od nowa. Nowy mechanizm lub nowe miejsce użycia dopisz w tej samej turze. Ścieżki względem katalogu
głównego projektu.

## Tabele
| Mechanizm | Gdzie | Użycie | Style / tokeny | Używają |
|---|---|---|---|---|
| Wyszukiwarka tabeli na żywo — filtruje po wszystkich widocznych kolumnach, komórki-trafienia podświetlone | `js/atomy/szukanie-tabeli.js` | pole `<input class="szukaj">` nad tabelą, placeholder `t('rama.szukaj-tabela')`; `podepnijSzukanie({ pole, odswiez })`; filtrowanie `pasujeWiersz(htmlWiersza(w), fraza)` przed rysowaniem wierszy; `podswietlTrafienia(tbody, fraza)` po rysowaniu | `css/szukanie.css`, `--kolor-trafienie` | PRODUKTY |

## Dane i komunikaty
| Mechanizm | Gdzie | Użycie | Style / tokeny | Używają |
|---|---|---|---|---|
| Formaty liczb i kwot (pl-PL) | `js/atomy/formaty.js` | `zl(x)`, `liczba(x, miejsca)` | — | PRODUKTY, DOSTAWCY |
| Brak danych = „?" z tooltipem | `js/atomy/brak-danych.js` | `znakBraku(tytul)` | `.brak`, `--kolor-brak` | DOSTAWCY |
| Teksty UI | `js/i18n.js`, `js/teksty/pl.js` | `t('klucz')` — zero tekstów w kodzie | — | wszystkie widoki |
