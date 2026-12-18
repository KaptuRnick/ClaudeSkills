"""Zapis jednego „Pliku dla koordynatora” po pobraniu z serwera (woła go odbior-plikow.sh).

Użycie: odbior_plikow.py <pobrany plik tymczasowy> <katalog załączników> <katalog notek>, gotowe.json z serwera na stdin.
Sprawdza rozmiar i sha256 z serwerem (niezgodność = kod 1 i skasowany plik tymczasowy: następne przejście pobiera od nowa),
nadaje nazwę widoki-RRRRMMDD-HHMM-<nazwa> i zapisuje notkę dla koordynatora. Oba zapisy atomowe (rename)."""
import datetime
import hashlib
import json
import pathlib
import re
import sys

DOMYSLNY_PROJEKT = 'ogólne'


def skrot_sha(sciezka: pathlib.Path) -> str:
    h = hashlib.sha256()
    with sciezka.open('rb') as f:
        for kawalek in iter(lambda: f.read(1 << 20), b''):
            h.update(kawalek)
    return h.hexdigest()


def wolna_nazwa(katalog: pathlib.Path, kiedy: datetime.datetime, nazwa: str) -> pathlib.Path:
    czysta = pathlib.Path(re.sub(r'[^\w.\-]+', '_', nazwa).strip('._')[-100:] or 'plik')
    kandydat, numer = katalog / f'widoki-{kiedy:%Y%m%d-%H%M}-{czysta}', 2
    while kandydat.exists():
        kandydat, numer = katalog / f'widoki-{kiedy:%Y%m%d-%H%M}-{czysta.stem}-{numer}{czysta.suffix}', numer + 1
    return kandydat


def main() -> int:
    tmp, zalaczniki, notki = (pathlib.Path(a) for a in sys.argv[1:4])
    meta = json.load(sys.stdin)
    rozmiar = tmp.stat().st_size
    sha = skrot_sha(tmp)
    if rozmiar != meta['rozmiar'] or sha != meta['sha256']:
        print(f'odbior_plikow: niezgodny {meta["nazwa"]}: {rozmiar} B / {sha[:12]} zamiast {meta["rozmiar"]} B / {meta["sha256"][:12]}')
        tmp.unlink()
        return 1
    kiedy = datetime.datetime.fromisoformat(meta.get('koniec') or meta['kiedy'])
    cel = wolna_nazwa(zalaczniki, kiedy, meta['nazwa'])
    tmp.rename(cel)
    tresc = [
        'Plik dla koordynatora z Widoków (strona „Pliki”, wysłany przez Andrzeja), oryginał bajt w bajt.',
        f'Plik: {cel}',
        f'Projekt: {meta.get("projekt") or DOMYSLNY_PROJEKT}',
        f'Opis: {meta.get("opis") or "(brak)"}',
        f'Nazwa u Andrzeja: {meta["nazwa"]}, typ: {meta.get("typ") or "?"}, rozmiar: {rozmiar} B, sha256 zgodne z serwerem: {sha}',
    ]
    nazwa_notki = f'{cel.name}.txt'   # nazwa pliku jest wolna, więc notka też
    (notka := notki / f'.{nazwa_notki}.tmp').write_text('\n'.join(tresc) + '\n', encoding='utf-8')
    notka.rename(notki / nazwa_notki)
    print(f'odebrany plik: {cel.name} ({rozmiar} B)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
