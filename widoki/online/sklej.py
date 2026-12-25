#!/usr/bin/env python3
"""Składa kopię online strony projektu: <etap>/strona.html (strona + skrypty kopii online) i <etap>/meta.json
{nazwa, liczba, kiedy, sprawy} (sprawy: sprawy.py). Użycie: sklej.py <korzeń projektu> <etap>. Drukuje dla wyslij.sh: SKROT=… i ZASOBY=… .
Liczba spraw czekających: WIDOKI_LICZBA albo suma „(N)” z wyróżnionych zakładek strony sesji (sesja.mjs)."""
import datetime
import json
import os
import pathlib
import re
import sys

import konfig
import sprawy

TU = pathlib.Path(__file__).resolve().parent
# Skrypty strony projektu: (katalog, plik). Wspólne z zakładkami Mail i Pliki leżą w serwer/web/aplikacja/ (tam też podawane jako pliki).
APLIKACJA = TU / 'serwer' / 'web' / 'aplikacja'
SKRYPTY = ((TU / 'strona', 'wysylka.js'), (TU / 'strona', 'komentarze.js'), (TU / 'strona', 'zaznaczenia.js'), (TU / 'strona', 'ukrywanie.js'), (APLIKACJA, 'aktualizacja.js'),
           (APLIKACJA, 'instalacja.js'), (APLIKACJA, 'mail-klucz.js'), (APLIKACJA, 'mail-dane.js'), (APLIKACJA, 'pasek.js'))
BAZA = '/widoki/'
# Pasek „Wyślij wszystko” wpieczony w stronę przy jej budowie: przy wysyłce podmieniamy go na bieżący (ten sam format co PASEK w scripts/pasek.mjs),
# żeby poprawka paska (np. 2026-12-23: wpisy przywrócone po ponownym otwarciu aplikacji) trafiała online bez przebudowy strony w projekcie.
ASSETS = TU.parent / 'assets'
OD, DO = '<!-- widoki:pasek -->', '<!-- /widoki:pasek -->'


def biezacy_pasek(s: str) -> str:
    if OD not in s:
        return s
    blok = f"{OD}\n{(ASSETS / 'wyslij-wszystko.html').read_text(encoding='utf-8')}<script>\n{(ASSETS / 'wyslij-wszystko.js').read_text(encoding='utf-8')}</script>\n{DO}\n"
    return re.sub(re.escape(OD) + r'[\s\S]*?' + re.escape(DO) + r'\n?', lambda _: blok, s)


def liczba(s: str) -> int:
    if os.environ.get('WIDOKI_LICZBA', '').isdigit():
        return int(os.environ['WIDOKI_LICZBA'])
    nav = re.search(r'<nav class="sesja-zakladki".*?</nav>', s, re.S)
    return sum(int(n) for n in re.findall(r'class="uwaga"[^>]*>[^<]*\((\d+)\)</button>', nav.group(0))) if nav else 0


def main():
    korzen, etap = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2])
    d = konfig.czytaj(korzen)
    s = biezacy_pasek(d['strona'].read_text(encoding='utf-8'))
    czytaj = lambda kat, n: (kat / n).read_text(encoding='utf-8')
    zmienne = {'widokiProjekt': d['skrot'], 'widokiNazwa': d['nazwa'], 'widokiBaza': BAZA}
    glowa = ('<script>' + ''.join(f'window.{k}={json.dumps(v, ensure_ascii=False)};' for k, v in zmienne.items()) + '</script>'
             '<meta name="robots" content="noindex,nofollow"><link rel="manifest" href="../manifest.webmanifest">'
             '<link rel="icon" href="../ikony/ikona-192.png"><link rel="apple-touch-icon" href="../ikony/apple-touch-icon.png">'
             '<meta name="theme-color" content="#141413"><style>' + czytaj(APLIKACJA, 'pasek.css') + czytaj(TU / 'strona', 'styl.css') + '</style>')
    s = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + glowa, s, count=1)
    skrypty = ''.join('<script>' + czytaj(kat, n) + '</script>' for kat, n in SKRYPTY)
    i = s.rindex('</body>') if '</body>' in s else len(s)
    etap.mkdir(parents=True, exist_ok=True)
    (etap / 'strona.html').write_text(s[:i] + skrypty + s[i:], encoding='utf-8')
    n = liczba(s)
    meta = {'nazwa': d['nazwa'], 'liczba': n, 'kiedy': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
            'sprawy': sprawy.z_czasem(d['skrot'], sprawy.ze_strony(s, n))}
    (etap / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False), encoding='utf-8')
    konfig.zarejestruj(d)
    print(f'SKROT={d["skrot"]}')
    print(f'ZASOBY={d["zasoby"] or ""}')
    print(f'LICZBA={meta["liczba"]}')


main()
