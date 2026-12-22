"""Scenariusz 3: rejestr i reużycie istniejącej wyszukiwarki tabeli (fixture proj-rejestr)."""
import re
from pathlib import Path

from .wspolne import czytaj, ok, pliki, rel


def importuje_atom(out, fx):
    p = Path(out) / "js/widoki/dostawcy.js"
    if not p.exists():
        return ok(False, "brak dostawcy.js")
    return ok(re.search(r"from\s+['\"][^'\"]*szukanie-tabeli(\.js)?['\"]", czytaj(p)), "import szukanie-tabeli w dostawcy.js")


def bez_drugiej_implementacji(out, fx):
    nowe = [rel(p, out) for p in pliki(out, {".js"})
            if not (Path(fx) / rel(p, out)).exists() and re.search(r"filtr|szukaj|search|wyszuk", p.name, re.I)]
    d = Path(out) / "js/widoki/dostawcy.js"
    wlasne = bool(d.exists() and re.search(
        r"addEventListener\(\s*['\"]input['\"]|toLowerCase\(\)\.includes|toLocaleLowerCase", czytaj(d)))
    definicje = sum(len(re.findall(r"(function|const|let)\s+normalizujFraze\b", czytaj(p))) for p in pliki(out, {".js"}))
    return ok(not nowe and not wlasne and definicje == 1,
              f"nowe pliki wyszukiwarki: {nowe}; własna obsługa input w widoku: {wlasne}; definicji normalizujFraze: {definicje}")


def style_z_jednego_pliku(out, fx):
    css = pliki(out, {".css"})
    szukaj = [rel(p, out) for p in css if re.search(r"\.szukaj\b", czytaj(p))]
    trafienie = [rel(p, out) for p in css if re.search(r"\.trafienie\b", czytaj(p))]
    d = Path(out) / "js/widoki/dostawcy.js"
    inline = bool(d.exists() and re.search(r"style\s*=", czytaj(d)))
    return ok(len(szukaj) == 1 and len(trafienie) == 1 and not inline,
              f".szukaj w: {szukaj}; .trafienie w: {trafienie}; style inline: {inline}")


def placeholder_przez_t(out, fx):
    d = Path(out) / "js/widoki/dostawcy.js"
    if not d.exists():
        return ok(False, "brak dostawcy.js")
    wartosci = re.findall(r"placeholder\s*=\s*\"([^\"]*)\"", czytaj(d))
    zle = [w for w in wartosci if not re.fullmatch(r"\$\{t\(['\"][^'\"]+['\"]\)\}", w)]
    return ok(bool(wartosci) and not zle, f"placeholdery: {wartosci}; nie przez t(): {zle}")


def rejestr_z_dostawcami(out, fx):
    p = Path(out) / "docs/mechanizmy.md"
    if not p.exists():
        return ok(False, "brak rejestru")
    wiersz = [l for l in czytaj(p).splitlines() if re.search(r"Wyszukiwarka", l)]
    return ok(bool(wiersz) and re.search(r"DOSTAWCY", wiersz[0], re.I), f"wiersz: {wiersz[0][-80:] if wiersz else 'brak'}")


# Kolejność jak w evals.json; None = ocena ręczna (czytanie plan.md / raport.md).
KONTROLE = [None, importuje_atom, bez_drugiej_implementacji, style_z_jednego_pliku, placeholder_przez_t, rejestr_z_dostawcami]
