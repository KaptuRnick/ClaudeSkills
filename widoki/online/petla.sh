#!/usr/bin/env bash
# Pętla usługi systemd widoki-odbior co WIDOKI_CO sekund (domyślnie 10): odbior.sh (odpowiedzi z Widoków)
# i odbior-plikow.sh (pliki dla koordynatora). Błąd jednego przejścia (np. brak sieci) idzie do journala
# i nie zatrzymuje pętli.
TU="$(cd "$(dirname "$0")" && pwd)"
echo "widoki-odbior: start, co ${WIDOKI_CO:-10} s"
while true; do
  "$TU/odbior.sh" || echo "widoki-odbior: przejście nieudane (kod $?), ponowię"
  "$TU/odbior-plikow.sh" || echo "widoki-odbior: odbiór plików nieudany (kod $?), ponowię"
  sleep "${WIDOKI_CO:-10}"
done
