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


NAGLOWEK = re.compile('^h[1-4]$')


def _wlasny(e):
    """Własny nagłówek elementu (jak karta() w strona/wysylka.js): dziecko h1–h4 lub figcaption, nagłówek w header/summary."""
    for c in e.find_all(recursive=False):
        if NAGLOWEK.match(c.name) or c.name == 'figcaption':
            return c
        if c.name in ('header', 'summary') and (h := c.find(NAGLOWEK)):
            return h
    return None


def miejsce(strona: pathlib.Path, selektor: str) -> list[str]:
    """Ścieżka nagłówków od zakładki do selektora, gdy paczka nie ma pola „karta” (stara strona w pamięci telefonu).
    Strona mogła się zmienić od wysyłki, więc to przybliżenie: brak elementu → najbliższy istniejący przodek."""
    global _soup
    try:
        if _soup is None:
            from bs4 import BeautifulSoup
            _soup = BeautifulSoup(strona.read_text(encoding='utf-8', errors='replace'), 'html.parser')
        czesci, el = selektor.split(' > '), None
        while czesci and el is None:
            s = ' > '.join(czesci)
            el = _soup.select_one(s) if '#' in czesci[0] else _soup.body.select_one(':scope > ' + s)
            czesci.pop()
    except Exception:
        el = None
    sciezka = []
    for e in [el, *el.parents] if el is not None else []:
        if e.name in ('body', 'html', '[document]'):
            break
        h = _wlasny(e)
        t = ' '.join((h.get_text(' ') if h else e.get('aria-label') or '').split())[:120]
        if t and (not sciezka or sciezka[0] != t):
            sciezka.insert(0, t)
    return sciezka
