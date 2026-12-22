---
name: code-rules
description: >-
  Złote zasady kodowania niezależne od języka i stacku: strefy długości plików (alarm powyżej 100 linii, sufit 150,
  podział przed rozwijaniem kodu), podział wg poziomów atomowych, rejestr istniejących mechanizmów do ponownego użycia
  (standaryzacja) oraz zero tekstów i kolorów wpisanych na sztywno. Obowiązuje przed każdą pracą nad kodem: pisanie lub
  edycja pliku, nowa funkcja, komponent, ekran, modal, filtr, tabela, naprawa buga, refaktor, podział dużego pliku,
  planowanie architektury — także gdy użytkownik nie wspomina o zasadach. Dotyczy też pytań, czy coś w aplikacji już
  istnieje, i próśb, by nowy element działał i wyglądał jak istniejący.
compatibility: "bash i awk (bez instalacji; git tylko dla scripts/strefy.sh uruchamianego bez argumentów). Zasady są niezależne od języka. Przetestowany 2026-10-12 na Haiku, Sonnet i Opus (evals/evals.json, 4 scenariusze, 100% oczekiwań)."
---

# code-rules — złote zasady kodowania

Zasady obowiązują w każdym języku i frameworku (Kotlin/Compose, TypeScript, Python, Swift, Go, CSS…). Przykład w konkretnej
składni przełóż na bieżący stack — nie odrzucaj reguły argumentem „to opis pod inny stack".

## Trzy cele
1. **Małe, jednoodpowiedzialne pliki.** Długi plik sprawia, że model gubi kontekst, mnoży błędy i marnuje tokeny, a edycje
   stają się nieprzewidywalne (code-drifting). Stąd strefy długości i podział atomowy.
2. **Zero tekstów i „magicznych" wartości w kodzie.** Tekst dla użytkownika idzie przez zasoby i18n, wygląd przez tokeny —
   po jednym miejscu prawdy dla każdego.
3. **Standaryzacja: jeden mechanizm na funkcję.** To, co już działa (filtr tabeli, przeciąganie, tooltip…), używasz
   ponownie — nie piszesz od nowa ani uproszczonej kopii. Aplikacja ma zachowywać się i wyglądać jednolicie.

## Lista kontrolna — skopiuj do odpowiedzi i odhaczaj
Drobna poprawka (1–2 linie): pomiń kroki 1 i 3, zostają 2 i 6.
```
- [ ] 1. Rejestr: czy to już istnieje? (docs/mechanizmy.md albo ścieżka z CLAUDE.md) → references/standaryzacja.md
- [ ] 2. Pomiar: bash scripts/strefy.sh <pliki, które ruszysz> → references/limity-i-podzial.md
- [ ] 3. Poziom atomowy każdego nowego lub zmienianego pliku → references/projektowanie-atomowe.md
- [ ] 4. Plan: co, w których plikach, dlaczego; podział (przy ALARM lub ZAKAZ) jako krok 1
- [ ] 5. Kod: jedna zmiana naraz; teksty przez i18n, style przez tokeny → references/i18n-i-tokeny.md
- [ ] 6. Kontrola: bash scripts/strefy.sh (zmienione i nowe pliki); rejestr uzupełniony
- [ ] 7. Commit: zaproponuj
```
Krok 6 to pętla: ALARM lub ZAKAZ na pliku, który napisałeś, wraca do kroku 2 (podział); mechanizm wielokrotnego użytku bez
wpisu w rejestrze wraca do kroku 1 (wpis). Nie odhaczaj kroku 6, dopóki oba warunki nie przejdą. Ścieżki `references/…`
i `scripts/…` liczone są od katalogu tego skilla.

## Strefy długości pliku
| Linie | Strefa | Co robisz |
|---|---|---|
| do 100 | OK | pracujesz normalnie |
| 101–149 | ALARM | plik, który piszesz: zatrzymaj się i zaplanuj podział na co najmniej dwa pliki wg odpowiedzialności, zanim dopiszesz dalej. Plik zastany, w którym rozwijasz kod: podział jest krokiem 1 planu, nowy kod dopiero po nim |
| od 150 | ZAKAZ | plik nie powstaje i nie rośnie; rozwijanie takiego pliku zaczyna się od podziału |

**Dokumenty (`.md`: SKILL.md, `references/`, README, specyfikacje) są poza strefami.** Dzielisz je wg celu lub roli, nie liczby
linii (SKILL.md skilla = co i kiedy, `references/` = jak; limit SKILL.md ok. 500 linii) → references/limity-i-podzial.md, „Dokumenty i skille".

- Podział w strefie alarmu nie wymaga osobnej akceptacji: wpisz go jako krok 1 planu (bez zmiany zachowania). Pokaż konkretną
  listę plików (plik → odpowiedzialność → poziom) i poczekaj na zgodę tylko wtedy, gdy podział dotyka więcej niż 3 innych
  plików albo wymaga decyzji projektowej.
- Drobna poprawka w zastanym pliku, bez dopisywania funkcji: nie dziel, zgłoś dług jednym zdaniem. Kodu, którego zadanie
  nie dotyczy, nie poprawiaj.
- Nie upychaj kodu w limicie (puste linie, łączenie instrukcji) — to omija limit, a plik nadal robi za dużo.

## Zasady skrócone
- **Modułowość:** logika biznesowa oddzielona od prezentacji; jedna odpowiedzialność na plik; pliki zmieniające się razem
  trzymaj razem.
- **Plan przed kodem:** co, w których plikach, dlaczego. Przy zmianie nietrywialnej (zwykle więcej niż 1 plik) poczekaj na akceptację.
- **Krótkie iteracje:** jedna zmiana na raz; po działającej zmianie zaproponuj commit.
- **Bez driftu:** przeczytaj plik w całości przed edycją; nie nadpisuj działającego kodu bez potrzeby; nie refaktoryzuj
  rzeczy, których nie dotyczysz; nie dodawaj funkcji, o które nie proszono.
- **Bezpieczeństwo:** typuj rygorystycznie (bez `any`, `!!`, `# type: ignore` bez uzasadnienia); sekrety poza kodem i repo;
  walidacja na granicach systemu.
- **i18n i tokeny:** każdy tekst dla użytkownika to klucz w zasobach (wyjątki: glify, emoji, szablony liczbowe); każdy kolor,
  odstęp, rozmiar czcionki, promień, cień i czas animacji to token o nazwie semantycznej (`--kolor-ostrzezenie`, nie
  `--zolty`). To bramka przed wpisaniem literału, nie sugestia. Test kontrolny: zmiana kolorystyki całej aplikacji = edycja
  jednego pliku.

## Samodoskonalenie
Gdy użytkownik wskaże złamaną regułę (albo regułę, której skill nie obejmuje), zakończ odpowiedź jedną propozycją: nowa lub
poprawiona reguła w 1–2 zdaniach i dlaczego. Po akceptacji dopisz ją do właściwego pliku skilla i dodaj prompt regresyjny do
`evals/evals.json`.
