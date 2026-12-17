"""Gdzie na stronie Widoków padła odpowiedź: zakładka, najbliższy nagłówek i projekt instrukcji (dla odbior.py)."""
import pathlib
import re

_soup = None  # strona parsowana raz, dopiero gdy potrzebna


def instrukcje(katalogi, domyslny):
    """{plik.md: (tytuł, projekt)} ze wspólnych i projektowych Instrukcji."""
    wynik = {}
    for kat in filter(None, katalogi):
        for f in sorted(kat.glob('*.md')) if kat.is_dir() else []:
            t = f.read_text(encoding='utf-8', errors='replace')
            projekt = re.search(r'^projekt:\s*(.+)$', t, re.M)
            tytul = re.search(r'^# (.+)$', t, re.M)
            wynik[f.name] = (tytul.group(1).strip() if tytul else f.stem, projekt.group(1).strip() if projekt else domyslny)
    return wynik


def miejsce(strona: pathlib.Path, selektor: str):
    """Zakładka i najbliższy nagłówek dla selektora (strona mogła się zmienić od wysyłki, więc to przybliżenie)."""
    global _soup
    try:
        if _soup is None:
            from bs4 import BeautifulSoup
            _soup = BeautifulSoup(strona.read_text(encoding='utf-8', errors='replace'), 'html.parser')
        czesci, el = selektor.split(' > '), None
        while czesci and el is None:   # strona zmieniona od wysyłki → najbliższy istniejący przodek
            s = ' > '.join(czesci)
            el = _soup.select_one(s) if '#' in czesci[0] else _soup.body.select_one(':scope > ' + s)
            czesci.pop()
    except Exception:
        el = None
    if el is None:
        return None, None
    zakladka = next((p.get('aria-label') for p in [el, *el.parents] if getattr(p, 'get', None) and p.get('data-zakladka') is not None), None)
    naglowek = None
    for p in [el, *el.parents]:
        h = p.find(re.compile('^h[1-4]$')) if hasattr(p, 'find') else None
        if h and h.get_text(strip=True):
            naglowek = h.get_text(' ', strip=True)
            break
    return zakladka, naglowek
