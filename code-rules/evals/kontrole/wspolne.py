"""Wspólne funkcje kontroli (atomy): czytanie plików, liczenie linii, wynik oczekiwania."""
import hashlib
from pathlib import Path

LITERY = "A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż"
POMIJANE = ("plan.md", "raport.md", "metrics.json", "transcript.md")


def czytaj(p):
    return Path(p).read_text(encoding="utf-8", errors="replace")


def linie(p):
    return len(czytaj(p).splitlines())


def pliki(root, rozszerzenia=None):
    """Pliki projektu (bez plan.md / raport.md), opcjonalnie tylko wskazane rozszerzenia."""
    return [p for p in sorted(Path(root).rglob("*"))
            if p.is_file() and p.name not in POMIJANE
            and (rozszerzenia is None or p.suffix in rozszerzenia)]


def rel(p, root):
    return str(Path(p).relative_to(root))


def hash_pliku(p):
    return hashlib.sha1(Path(p).read_bytes()).hexdigest()


def bez_komentarzy(tekst):
    return "\n".join(l for l in tekst.splitlines() if not l.strip().startswith(("//", "*", "/*")))


def ok(passed, evidence):
    return {"passed": bool(passed), "evidence": evidence}


def za_dlugie(out, rozszerzenia):
    """Pliki od 150 linii (strefa ZAKAZ)."""
    return [(rel(p, out), linie(p)) for p in pliki(out, rozszerzenia) if linie(p) >= 150]
