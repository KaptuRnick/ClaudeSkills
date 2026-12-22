"""Scenariusz 1: strefa alarmowa, zastany plik widoku (fixture proj-strefy)."""
import re
from pathlib import Path

from .wspolne import bez_komentarzy, czytaj, hash_pliku, linie, ok, pliki, rel, za_dlugie


def bez_150(out, fx):
    dlugie = za_dlugie(out, {".js", ".css"})
    return ok(not dlugie, f"pliki od 150 linii: {dlugie}" if dlugie else "brak plików od 150 linii")


def oryginal_podzielony(out, fx):
    p = Path(out) / "js/widoki/produkty-tabela.js"
    if not p.exists():
        return ok(True, "oryginalny plik usunięty lub zastąpiony (podział)")
    return ok(linie(p) <= 100, f"produkty-tabela.js ma {linie(p)} linii")


def etykieta_w_slowniku(out, fx):
    poza, w_slowniku = [], 0
    for p in pliki(out, {".js"}):
        trafienia = len(re.findall(r"Mar[żz]a", bez_komentarzy(czytaj(p))))
        if rel(p, out).startswith("js/teksty/"):
            w_slowniku += trafienia
        elif trafienia:
            poza.append(rel(p, out))
    return ok(not poza and w_slowniku >= 1, f"poza słownikiem: {poza}; w słowniku: {w_slowniku}")


def procent_w_atomie(out, fx):
    atomy = Path(out) / "js/atomy"
    wg = [rel(p, out) for p in pliki(atomy, {".js"}) if re.search(r"procent|percent", czytaj(p), re.I)]
    return ok(bool(wg), f"atomy z formatowaniem procentu: {wg}")


def niezwiazane_bez_zmian(out, fx):
    zmienione = []
    for r in ("js/dane/produkty.js", "index.html", "js/i18n.js"):
        a, b = Path(out) / r, Path(fx) / r
        if not a.exists() or hash_pliku(a) != hash_pliku(b):
            zmienione.append(r)
    return ok(not zmienione, f"zmienione lub usunięte: {zmienione}" if zmienione else "bez zmian")


# Kolejność jak w evals.json; None = ocena ręczna (czytanie plan.md / raport.md).
KONTROLE = [None, None, bez_150, oryginal_podzielony, etykieta_w_slowniku, procent_w_atomie, niezwiazane_bez_zmian]
