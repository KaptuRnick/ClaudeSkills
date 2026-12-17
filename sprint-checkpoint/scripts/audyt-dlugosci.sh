#!/usr/bin/env bash
# Audyt długości plików zmienionych od bazy (code-rules: OK do 100 linii · ALARM 101-149 · ZAKAZ od 150). Wymaga: bash, git, awk (bez instalacji).
# Użycie: audyt-dlugosci.sh <baza: commit|tag> '<globy rozdzielone spacją, np. *.kt albo "*.js *.css">' [alarm=100] [sufit=150]
# Wynik: pliki w strefie alarmu i zakazu (strefa, liczba linii, ścieżka) oraz odsetek; kod wyjścia 0 (brama nieblokująca); 2 = nieznana baza.
# Progi zgodne ze skillem code-rules (references/limity-i-podzial.md). Skrypt jest samodzielny celowo — bez zależności od innych skilli.
set -euo pipefail
BAZA="${1:?podaj bazę (commit albo tag poprzedniego checkpointu)}"; GLOB="${2:?podaj glob plików}"; ALARM="${3:-100}"; SUFIT="${4:-150}"
cd "$(git rev-parse --show-toplevel)"
git rev-parse -q --verify "$BAZA^{commit}" >/dev/null || { echo "Nieznana baza: $BAZA (nie ma takiego commita ani tagu)" >&2; exit 2; }
G=(git -c core.quotepath=false)   # polskie znaki w nazwach wprost, nie w cudzysłowie
read -r -a GLOBY <<< "$GLOB"
WSZYSTKIE=0; ALARMOWE=0; ZAKAZANE=0
while IFS= read -r f; do
  [ -f "$f" ] || continue
  WSZYSTKIE=$((WSZYSTKIE + 1))
  n=$(awk 'END{print NR}' "$f")
  if [ "$n" -ge "$SUFIT" ]; then ZAKAZANE=$((ZAKAZANE + 1)); printf '  ZAKAZ  %5d  %s\n' "$n" "$f"
  elif [ "$n" -gt "$ALARM" ]; then ALARMOWE=$((ALARMOWE + 1)); printf '  ALARM  %5d  %s\n' "$n" "$f"; fi
done < <({ "${G[@]}" diff --name-only "$BAZA" HEAD -- "${GLOBY[@]}"; "${G[@]}" diff --name-only -- "${GLOBY[@]}"; "${G[@]}" ls-files --others --exclude-standard -- "${GLOBY[@]}"; } | sort -u)
PROC=0; [ "$WSZYSTKIE" -gt 0 ] && PROC=$((100 * (ALARMOWE + ZAKAZANE) / WSZYSTKIE))
echo "Plików: $WSZYSTKIE · strefa alarmu ($((ALARM + 1))-$((SUFIT - 1))): $ALARMOWE · zakaz (od $SUFIT): $ZAKAZANE · ponad alarm: $PROC%"
