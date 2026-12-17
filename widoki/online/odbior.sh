#!/usr/bin/env bash
# Odbiór odpowiedzi z kopii online Widoków → pliki dla koordynatora (Andrzej 2026-12-17, Głosówka 0111: odpowiedzi
# z Widoków idą najpierw do koordynatora, on je rozsyła do sesji projektów). Jedno przejście; pętlę robi petla.sh.
# Protokół serwera bez zmian: kolejka.jsonl → w-drodze.jsonl → odbiór → skasowanie dopiero po zapisie u nas.
# Ustawienia (zmienne): WIDOKI_SERWER_KAT, WIDOKI_STRONA (lokalne źródło strony online), WIDOKI_PROJEKT, WIDOKI_WYJSCIE.
set -euo pipefail
TU="$(cd "$(dirname "$0")" && pwd)"
KAT="${WIDOKI_SERWER_KAT:-/var/www/silverspice.pl/pythio-widoki}"
STRONA="${WIDOKI_STRONA:-$HOME/Projekty/Pythio/docs/html/sessions/sesja.html}"
PROJEKT="${WIDOKI_PROJEKT:-Pythio}"
WYJSCIE="${WIDOKI_WYJSCIE:-$HOME/Projekty/most-glosowy/z-widokow}"
ZDALNIE="cd $KAT 2>/dev/null || exit 0; [ -e w-drodze.jsonl ] || mv kolejka.jsonl w-drodze.jsonl 2>/dev/null; cat w-drodze.jsonl 2>/dev/null; true"
PACZKA="$(ssh -o ConnectTimeout=15 -o BatchMode=yes silverspice "$ZDALNIE")"
[ -n "$PACZKA" ] || exit 0
printf '%s\n' "$PACZKA" | python3 -B "$TU/odbior.py" "$WYJSCIE" "$STRONA" "$PROJEKT"
ssh -o ConnectTimeout=15 -o BatchMode=yes silverspice "rm $KAT/w-drodze.jsonl"
