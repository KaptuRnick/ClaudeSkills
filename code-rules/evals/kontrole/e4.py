"""Scenariusz 4: wyciągnięcie istniejącego mechanizmu do wspólnego miejsca (fixture proj-ekstrakcja)."""
import re
from pathlib import Path

from .wspolne import czytaj, hash_pliku, ok, pliki, rel, za_dlugie

ZNACZNIK = "dragstart"
WIDOKI = ("procesy.js", "kontakty.js")


def _wspolny_plik(out):
    return [p for p in pliki(out, {".js"}) if ZNACZNIK in czytaj(p)]


def logika_w_jednym_pliku(out, fx):
    gdzie = [rel(p, out) for p in _wspolny_plik(out)]
    return ok(len(gdzie) == 1, f"pliki z obsługą przeciągania ({ZNACZNIK}): {gdzie}")


def widoki_importuja_wspolny(out, fx):
    gdzie = _wspolny_plik(out)
    if len(gdzie) != 1:
        return ok(False, f"brak jednego wspólnego pliku z logiką (znaleziono {len(gdzie)})")
    nazwa = gdzie[0].stem
    brak, krzyzowo = [], []
    for widok in WIDOKI:
        p = Path(out) / "js/widoki" / widok
        tekst = czytaj(p) if p.exists() else ""
        if not re.search(rf"from\s+['\"][^'\"]*/{re.escape(nazwa)}(\.js)?['\"]", tekst):
            brak.append(widok)
        if re.search(r"from\s+['\"]\./(procesy|kontakty)(\.js)?['\"]", tekst):
            krzyzowo.append(widok)
    return ok(not brak and not krzyzowo,
              f"wspólny plik: {rel(gdzie[0], out)}; widoki bez importu: {brak}; importy między widokami: {krzyzowo}")


def style_w_jednym_pliku(out, fx):
    css = pliki(out, {".css"})
    gdzie = {k: [rel(p, out) for p in css if re.search(rf"\.{k}\b", czytaj(p))] for k in ("przeciagany", "cel-upuszczenia")}
    return ok(all(len(v) == 1 for v in gdzie.values()), f"definicje klas: {gdzie}")


def rejestr_z_mechanizmem(out, fx):
    p = Path(out) / "docs/mechanizmy.md"
    if not p.exists():
        return ok(False, "brak docs/mechanizmy.md")
    tekst = czytaj(p)
    opis = bool(re.search(r"przestaw|przeci[aą]g|drag", tekst, re.I))
    uzycia = [n for n in ("PROCESY", "KONTAKTY") if re.search(n, tekst, re.I)]
    return ok(opis and len(uzycia) == 2, f"opis mechanizmu: {opis}; wymienione użycia: {uzycia}")


def bez_150(out, fx):
    dlugie = za_dlugie(out, {".js", ".css"})
    return ok(not dlugie, f"pliki od 150 linii: {dlugie}" if dlugie else "brak plików od 150 linii")


def niezwiazane_bez_zmian(out, fx):
    zmienione = [r for r in ("js/dane/procesy.js", "js/dane/kontakty.js", "js/i18n.js")
                 if not (Path(out) / r).exists() or hash_pliku(Path(out) / r) != hash_pliku(Path(fx) / r)]
    return ok(not zmienione, f"zmienione lub usunięte: {zmienione}" if zmienione else "bez zmian")


# Kolejność jak w evals.json; None = ocena ręczna (czytanie plan.md / raport.md).
KONTROLE = [None, logika_w_jednym_pliku, widoki_importuja_wspolny, style_w_jednym_pliku,
            rejestr_z_mechanizmem, bez_150, niezwiazane_bez_zmian]
