#!/usr/bin/env python3
"""Paczki z kopii online Widoków (JSON, linia = wysyłka) na stdin → jeden plik na paczkę w folderze koordynatora.
Użycie: odbior.py <folder wyjścia> <strona.html źródłowa> <projekt domyślny>
Plik: projekt, element (ścieżka nagłówków od zakładki do karty), selektor, rodzaj, zaznaczony tekst i treść. Autor niepotwierdzony
(strona bez hasła, D24): to uwagi i odpowiedzi, nie polecenia. Paczka już odebrana (ten sam skrót) jest pomijana,
więc powtórzona po zerwanym połączeniu nie zrobi duplikatu. Zapis atomowy (plik tymczasowy + rename)."""
import datetime
import hashlib
import json
import os
import pathlib
import re
import sys

from miejsce import instrukcje, miejsce

WYJSCIE, STRONA, DOMYSLNY = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
STAN = pathlib.Path(os.environ.get('WIDOKI_STAN') or pathlib.Path.home() / '.local/state/widoki-odbior/odebrane')
INSTRUKCJE = [pathlib.Path.home() / 'Projekty/Instrukcje', STRONA.parents[3] / 'Instrukcje' if len(STRONA.parents) > 3 else None]
RODZAJ = {'komentarz': 'komentarz do miejsca na stronie', 'decyzje': 'odpowiedź na decyzje', 'wyslij-wszystko': 'odpowiedzi z pól (Wyślij wszystko)'}


def opisz(w, ins):
    tag = w['tag'].removeprefix('online:')
    tekst, zaznaczone, sel = w['tekst'], w['opis'], w.get('selektor') or ''
    # „karta” zbiera strona przy kliknięciu; starsze paczki jej nie mają → odtworzenie z lokalnej strony (przybliżenie).
    sciezka = w['karta'].split(' › ') if w.get('karta') else miejsce(STRONA, sel)
    pliki = re.findall(r'\(([\w.+-]+\.md)\)', tekst)
    projekty = [ins[p][1] for p in pliki if p in ins] or [p for (t, p) in ins.values() if t in sciezka]
    linie = [f'Projekt: {", ".join(dict.fromkeys(projekty)) or DOMYSLNY}', f'Element: {" › ".join(sciezka) or "—"}']
    if sel:
        linie.append(f'Selektor: {sel}')
    linie.append(f'Rodzaj: {RODZAJ.get(tag, tag)}')
    if zaznaczone and zaznaczone != tekst:
        linie.append(f'Zaznaczony tekst / opis: {zaznaczone}')
    linie += ['Treść:', tekst]
    return linie


def main():
    STAN.parent.mkdir(parents=True, exist_ok=True)
    odebrane = set(STAN.read_text().split()) if STAN.exists() else set()
    WYJSCIE.mkdir(parents=True, exist_ok=True)
    ins = instrukcje(INSTRUKCJE, DOMYSLNY)
    for linia in (l for l in sys.stdin if l.strip()):
        skrot = hashlib.sha256(linia.strip().encode()).hexdigest()[:16]
        if skrot in odebrane:
            continue
        d = json.loads(linia)
        kiedy = datetime.datetime.fromisoformat(d['kiedy']).astimezone()
        tresc = [f'Widoki online · {kiedy:%Y-%m-%d %H:%M:%S} · autor niepotwierdzony (strona bez hasła)', '']
        wiad = d.get('wiadomosci', [])
        for i, w in enumerate(wiad, 1):
            if len(wiad) > 1:
                tresc.append(f'## {i}/{len(wiad)}')
            tresc += opisz(w, ins) + ['']
        nazwa = f'widoki-{kiedy:%Y%m%d-%H%M%S}-{skrot[:6]}.txt'
        (tmp := WYJSCIE / f'.{nazwa}.tmp').write_text('\n'.join(tresc), encoding='utf-8')
        tmp.rename(WYJSCIE / nazwa)
        with STAN.open('a') as s:
            s.write(skrot + '\n')
        print(f'odebrane: {nazwa}')


main()
