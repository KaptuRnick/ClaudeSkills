#!/usr/bin/env bash
# Odbiór „Plików dla koordynatora” ze wspólnych Widoków (Andrzej 2026-12-18, Głosówka 0151): gotowe przesyłki z poczekalni
# serwera (/var/www/silverspice.pl/widoki/pliki/<id>/) → ~/Rozmowa-glosowa/zalaczniki/widoki-RRRRMMDD-HHMM-<nazwa>, bajt
# w bajt (sha256 zgodne z serwerem, sprawdza odbior_plikow.py), plus notka w z-widokow (projekt, opis), która budzi
# koordynatora. Przesyłka znika z serwera dopiero po zapisie u nas; id zapisane w stanie chroni przed duplikatem, gdy
# skasowanie się nie uda. Jedno przejście, woła je petla.sh.
# Zmienne: WIDOKI_PLIKI_KAT, WIDOKI_ZALACZNIKI, WIDOKI_WYJSCIE (notki), WIDOKI_STAN_PLIKOW.
set -uo pipefail
TU="$(cd "$(dirname "$0")" && pwd)"
PLIKI="${WIDOKI_PLIKI_KAT:-/var/www/silverspice.pl/widoki/pliki}"
CEL="${WIDOKI_ZALACZNIKI:-$HOME/Rozmowa-glosowa/zalaczniki}"
NOTKI="${WIDOKI_WYJSCIE:-$HOME/Projekty/most-glosowy/z-widokow}"
STAN="${WIDOKI_STAN_PLIKOW:-$HOME/.local/state/widoki-odbior/pliki-odebrane}"
SSH=(ssh -n -o ConnectTimeout=15 -o BatchMode=yes silverspice)
mkdir -p "$CEL" "$NOTKI" "$(dirname "$STAN")"; touch "$STAN"
BLAD=0

LISTA="$("${SSH[@]}" "cd $PLIKI 2>/dev/null || exit 0; for d in */; do [ -f \$d/gotowe.json ] && echo \${d%/}; done; true")" || exit 1
for ID in $LISTA; do
  [[ "$ID" =~ ^[0-9a-f]{32}$ ]] || continue
  if ! grep -qx "$ID" "$STAN"; then
    TMP="$CEL/.widoki-$ID.tmp"   # kropka: nasłuch koordynatora pomija pliki w trakcie zapisu
    META="$("${SSH[@]}" "cat $PLIKI/$ID/gotowe.json")" \
      && rsync -t --partial -e "ssh -o ConnectTimeout=15 -o BatchMode=yes" "silverspice:$PLIKI/$ID/dane" "$TMP" \
      && python3 -B "$TU/odbior_plikow.py" "$TMP" "$CEL" "$NOTKI" <<<"$META" \
      || { echo "widoki-odbior: plik $ID nieodebrany, ponowię"; BLAD=1; continue; }
    echo "$ID" >> "$STAN"
  fi
  "${SSH[@]}" "rm -rf $PLIKI/$ID" || { echo "widoki-odbior: plik $ID odebrany, ale nie skasowany z serwera"; BLAD=1; }
done
exit $BLAD
