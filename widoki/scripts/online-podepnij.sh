#!/usr/bin/env bash
# Jednorazowe podpięcie projektu do wspólnych Widoków online (https://silverspice.pl/widoki/). Uruchom w katalogu projektu:
#   online-podepnij.sh "Nazwa projektu" [--strona <plik.html>] [--zasoby <katalog>]
# Zapisuje .widoki-online w bieżącym katalogu (korzeń projektu), wysyła stronę i sprawdza usługę odbioru odpowiedzi
# (widoki-odbior → koordynator). Kolejne wysyłki idą same z sprint-widok.sh; własna strona (--strona) → wołaj online/wyslij.sh.
set -euo pipefail
S="$(cd "$(dirname "$0")/.." && pwd)"
[ $# -ge 1 ] && [ -n "$1" ] || { echo 'użycie: online-podepnij.sh "Nazwa projektu" [--strona <plik.html>] [--zasoby <katalog>]' >&2; exit 2; }
NAZWA="$1"; shift; STRONA=""; ZASOBY=""
while [ $# -gt 0 ]; do
  case "$1" in
    --strona) STRONA="$2"; shift 2 ;;
    --zasoby) ZASOBY="$2"; shift 2 ;;
    *) echo "nieznana opcja: $1" >&2; exit 2 ;;
  esac
done
KORZEN="$(pwd)"   # nie korzeń gita: seria animacji leży w repo z innymi seriami
{
  echo "# Wspólne Widoki online (skill widoki, scripts/online-podepnij.sh). Ścieżki względem tego katalogu."
  echo "nazwa=$NAZWA"
  [ -n "$STRONA" ] && echo "strona=$STRONA"
  [ -n "$ZASOBY" ] && echo "zasoby=$ZASOBY"
} > "$KORZEN/.widoki-online"
echo "zapisano $KORZEN/.widoki-online"
STR="$KORZEN/${STRONA:-docs/html/sessions/sesja.html}"
[ -f "$STR" ] || { echo "brak strony $STR: najpierw wygeneruj ją (sprint-widok.sh albo własny generator), potem online/wyslij.sh \"$KORZEN\""; exit 0; }
"$S/online/wyslij.sh" "$KORZEN"
if ! systemctl --user is-active --quiet widoki-odbior; then
  systemctl --user enable --now widoki-odbior && echo "usługa widoki-odbior uruchomiona" || echo "UWAGA: usługa widoki-odbior nie działa, odpowiedzi czekają na serwerze"
fi
