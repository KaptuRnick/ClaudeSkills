"""Sprawy czekające na Andrzeja na stronie projektu → meta.json „sprawy” [{id, tytul, od}] (Wieża porównuje po id i wysyła push).
Źródła, po kolei: WIDOKI_SPRAWY (JSON [{id, tytul}], np. Studio animacji), karty decyzji strony sesji (data-decyzja + span.akcja),
elementy z data-czeka="<id>" (tytuł w data-czeka-tytul). Gdy żadne nie dało spraw, a coś czeka: zakładka z „(N)” = jedna sprawa
o id = nazwa zakładki, bez zakładek jedna sprawa „czeka”. „od” = pierwsze zobaczenie id na tym Decku (~/.local/state/widoki-online/
sprawy/<skrót>.json). Widoki są publiczne: tytuły pochodzą tylko z tego, co i tak widać na stronie projektu."""
import datetime
import html
import json
import os
import pathlib
import re

STAN = pathlib.Path(os.environ.get('WIDOKI_SPRAWY_STAN') or pathlib.Path.home() / '.local/state/widoki-online/sprawy')
LIMIT = {'spraw': 50, 'id': 60, 'tytul': 120}
DECYZJA = re.compile(r'<article\b[^>]*\bdata-decyzja="([^"]+)"[^>]*>(?:(?!</article>).)*?<span class="akcja">(.*?)</span>', re.S)
CZEKA = re.compile(r'<[^>]*\bdata-czeka="([^"]+)"[^>]*>')
ZAKLADKA = re.compile(r'data-n="([^"]+)"[^>]*class="uwaga"[^>]*>[^<]*\((\d+)\)</button>')


def _tekst(s: str) -> str:
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()[:LIMIT['tytul']]


def _id(s: str) -> str:
    return re.sub(r'[^A-Za-z0-9._:/-]+', '-', html.unescape(s)).strip('-')[:LIMIT['id']]


def ze_strony(s: str, liczba: int) -> list[dict]:
    if os.environ.get('WIDOKI_SPRAWY'):
        return [{'id': _id(str(x['id'])), 'tytul': _tekst(str(x.get('tytul', '')))} for x in json.loads(os.environ['WIDOKI_SPRAWY'])]
    sprawy = [{'id': _id(i), 'tytul': _tekst(t)} for i, t in DECYZJA.findall(s)]
    for m in CZEKA.finditer(s):
        t = re.search(r'data-czeka-tytul="([^"]*)"', m.group(0))
        sprawy.append({'id': _id(m.group(1)), 'tytul': _tekst(t.group(1) if t else m.group(1))})
    if sprawy or liczba <= 0:
        return sprawy
    nav = re.search(r'<nav class="sesja-zakladki".*?</nav>', s, re.S)
    zakladki = ZAKLADKA.findall(nav.group(0)) if nav else []
    return [{'id': _id(n), 'tytul': f'{_tekst(n)} ({k})'} for n, k in zakladki] or [{'id': 'czeka', 'tytul': f'{liczba} do sprawdzenia'}]


def z_czasem(skrot: str, sprawy: list[dict]) -> list[dict]:
    """Dokłada „od” (pierwsze zobaczenie) i zapamiętuje tylko obecne id; powtórzone id liczy raz."""
    plik = STAN / f'{skrot}.json'
    try:
        znane = json.loads(plik.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        znane = {}
    teraz = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
    wynik, nowe = [], {}
    for x in sprawy:
        if x['id'] and x['id'] not in nowe and len(wynik) < LIMIT['spraw']:
            nowe[x['id']] = znane.get(x['id'], teraz)
            wynik.append({**x, 'od': nowe[x['id']]})
    STAN.mkdir(parents=True, exist_ok=True)
    tymczasowy = plik.with_suffix('.nowy')
    tymczasowy.write_text(json.dumps(nowe, ensure_ascii=False), encoding='utf-8')
    tymczasowy.replace(plik)
    return wynik
