#!/usr/bin/env python3
"""Ocena jednego uruchomienia testowego skilla code-rules (oczekiwania z evals/evals.json).
Wymaga: python3 (biblioteka standardowa, bez instalacji).

Użycie: python3 ocena.py <id_eval 1|2|3|4> <katalog_outputs> <katalog_fixture lub -> [ocena_reczna.json]
Wynik (stdout): JSON {expectations:[{text, passed, evidence}], summary:{passed, failed, total, pass_rate}}.

Oczekiwania mechaniczne sprawdza skrypt (moduły w kontrole/). Oczekiwania jakościowe (czytanie plan.md i
raport.md) są ręczne: plik ocena_reczna.json ma postać {"1": {"passed": true, "evidence": "..."}}, gdzie klucz to
numer oczekiwania od 1. Brak wpisu oznacza niezaliczone z adnotacją „nieocenione".
"""
import json
import sys
from pathlib import Path

from kontrole import e1, e2, e3, e4
from kontrole.wspolne import czytaj

KONTROLE = {1: e1.KONTROLE, 2: e2.KONTROLE, 3: e3.KONTROLE, 4: e4.KONTROLE}


def wczytaj_reczne(sciezka):
    if sciezka and Path(sciezka).exists():
        return json.loads(czytaj(sciezka))
    return {}


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    eid, out, fx = int(sys.argv[1]), sys.argv[2], sys.argv[3]
    reczne = wczytaj_reczne(sys.argv[4] if len(sys.argv) > 4 else None)
    spec = json.loads(czytaj(Path(__file__).with_name("evals.json")))["evals"]
    teksty = next(e for e in spec if e["id"] == eid)["expectations"]
    wynik = []
    for i, (tekst, kontrola) in enumerate(zip(teksty, KONTROLE[eid]), start=1):
        r = kontrola(out, fx) if kontrola else reczne.get(str(i), {"passed": False, "evidence": "nieocenione (ocena ręczna)"})
        wynik.append({"text": tekst, "passed": bool(r["passed"]), "evidence": str(r["evidence"])})
    zal = sum(1 for w in wynik if w["passed"])
    podsumowanie = {"passed": zal, "failed": len(wynik) - zal, "total": len(wynik), "pass_rate": round(zal / len(wynik), 2)}
    print(json.dumps({"expectations": wynik, "summary": podsumowanie}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
