#!/usr/bin/env bash
# Pętla usługi systemd widoki-odbior: odbior.sh co WIDOKI_CO sekund (domyślnie 10). Błąd jednego przejścia
# (np. brak sieci) idzie do journala i nie zatrzymuje pętli.
TU="$(cd "$(dirname "$0")" && pwd)"
echo "widoki-odbior: start, co ${WIDOKI_CO:-10} s"
while true; do
  "$TU/odbior.sh" || echo "widoki-odbior: przejście nieudane (kod $?), ponowię"
  sleep "${WIDOKI_CO:-10}"
done
