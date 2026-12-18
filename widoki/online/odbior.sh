#!/usr/bin/env bash
# Odbiór odpowiedzi z kopii online Widoków → pliki dla koordynatora (Andrzej 2026-12-17, Głosówka 0111: odpowiedzi
# z Widoków idą najpierw do koordynatora, on je rozsyła do sesji projektów). Jedno przejście; pętlę robi petla.sh.
# Kolejki: wspólne Widoki (/var/www/silverspice.pl/widoki/projekty/<skrót>/) i dawna kopia Pythio (pythio-widoki/).
# Protokół: kolejka.jsonl → w-drodze.jsonl → odbiór → skasowanie dopiero po zapisie u nas (błąd = paczka czeka dalej).
# Ustawienia (zmienne): WIDOKI_SERWER_KAT, WIDOKI_WSPOLNE_KAT, WIDOKI_STRONA (strona dawnej kopii Pythio), WIDOKI_WYJSCIE.
set -uo pipefail
TU="$(cd "$(dirname "$0")" && pwd)"
STARA="${WIDOKI_SERWER_KAT:-/var/www/silverspice.pl/pythio-widoki}"
WSPOLNE="${WIDOKI_WSPOLNE_KAT:-/var/www/silverspice.pl/widoki/projekty}"
STRONA="${WIDOKI_STRONA:-$HOME/Projekty/Pythio/docs/html/sessions/sesja.html}"
WYJSCIE="${WIDOKI_WYJSCIE:-$HOME/Projekty/most-glosowy/z-widokow}"
SSH=(ssh -n -o ConnectTimeout=15 -o BatchMode=yes silverspice)
BLAD=0

# odbierz <katalog na serwerze> <nazwa projektu> <lokalna strona>: jedna kolejka, skasowanie tylko po udanym zapisie.
odbierz() {
  local paczka
  paczka="$("${SSH[@]}" "cd $1 2>/dev/null || exit 0; [ -e w-drodze.jsonl ] || mv kolejka.jsonl w-drodze.jsonl 2>/dev/null; cat w-drodze.jsonl 2>/dev/null; true")" || return 1
  [ -n "$paczka" ] || return 0
  printf '%s\n' "$paczka" | python3 -B "$TU/odbior.py" "$WYJSCIE" "$3" "$2" || return 1
  "${SSH[@]}" "rm $1/w-drodze.jsonl"
}

odbierz "$STARA" Pythio "$STRONA" || { echo "widoki-odbior: kolejka $STARA nieodebrana"; BLAD=1; }
LISTA="$("${SSH[@]}" "cd $WSPOLNE 2>/dev/null || exit 0; for d in */; do [ -s \$d/kolejka.jsonl ] || [ -e \$d/w-drodze.jsonl ] && echo \${d%/}; done; true")" || exit 1
for SK in $LISTA; do
  [[ "$SK" =~ ^[a-z0-9-]+$ ]] || continue
  # Nazwa i strona z lokalnego rejestru (konfig.py); projekt niepodpięty na tej maszynie → skrót zamiast nazwy.
  mapfile -t P < <(python3 -B -c "import sys; sys.path.insert(0, '$TU'); import konfig; d = konfig.z_rejestru('$SK'); print(d['nazwa'] if d else '$SK'); print(d['strona'] if d else '/brak')")
  odbierz "$WSPOLNE/$SK" "${P[0]:-$SK}" "${P[1]:-/brak}" || { echo "widoki-odbior: kolejka $SK nieodebrana"; BLAD=1; }
done
exit $BLAD
