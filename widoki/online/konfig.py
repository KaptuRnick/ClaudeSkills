"""Plik .widoki-online w korzeniu projektu (zapisuje scripts/online-podepnij.sh) i lokalny rejestr podpiętych projektów.
Format pliku: linie klucz=wartość: nazwa, skrot, opcjonalnie strona (domyślnie docs/html/sessions/sesja.html) i zasoby
(katalog wgrywany do /widoki/<skrót>/zasoby/). Rejestr: ~/.local/state/widoki-online/projekty/<skrót> = ścieżka korzenia."""
import os
import pathlib
import re
import unicodedata

PLIK = '.widoki-online'
STRONA = 'docs/html/sessions/sesja.html'
REJESTR = pathlib.Path(os.environ.get('WIDOKI_REJESTR') or pathlib.Path.home() / '.local/state/widoki-online/projekty')

# Katalogi wspólnych Widoków, które nie są projektami (public_html/widoki/<nazwa>/).
ZAJETE = {'pliki', 'ikony', 'mail', 'aplikacja'}


def skrot(nazwa: str) -> str:
    """„Julek i Julka” → julek-i-julka (bez polskich znaków, bo to adres i nazwa katalogu na serwerze)."""
    s = unicodedata.normalize('NFKD', nazwa.replace('ł', 'l').replace('Ł', 'L')).encode('ascii', 'ignore').decode()
    s = re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    return s + '-projekt' if s in ZAJETE else s


def czytaj(korzen: pathlib.Path) -> dict:
    dane = {}
    for linia in (korzen / PLIK).read_text(encoding='utf-8').splitlines():
        if '=' in linia and not linia.lstrip().startswith('#'):
            k, v = linia.split('=', 1)
            dane[k.strip()] = v.strip()
    if not dane.get('nazwa'):
        raise SystemExit(f'{korzen / PLIK}: brak „nazwa=”')
    dane['skrot'] = skrot(dane.get('skrot') or dane['nazwa'])
    dane['korzen'] = korzen
    dane['strona'] = korzen / (dane.get('strona') or STRONA)
    dane['zasoby'] = korzen / dane['zasoby'] if dane.get('zasoby') else None
    return dane


def zarejestruj(dane: dict) -> None:
    REJESTR.mkdir(parents=True, exist_ok=True)
    (REJESTR / dane['skrot']).write_text(str(dane['korzen']) + '\n', encoding='utf-8')


def z_rejestru(sk: str) -> dict | None:
    """Konfiguracja projektu po skrócie; None, gdy projekt nie jest podpięty na tej maszynie."""
    try:
        return czytaj(pathlib.Path((REJESTR / sk).read_text(encoding='utf-8').strip()))
    except (OSError, SystemExit):
        return None
