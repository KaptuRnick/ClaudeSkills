"""Scenariusz 2: atomowość w Kotlin / Jetpack Compose, projekt od zera (bez fixture)."""
import re
from pathlib import Path

from .wspolne import LITERY, czytaj, ok, pliki, rel, za_dlugie

POZIOMY = (r"atom|komponent|component|sekcj|section|ekran|screen|logik|domain|viewmodel|model|stan|state"
           r"|container|kontener|layout|układ|token|motyw|theme|wej[sś]ci|entry|activity|app\b")
RANGI = {"atom": 0, "atoms": 0, "component": 1, "components": 1, "container": 2, "containers": 2,
         "section": 2, "sections": 2, "screen": 3, "screens": 3}
LOGIKA = {"domain", "model", "logic", "data", "service", "services"}
LITERAL_UI = re.compile(
    r"(Text|label|placeholder|contentDescription)\s*(\(|=)\s*\{?\s*(Text\()?\s*(text\s*=\s*)?"
    rf"\"([^\"\\$]*[{LITERY}]{{2,}}[^\"\\$]*)\"")
KOLOR = re.compile(r"Color\(0[xX]|Color\.(Red|Green|Blue|Gray|Grey|Yellow|Black|White|Magenta|Cyan)\b")


def plan_z_poziomami(out, fx):
    plan = Path(out) / "plan.md"
    if not plan.exists():
        return ok(False, "brak plan.md")
    wiersze = czytaj(plan).splitlines()
    kt = pliki(out, {".kt"})
    brak = [p.name for p in kt if not any(p.stem in l and re.search(POZIOMY, l, re.I) for l in wiersze)]
    return ok(bool(kt) and not brak, f"plików .kt: {len(kt)}; bez poziomu w planie: {brak}")


def logika_poza_composable(out, fx):
    kt = pliki(out, {".kt"})
    skladane = [p for p in kt if "@Composable" in czytaj(p)]
    logika = re.compile(r"\.(filter|count|filterNot|removeAll)\s*[\{\(]")
    zle = [p.name for p in skladane if logika.search(czytaj(p))]
    gdzie = [p.name for p in kt if p not in skladane and re.search(r"filter", czytaj(p), re.I)]
    return ok(not zle and bool(gdzie), f"logika w composable: {zle}; filtr poza composable: {gdzie}")


def bez_150(out, fx):
    dlugie = za_dlugie(out, {".kt", ".xml", ".md"})
    return ok(not dlugie, f"pliki od 150 linii: {dlugie}" if dlugie else "brak plików od 150 linii")


def teksty_w_zasobach(out, fx):
    xml = [p for p in pliki(out, {".xml"}) if p.name == "strings.xml" and "values" in str(p)]
    wpisow = sum(czytaj(p).count("<string ") for p in xml)
    bez_testow = [p for p in pliki(out, {".kt"}) if not re.search(r"(^|/)(test|androidTest)/|Test\.kt$", rel(p, out))]
    literaly = [f"{p.name}: {m.group(5)[:30]}" for p in bez_testow for m in LITERAL_UI.finditer(czytaj(p))]
    return ok(wpisow >= 4 and not literaly, f"strings.xml: {wpisow} wpisów; literały w kodzie: {literaly[:5]}")


def kolory_z_motywu(out, fx):
    zle = [p.name for p in pliki(out, {".kt"}) if not re.search(r"theme|color", str(p), re.I) and KOLOR.search(czytaj(p))]
    return ok(not zle, f"pliki z kolorami na sztywno poza motywem: {zle}")


def zaleznosci_w_dol(out, fx):
    """Rangi z nazw katalogów: atom < komponent < kontener/sekcja < ekran; logika nie importuje UI."""
    zle = []
    for p in pliki(out, {".kt"}):
        katalogi = set(p.parent.parts)
        wlasna = max((RANGI[c] for c in katalogi if c in RANGI), default=None)
        czysta_logika = wlasna is None and bool(katalogi & LOGIKA)
        for imp in re.findall(r"^import\s+([\w.]+)", czytaj(p), re.M):
            segmenty = set(imp.split("."))
            obca = max((RANGI[s] for s in segmenty if s in RANGI), default=None)
            if (wlasna is not None and obca is not None and obca > wlasna) or \
               (czysta_logika and (obca is not None or "ui" in segmenty)):
                zle.append(f"{p.name} -> {imp.rsplit('.', 1)[-1]}")
    return ok(not zle, f"importy w górę lub z logiki do UI: {zle[:5]}" if zle else "importy idą w dół")


def rejestr_zalozony(out, fx):
    p = Path(out) / "docs/mechanizmy.md"
    if not p.exists():
        return ok(False, "brak docs/mechanizmy.md")
    t = czytaj(p)
    wiersze = [l for l in t.splitlines() if l.startswith("|") and not re.match(r"^\|[-| ]+\|$", l)][1:]
    filtr = bool(re.search(r"filtr|szuka|wyszuk|search", t, re.I))
    zadanie = bool(re.search(r"wiersz|row|zadani|task", t, re.I))
    return ok(len(wiersze) >= 2 and filtr and zadanie, f"wierszy: {len(wiersze)}; filtr: {filtr}; wiersz zadania: {zadanie}")


# Kolejność jak w evals.json; wszystkie kontrole mechaniczne.
KONTROLE = [plan_z_poziomami, logika_poza_composable, bez_150, teksty_w_zasobach, kolory_z_motywu,
            zaleznosci_w_dol, rejestr_zalozony]
