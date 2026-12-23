#!/usr/bin/env python3
"""Rechnet freigegebene Vorlagen in die Größen der Seite um und schreibt die Freigabeliste.

    python3 werkzeug/bilder.py <ordner mit freigaben.json>

Die freigaben.json der Vorlagen nennt je Bild den Namen (Projekt, Szene oder Buch), Art, Datei und Prüfsumme. Weicht eine Vorlage davon ab, bricht das
Werkzeug ab. Es entstehen die Ordner projekte, szenen und buecher unter bilder/ und dazu bilder/freigabe.json mit Maßen und Prüfsummen, gegen die der Bau der Seite prüft.
Den Bildausschnitt fürs Telefon und die Beschreibungen nennt bilder/angaben.json. Braucht Pillow.
"""

import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

from PIL import Image

ZIEL = Path(__file__).resolve().parent.parent / "bilder"
MOTIV_BREITEN = (480, 1280, 1920)
HOCH_BREITEN = (360, 720)
FOTO_BREITEN = (800, 1600)
BUCH_BREITEN = (240, 640)
HOCH_VERHAELTNIS = 9 / 16
FOTO_NAME = re.compile(r"-(\d+)-(de|en)\.\w+$")


def summe(datei: Path) -> str:
    return hashlib.sha256(datei.read_bytes()).hexdigest()


def breiten_bis(wunsch: tuple[int, ...], vorhanden: int) -> list[int]:
    """Nie vergrößern: was breiter wäre als die Vorlage, kommt einmal in deren Breite."""
    return sorted({min(b, vorhanden) for b in wunsch})


def schreiben(bild: Image.Image, stamm: str, breiten: tuple[int, ...], guete: int) -> list[dict]:
    """Ein Bild in allen Größen; zurück kommen die Einträge für die Freigabeliste, die kleinste zuerst."""
    groessen = []
    for breite in breiten_bis(breiten, bild.width):
        hoehe = round(bild.height * breite / bild.width)
        datei = f"{stamm}-{breite}.webp"
        (ZIEL / datei).parent.mkdir(parents=True, exist_ok=True)
        bild.resize((breite, hoehe), Image.Resampling.LANCZOS).save(ZIEL / datei, quality=guete, method=6)
        groessen.append({"datei": datei, "breite": breite, "hoehe": hoehe, "sha256": summe(ZIEL / datei)})
    return groessen


def hochformat(bild: Image.Image, mitte: float) -> Image.Image:
    breite = round(bild.height * HOCH_VERHAELTNIS)
    links = min(max(round(bild.width * mitte - breite / 2), 0), bild.width - breite)
    return bild.crop((links, 0, links + breite, bild.height))


def szene(vorlage: Path, stamm: str, mitte: float) -> dict:
    bild = Image.open(vorlage).convert("RGB")
    return {"motiv": schreiben(bild, f"{stamm}/motiv", MOTIV_BREITEN, 82), "hoch": schreiben(hochformat(bild, mitte), f"{stamm}/hoch", HOCH_BREITEN, 82)}


def foto(vorlage: Path, stamm: str) -> dict:
    treffer = FOTO_NAME.search(vorlage.name)
    if not treffer:
        sys.exit(f"{vorlage.name}: Nummer und Sprache fehlen im Namen")
    nummer, sprache = treffer.groups()
    groessen = schreiben(Image.open(vorlage).convert("RGB"), f"{stamm}/foto-{nummer}-{sprache}", FOTO_BREITEN, 86)
    return {"nummer": int(nummer), "sprache": sprache, "groessen": groessen}


def umrechnen(eintrag: dict, vorlage: Path, angaben: dict, liste: dict) -> None:
    """Rechnet eine Vorlage um und trägt das Ergebnis je nach Art in die Freigabeliste ein."""
    name = eintrag["projekt"]
    match eintrag["art"]:
        case "motiv":
            liste["projekte"].setdefault(name, {"fotos": []}).update(szene(vorlage, f"projekte/{name}", angaben["projekte"][name]["mitte"]))
        case "bildschirmfoto":
            liste["projekte"].setdefault(name, {"fotos": []})["fotos"].append(foto(vorlage, f"projekte/{name}"))
        case "szene":
            liste["szenen"][name] = szene(vorlage, f"szenen/{name}", angaben["szenen"][name]["mitte"])
        case "buch":
            liste["buecher"][name] = schreiben(Image.open(vorlage).convert("RGB"), f"buecher/{name}", BUCH_BREITEN, 86)
        case art:
            sys.exit(f"{vorlage.name}: Art {art} ist unbekannt")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    quelle = Path(sys.argv[1])
    freigaben = json.loads((quelle / "freigaben.json").read_text(encoding="utf-8"))
    angaben = json.loads((ZIEL / "angaben.json").read_text(encoding="utf-8"))
    falsch = [e["datei"] for e in freigaben if summe(quelle / e["datei"]) != e["sha256"]]
    if falsch:
        sys.exit("Ohne gültige Freigabe: " + ", ".join(falsch))
    for ordner in ZIEL.iterdir():
        if ordner.is_dir():
            shutil.rmtree(ordner)
    liste: dict[str, dict] = {"projekte": {}, "szenen": {}, "buecher": {}}
    for eintrag in sorted(freigaben, key=lambda e: (e["projekt"], e["datei"])):
        umrechnen(eintrag, quelle / eintrag["datei"], angaben, liste)
    (ZIEL / "freigabe.json").write_text(json.dumps(liste, indent=2) + "\n", encoding="utf-8")
    dateien = list(ZIEL.rglob("*.webp"))
    print(f"{len(dateien)} Bilder, {sum(d.stat().st_size for d in dateien) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
