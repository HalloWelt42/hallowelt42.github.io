#!/usr/bin/env python3
"""Macht aus dem Logo des Profils die Symbole für Tab, Telefon und Installation.

    python3 werkzeug/symbole.py ../HalloWelt42/grafik/profilbild-bernstein.png

Am Telefon und auf dem Schreibtisch steht das ganze Logo auf dem Grund der Seite. Im Tab wäre es zu fein, dort zeigt es nur seine Mitte. Braucht Pillow.
"""

import sys
from pathlib import Path

from PIL import Image, ImageDraw

ZIEL = Path(__file__).resolve().parent.parent / "static"
GRUND = (11, 13, 16)
# Anteil der Kantenlänge, den das Logo einnimmt; maskierbare Symbole darf das Gerät rund beschneiden
FREI, MASKIERBAR = 0.92, 0.76
# Durchmesser der Mitte mit der 42 im Verhältnis zum ganzen Logo
MITTE = 0.235


def kachel(logo: Image.Image, kante: int, anteil: float) -> Image.Image:
    bild = Image.new("RGB", (kante, kante), GRUND)
    groesse = round(kante * anteil)
    klein = logo.resize((groesse, groesse), Image.Resampling.LANCZOS)
    bild.paste(klein, ((kante - groesse) // 2,) * 2, klein)
    return bild


def mitte(logo: Image.Image, kante: int) -> Image.Image:
    halb, radius = logo.width / 2, logo.width * MITTE / 2
    ecken = tuple(round(halb + v * radius) for v in (-1, -1, 1, 1))
    bild = logo.crop(ecken).resize((kante * 4, kante * 4), Image.Resampling.LANCZOS)
    maske = Image.new("L", bild.size, 0)
    ImageDraw.Draw(maske).ellipse((0, 0, bild.width - 1, bild.height - 1), fill=255)
    bild.putalpha(maske)
    return bild.resize((kante, kante), Image.Resampling.LANCZOS)


def main() -> None:
    logo = Image.open(sys.argv[1]).convert("RGBA")
    ZIEL.mkdir(exist_ok=True)
    kachel(logo, 180, FREI).save(ZIEL / "symbol-180.png", optimize=True)
    for kante in (192, 512):
        kachel(logo, kante, FREI).save(ZIEL / f"symbol-{kante}.png", optimize=True)
        kachel(logo, kante, MASKIERBAR).save(ZIEL / f"symbol-maskierbar-{kante}.png", optimize=True)
    mitte(logo, 96).save(ZIEL / "symbol-tab.png", optimize=True)


if __name__ == "__main__":
    main()
