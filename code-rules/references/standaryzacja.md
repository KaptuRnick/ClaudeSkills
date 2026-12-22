# Standaryzacja — rejestr mechanizmów wielokrotnego użytku

Aplikacja ma wyglądać i działać tak samo wszędzie: **jeden mechanizm na funkcję**. Gdy agent buduje od nowa filtr tabeli,
przeciąganie wierszy albo tooltip (zwłaszcza uproszczoną kopię), użytkownik dostaje dwie wersje o różnym zachowaniu, stylach i
błędach, które potem trzeba scalać. Przykład: przeciąganie kontaktów działało inaczej niż przeciąganie procesów (brak
podświetlenia, zaznaczanie tekstu), bo powstała uproszczona kopia zamiast użycia istniejącego mechanizmu.
Rejestr to lista tego, co już istnieje, żeby kolejne miejsca używały tego samego.

## Gdzie leży rejestr
Domyślnie `docs/mechanizmy.md`. Jeśli CLAUDE.md projektu wskazuje inną ścieżkę (szukaj słów „mechanizm", „rejestr",
„katalog komponentów"), ona wygrywa. Brak rejestru: załóż go przy pierwszym elemencie wielokrotnego użytku (szablon niżej)
i dopisz jedną linię ze wskaźnikiem w CLAUDE.md projektu — dzięki temu kolejne sesje go znajdą.

## Co wchodzi do rejestru
Wszystko, co ma własne zachowanie i może być potrzebne w drugim miejscu aplikacji:
- **mechanizmy UI:** filtr lub wyszukiwarka tabeli, przeciąganie wierszy, wybór obiektu, potwierdzenie, tooltip, błędy pól,
  paginacja, sortowanie;
- **obiekty i encje:** model domenowy z kanonicznymi operacjami (fabryki, walidacja, kody);
- **systemy:** historia zmian, cofnij i ponów, formatowanie, i18n, eksport;
- **wzorce stylu:** klasy CSS komponentu i tokeny, których mechanizm używa.

Nie wchodzi jednorazowy ekran ani markup bez zachowania. Wątpliwość: wpisz — wpis kosztuje jedną linię, duplikat to dwa
zachowania do scalania.

## Format
Tabele pogrupowane tematycznie. Wpis ma wystarczyć, by użyć mechanizmu bez czytania jego kodu.

| Mechanizm | Gdzie (plik + wejście) | Użycie (API / przykład) | Style / tokeny | Używają |
|---|---|---|---|---|

## Przed budową (krok 1 listy)
1. Otwórz rejestr i szukaj po funkcji, nie tylko po nazwie („filtr", „szukaj", „przeciąg", „tooltip").
2. Zrób grep po kodzie — rejestr może być niepełny: nazwy, klasy CSS, wzorce zdarzeń.
3. Znaleziono i pasuje → użyj, nie kopiuj i nie „upraszczaj". Pasuje prawie → rozszerz mechanizm (parametr, opcja), tak by
   dotychczasowe miejsca działały bez zmian. Działa tylko lokalnie w jednym miejscu, a potrzebujesz go w drugim → przenieś do
   wspólnego miejsca (atom lub komponent) i podepnij oba.
4. Nie znaleziono → zbuduj jako atom lub komponent we wspólnym miejscu, jeśli mechanizm jest generyczny.
5. Użytkownik mówi „jak w X" → najpierw znajdź i przeczytaj implementację w X; to ona jest wzorem.

## Po budowie (krok 6 listy)
W tej samej turze: nowy mechanizm → nowy wpis; nowe miejsce użycia → dopisz do „Używają"; zmiana API → popraw „Użycie".
W podsumowaniu jedno zdanie: co dopisano do rejestru.

## Przeniesienie funkcji w inne miejsce
Gdy funkcja znika z jednego miejsca i trafia w inne (np. pole z rejestracji do Ustawień), jej mechanizm UI (wygląd,
walidacja, podgląd, komunikaty) przenosisz razem z nią. Jeśli nie ma go w rejestrze, wyciągasz go do wspólnego miejsca
i wpisujesz do rejestru w tym samym kroku, zanim usuniesz stare użycie. Bez tego nowe miejsce dostaje uproszczoną kopię
(zwykłe pole zamiast gotowego), a kod starego mechanizmu zostaje martwy.

## Duplikaty
Dwie implementacje tej samej rzeczy: wzorcem jest ta, którą użytkownik wskazał lub zaakceptował. Drugą scal (przepnij użycia,
usuń kopię) jako osobny krok planu; jeśli dotyka więcej niż 3 plików, poczekaj na zgodę.

## Rejestr też podlega strefom
Powyżej 100 linii: indeks na górze i pliki per domena (np. `docs/mechanizmy/tabele.md`, `modale.md`, `dane.md`); w indeksie
jedna linia na plik. Dzięki temu agent czyta tylko właściwą domenę.

## Szablon nowego rejestru
```markdown
# Mechanizmy — rejestr (jeden mechanizm na funkcję)
Zanim zbudujesz coś, co przypomina pozycję z tej listy, użyj istniejącego mechanizmu albo przenieś go ze strony, na której
działa — nie pisz od nowa. Nowy mechanizm lub nowe miejsce użycia dopisz w tej samej turze.

## <Grupa, np. Tabele>
| Mechanizm | Gdzie | Użycie | Style / tokeny | Używają |
|---|---|---|---|---|
```
