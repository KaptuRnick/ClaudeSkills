#!/usr/bin/env bash
# Jedno polecenie dla skilli sprintu: backlog.html + strona sesji w docs/html/ bieżącego repo.
# Użycie (z korzenia repo): sprint-widok.sh <backlog.md> "<Projekt>"
# Zakładki Plan i Sesja dochodzą same, gdy istnieją docs/html/plans/*.html i docs/html/reports/*.html (najnowsze).
# Nigdy nie blokuje sprintu: błąd = jedna linia „widok HTML pominięty: <powód>”, kod 0.
. "$(dirname "$0")/env.sh"
S="$(cd "$(dirname "$0")/.." && pwd)"
BACKLOG="$1"; PROJ="${2:-Projekt}"
skip() { echo "widok HTML pominięty: $1"; exit 0; }
[ -f "$BACKLOG" ] || skip "brak pliku backlogu ($BACKLOG)"
NODE=node; command -v node >/dev/null 2>&1 || skip "brak Node (ani w PATH, ani w nvm/volta/brew)"
mkdir -p docs/html/backlog docs/html/plans docs/html/reports docs/html/sessions || skip "mkdir"
if [ -f .gitignore ]; then
  for d in docs/html/backlog/ docs/html/sessions/; do
    grep -qxF "$d" .gitignore || { echo "$d" >> .gitignore; echo "dopisano $d do .gitignore"; }
  done
fi
"$NODE" "$S/scripts/backlog.mjs" "$BACKLOG" docs/html/backlog/backlog.html --title "$PROJ — Backlog" >/dev/null || skip "backlog.mjs"
TABS=()
# „Do sprawdzenia” (ostatnie wgranie na test) jako pierwsza zakładka: karty ze zrzutami z .json, zapasowo lista z .md.
DS=docs/html/sessions/do-sprawdzenia.json; [ -f "$DS" ] || DS=docs/html/sessions/do-sprawdzenia.md
if [ -f "$DS" ] && "$NODE" "$S/scripts/sprawdzenie.mjs" "$DS" docs/html/sessions/do-sprawdzenia.html --bez-decyzji >/dev/null; then
  TABS+=(--tab "Do sprawdzenia=docs/html/sessions/do-sprawdzenia.html")
fi
# „Decyzje” (Andrzej 2026-12-16): pytania do niego tylko tutaj, nigdy w Planie ani w „Do sprawdzenia”. Źródła: decyzje.json i pole
# „decyzje” listy wyżej (starszy zapis); bez nich zakładki nie ma (kod 3).
if "$NODE" "$S/scripts/decyzje.mjs" docs/html/sessions/decyzje.html docs/html/sessions/decyzje.json "$DS" >/dev/null; then
  TABS+=(--tab "Decyzje=docs/html/sessions/decyzje.html")
elif [ $? -ne 3 ]; then echo "UWAGA: zakładka Decyzje nie powstała, sprawdź docs/html/sessions/decyzje.json"; fi
TABS+=(--tab "Backlog=docs/html/backlog/backlog.html")
# Plan: 10 najnowszych planów, wybór u góry zakładki (najnowszy pierwszy; data, tytuł, status zatwierdzenia).
P="$(ls -t docs/html/plans/*.html 2>/dev/null | head -10 | paste -sd, -)"; [ -n "$P" ] && TABS+=(--tab "Plan=$P")
R="$(ls -t docs/html/reports/*.html 2>/dev/null | head -1)"; [ -n "$R" ] && TABS+=(--tab "Sesja=$R")
# „Instrukcje” (Andrzej 2026-12-17): kroki dla Andrzeja z Instrukcje/ projektu i wspólnego ~/Projekty/Instrukcje/ (instrukcje.mjs);
# ze wspólnego tylko te z polem projekt: równym nazwie projektu, folderu albo Widoków online (0210, 2026-12-23). Żadnego pliku = bez zakładki.
ON="$(sed -n 's/^nazwa=//p' .widoki-online 2>/dev/null | head -1)"
if "$NODE" "$S/scripts/instrukcje.mjs" docs/html/sessions/zakladka-Instrukcje.html Instrukcje --wspolny "$HOME/Projekty/Instrukcje" \
  --projekt "$PROJ" --projekt "$(basename "$PWD")" --projekt "$ON" >/dev/null; then :
elif [ $? -eq 3 ]; then rm -f docs/html/sessions/zakladka-Instrukcje.html; else echo "UWAGA: zakładka Instrukcje nie powstała"; fi
# Dodatkowe zakładki projektu: docs/html/sessions/zakladka-<Nazwa>.html (np. przegląd przewodnika ze zrzutami, karty jak „Do sprawdzenia”).
for f in docs/html/sessions/zakladka-*.html; do [ -f "$f" ] && { n="$(basename "$f" .html)"; TABS+=(--tab "${n#zakladka-}=$f"); }; done
# Numer wczytania strony w przeglądarce przed zapisem: po zapisie sprawdzamy, czy okno Lavisha wczytało nową wersję.
REV0="$("$NODE" "$S/scripts/lavish-odswiezenie.mjs" rewizja docs/html/sessions/sesja.html 2>/dev/null)"
"$NODE" "$S/scripts/sesja.mjs" docs/html/sessions/sesja.html --title "Sesja $PROJ" "${TABS[@]}" >/dev/null || skip "sesja.mjs"
echo "widok HTML: file://$(pwd)/docs/html/sessions/sesja.html"
# Aplikacja Widoki online (silverspice.pl/widoki/, jedyny adres od 2026-12-18, Andrzej, Głosówka 0172): projekt podpięty przez
# online-podepnij.sh ma plik .widoki-online. Dawne bin/widoki-online.sh projektów (/pythio/widoki/) nie istnieją. Błąd nie blokuje widoku.
if [ -f .widoki-online ]; then timeout 180 "$S/online/wyslij.sh" . 2>/dev/null || echo "widok online (wspólne): wysyłka nieudana"; fi
# Komentarze i adnotacje daje tylko edytor Lavish (adres http://127.0.0.1…), nie goły plik file://.
# Jedna strona sesji z zakładkami (Do sprawdzenia, Backlog, Plan, Sesja) jest jedynym adresem z komentarzami.
# --reopen: sesja zamknięta w przeglądarce wraca przy każdym odświeżeniu (Andrzej 2026-11-23: widok ma być zawsze aktualny).
if [ "${WIDOKI_LAVISH:-1}" != "0" ] && command -v npx >/dev/null 2>&1; then
  LV="$(timeout 40 "$S/scripts/lavish.sh" docs/html/sessions/sesja.html --reopen 2>/dev/null | sed -n 's/^ *url: *"\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' | head -1)"
  if [ -n "$LV" ]; then
    echo "widok HTML z komentarzami (Lavish): $LV"
    "$S/scripts/lavish-bridge.sh" start docs/html/sessions/sesja.html && echo "most komentarzy uruchomiony: Lavish pokaże „agent listening”; komentarze trafią do czatu przy Twojej następnej wiadomości"
  else
    echo "Lavish nie wystartował: komentarzy brak, widok działa tylko do odczytu"
  fi
fi
# Andrzej 2026-12-10: okno bez połączenia z Lavishem pokazywało starą wersję i nikt o tym nie wiedział — zawsze sprawdź.
[ -n "$REV0" ] && "$NODE" "$S/scripts/lavish-odswiezenie.mjs" czekaj docs/html/sessions/sesja.html "$REV0" 15
