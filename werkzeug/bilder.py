#!/usr/bin/env python3
"""Rechnet freigegebene Vorlagen in die Größen der Seite um und schreibt die Freigabeliste.

    python3 werkzeug/bilder.py <ordner mit freigaben.json>

Die freigaben.json der Vorlagen nennt je Bild Projekt, Art, Datei und Prüfsumme. Weicht eine Vorlage davon ab, bricht das
Werkzeug ab. Es entstehen bilder/<projekt>/ und bilder/freigabe.json mit Maßen und Prüfsummen, gegen die der Bau der Seite prüft.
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
        bild.resize((breite, hoehe), Image.Resampling.LANCZOS).save(ZIEL / datei, quality=guete, method=6)
        groessen.append({"datei": datei, "breite": breite, "hoehe": hoehe, "sha256": summe(ZIEL / datei)})
    return groessen


def hochformat(bild: Image.Image, mitte: float) -> Image.Image:
    breite = round(bild.height * HOCH_VERHAELTNIS)
    links = min(max(round(bild.width * mitte - breite / 2), 0), bild.width - breite)
    return bild.crop((links, 0, links + breite, bild.height))


def umrechnen(vorlage: Path, projekt: str, art: str, mitte: float) -> dict:
    bild = Image.open(vorlage).convert("RGB")
    if art == "motiv":
        return {
            "motiv": schreiben(bild, f"{projekt}/motiv", MOTIV_BREITEN, 82),
            "hoch": schreiben(hochformat(bild, mitte), f"{projekt}/hoch", HOCH_BREITEN, 82),
        }
    treffer = FOTO_NAME.search(vorlage.name)
    if not treffer:
        sys.exit(f"{vorlage.name}: Nummer und Sprache fehlen im Namen")
    nummer, sprache = treffer.groups()
    groessen = schreiben(bild, f"{projekt}/foto-{nummer}-{sprache}", FOTO_BREITEN, 86)
    return {"fotos": [{"nummer": int(nummer), "sprache": sprache, "groessen": groessen}]}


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
    liste: dict[str, dict] = {}
    for e in sorted(freigaben, key=lambda e: (e["projekt"], e["datei"])):
        (ZIEL / e["projekt"]).mkdir(exist_ok=True)
        neu = umrechnen(quelle / e["datei"], e["projekt"], e["art"], angaben[e["projekt"]]["mitte"])
        bilder = liste.setdefault(e["projekt"], {"fotos": []})
        bilder["fotos"] += neu.pop("fotos", [])
        bilder.update(neu)
    (ZIEL / "freigabe.json").write_text(json.dumps(liste, indent=2) + "\n", encoding="utf-8")
    dateien = list(ZIEL.rglob("*.webp"))
    print(f"{len(dateien)} Bilder, {sum(d.stat().st_size for d in dateien) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
