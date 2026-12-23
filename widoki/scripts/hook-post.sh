#!/usr/bin/env bash
# PostToolUse (Write|Edit): gdy zapisano plik w docs/html/plans/, docs/html/reports/, docs/html/sessions/decyzje.json, Instrukcje/*.md albo listę docs/html/sessions/do-sprawdzenia.(json|md)
# (JSON: najpierw zrzuty skryptem projektu), odśwież stronę sesji
# (zakładki Do sprawdzenia / Plan / Sesja) bez polegania na pamięci modelu. Wynik trafia do modelu jako additionalContext.
S="$(cd "$(dirname "$0")" && pwd)"
. "$S/env.sh"
command -v jq >/dev/null 2>&1 || exit 0
IN="$(cat)"
FP="$(printf '%s' "$IN" | jq -r '.tool_input.file_path // empty')"
case "$FP" in */docs/html/plans/*.html|*/docs/html/reports/*.html|*/docs/html/sessions/do-sprawdzenia.md|*/docs/html/sessions/do-sprawdzenia.json|*/docs/html/sessions/decyzje.json|*/Instrukcje/*.md) ;; *) exit 0 ;; esac
# Wspólne ~/Projekty/Instrukcje/ nie leży w repo: odśwież każdy projekt, który ma już stronę sesji (Andrzej widział stary stan 2026-12-17).
case "$FP" in "$HOME/Projekty/Instrukcje/"*)
  OUT=""; for SH in $(find "$HOME/Projekty" -maxdepth 5 -path '*/docs/html/sessions/sesja.html' -not -path '*/node_modules/*' 2>/dev/null); do
    R="${SH%/docs/html/sessions/sesja.html}"; [ -f "$R/SPRINT.md" ] || [ -f "$R/.widoki-online" ] || continue   # projekt bez sprintu, ale w Widokach online (Marka osobista)
    N="$(sed -n 's/^nazwa=//p' "$R/.widoki-online" 2>/dev/null | head -1)"
    B=""; for f in BACKLOG.md docs/BACKLOG.md docs/backlog.md backlog.md; do [ -f "$R/$f" ] && { B="$f"; break; }; done
    [ -n "$B" ] && OUT="$OUT$(cd "$R" && "$S/sprint-widok.sh" "$B" "${N:-$(basename "$R")}" 2>&1 | head -2)
"; done
  [ -n "$OUT" ] || exit 0
  jq -n --arg c "HOOK widoki: wspólne Instrukcje zmienione, strony sesji odświeżone: $OUT" '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:$c}}'
  exit 0 ;;
esac
ROOT="$(cd "$(dirname "$FP")" 2>/dev/null && git rev-parse --show-toplevel 2>/dev/null)" || exit 0
cd "$ROOT" || exit 0
[ -f SPRINT.md ] || exit 0
B=""; for f in BACKLOG.md docs/BACKLOG.md docs/backlog.md backlog.md; do [ -f "$f" ] && { B="$f"; break; }; done
[ -n "$B" ] || exit 0
# Lista w JSON → najpierw zrzuty skryptem projektu (SPRINT.md, linia „Zrzuty”, pierwszy fragment w `…`), potem strona sesji.
ZR=""
case "$FP" in *do-sprawdzenia.json)
  ZC="$(grep -m1 -E '^[-*] *Zrzuty' SPRINT.md | grep -o '`[^`]*`' | head -1 | tr -d '`')"
  [ -n "$ZC" ] && ZR="$(bash -c "$ZC" 2>&1 | tail -15)" ;;
esac
OUT="$("$S/sprint-widok.sh" "$B" "$(basename "$ROOT")" 2>&1)"
[ -n "$ZR" ] && OUT="Zrzuty: $ZR
$OUT"
jq -n --arg c "HOOK widoki: strona sesji odświeżona po zapisie $(basename "$FP") (zakładki Backlog/Plan/Sesja w jednym widoku). Podaj użytkownikowi TEN adres, nie osobny link do pliku planu:
$OUT" '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:$c}}'
