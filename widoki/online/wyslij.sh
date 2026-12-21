#!/usr/bin/env bash
# Wysyła kopię online strony projektu pod https://silverspice.pl/widoki/<skrót>/ (wspólne Widoki, plan 2026-12-17).
# Użycie: wyslij.sh [korzeń projektu z plikiem .widoki-online; domyślnie bieżący katalog]. Woła go sprint-widok.sh po
# każdym przerysowaniu strony sesji; projekty z własną stroną (np. studio animacji) wołają go same.
# Serwer: strona i kolejka poza public_html (/var/www/silverspice.pl/widoki/), w public_html/widoki/ tylko PHP i zasoby.
# Zmienne: WIDOKI_LICZBA (liczba spraw czekających, gdy strona nie jest stroną sesji), ETAP_TYLKO=<katalog> (bez wgrywania).
set -euo pipefail
TU="$(cd "$(dirname "$0")" && pwd)"
KORZEN="$(cd "${1:-.}" && pwd)"
DOM=/var/www/silverspice.pl
[ -f "$KORZEN/.widoki-online" ] || { echo "brak $KORZEN/.widoki-online: najpierw online-podepnij.sh \"Nazwa\"" >&2; exit 2; }
if [ -n "${ETAP_TYLKO:-}" ]; then ETAP="$ETAP_TYLKO"; mkdir -p "$ETAP"
else ETAP="$(mktemp -d)"; trap 'rm -rf "$ETAP"' EXIT; fi
WYNIK="$(python3 -B "$TU/sklej.py" "$KORZEN" "$ETAP")"
SKROT="$(sed -n 's/^SKROT=//p' <<<"$WYNIK")"; ZASOBY="$(sed -n 's/^ZASOBY=//p' <<<"$WYNIK")"
[[ "$SKROT" =~ ^[a-z0-9-]+$ ]] || { echo "zły skrót projektu: $SKROT" >&2; exit 2; }
[ -n "${ETAP_TYLKO:-}" ] && { echo "$WYNIK"; exit 0; }
PUB="$DOM/public_html/widoki"; PRYW="$DOM/widoki"
ssh -n -o BatchMode=yes silverspice "mkdir -p $PRYW/projekty/$SKROT $PUB/$SKROT && chmod 700 $PRYW"
# Bez --delete w katalogach wspólnych: obok leżą kolejki, limit wysyłek i katalogi innych projektów.
rsync -rlz --chmod=D700,F600 "$TU/serwer/prywatne/" "silverspice:$PRYW/"
# Zasoby przed stroną (bez kasowania): strona nigdy nie wskazuje plików, których jeszcze nie ma na serwerze (2026-12-21).
if [ -n "$ZASOBY" ]; then
  [ -d "$ZASOBY" ] || { echo "brak katalogu zasobów: $ZASOBY" >&2; exit 2; }
  rsync -rlz --exclude=/.htaccess --chmod=D755,F644 "$ZASOBY/" "silverspice:$PUB/$SKROT/zasoby/"
  rsync -z --chmod=F644 "$TU/serwer/zasoby.htaccess" "silverspice:$PUB/$SKROT/zasoby/.htaccess"
fi
rsync -rlz --chmod=D700,F600 "$ETAP/strona.html" "$ETAP/meta.json" "silverspice:$PRYW/projekty/$SKROT/"
rsync -rlz --chmod=D755,F644 "$TU/serwer/web/" "silverspice:$PUB/"
rsync -rlz --chmod=D755,F644 "$TU/serwer/projekt/" "silverspice:$PUB/$SKROT/"
# Zbędne zasoby kasujemy dopiero teraz: nowa strona już ich nie używa.
if [ -n "$ZASOBY" ]; then rsync -rlz --delete --exclude=/.htaccess --chmod=D755,F644 "$ZASOBY/" "silverspice:$PUB/$SKROT/zasoby/"; fi
echo "widok online: https://silverspice.pl/widoki/$SKROT/ ($(sed -n 's/^LICZBA=//p' <<<"$WYNIK") czeka)"
