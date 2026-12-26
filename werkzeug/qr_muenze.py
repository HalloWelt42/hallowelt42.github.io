"""Baut static/teilen-muenze.svg: der QR-Code der Seite als goldene Münze.

Version 3 mit Fehlerkorrektur H: 22 der 70 Codewörter dürfen falsch sein, 11 je Block. Der Stern in der Mitte verbraucht
davon rund die Hälfte, der Rest bleibt für schlechtes Licht und Fingerabdrücke. Großbuchstaben passen in den kleinen
Zeichensatz des Codes, so reichen 29 Felder je Seite; Schema und Rechnername unterscheiden Groß und Klein nicht.
Aufruf: python3 werkzeug/qr_muenze.py (braucht qrencode)
"""
import math
import random
import subprocess
from pathlib import Path

ADRESSE = "HTTPS://HALLOWELT42.GITHUB.IO/"
ZIEL = Path(__file__).parent.parent / "static" / "teilen-muenze.svg"
N = 29
MITTE = N / 2
SCHEIBE = 21.9
RAND = 1.3
STERN_FREI = 4.9
HOECHSTENS_JE_BLOCK = 7
DUNKEL = "#241503"
VIER = "M0 0H1.1V2.1H2.1V0H3.2V5H2.1V3.1H0Z"
ZWEI = "M0 0H3.2V3H1.1V4H3.2V5H0V2H2.1V1H0Z"
ECKEN = ((0, 0), (N - 7, 0), (0, N - 7))
Feld = tuple[int, int]


def felder() -> set[Feld]:
    """Alle dunklen Felder. "ASCIIi" schreibt je Feld zwei Zeichen und kehrt um: Leerzeichen sind dunkel."""
    befehl = ["qrencode", "-l", "H", "-v", "3", "-t", "ASCIIi", "-m", "0", "-o", "-", ADRESSE]
    zeilen = subprocess.run(befehl, capture_output=True, text=True, check=True).stdout.splitlines()
    if len(zeilen) != N:
        raise SystemExit(f"Der Code hat {len(zeilen)} statt {N} Felder je Seite")
    return {(x, y) for y in range(N) for x in range(N) if zeilen[y].ljust(2 * N)[2 * x] == " "}


def in_ecke(x: int, y: int) -> bool:
    return any(ex <= x < ex + 7 and ey <= y < ey + 7 for ex, ey in ECKEN)


def codewoerter() -> dict[Feld, int]:
    """Welches Codewort in welchem Feld steht (Zickzack von rechts unten)."""
    def fest(x: int, y: int) -> bool:
        return (x < 9 and y < 9) or (x >= N - 8 and y < 9) or (x < 9 and y >= N - 8) or 6 in (x, y) or (20 <= x <= 24 and 20 <= y <= 24)

    wort: dict[Feld, int] = {}
    bit, x, hoch = 0, N - 1, True
    while x > 0:
        x -= x == 6
        for i in range(N):
            y = N - 1 - i if hoch else i
            for spalte in (x, x - 1):
                if not fest(spalte, y):
                    wort[spalte, y] = bit // 8
                    bit += 1
        hoch = not hoch
        x -= 2
    return wort


def abstand(x: int, y: int) -> float:
    return math.hypot(x + 0.5 - MITTE, y + 0.5 - MITTE)


def stern(cx: float, cy: float, r: float, innen: float) -> str:
    ecken = []
    for i in range(10):
        weit, winkel = r * (innen if i % 2 else 1), math.radians(i * 36 - 90)
        ecken.append(f"{cx + weit * math.cos(winkel):.2f} {cy + weit * math.sin(winkel):.2f}")
    return "M" + "L".join(ecken) + "Z"


def zahl(wert: float) -> str:
    return f"{wert:.2f}".rstrip("0").rstrip(".")


def punkt(x: float, y: float, r: float) -> str:
    return f"M{zahl(x - r)} {zahl(y)}a{zahl(r)} {zahl(r)} 0 1 1 {zahl(2 * r)} 0a{zahl(r)} {zahl(r)} 0 1 1 {zahl(-2 * r)} 0"


def verschmolzen(da: set[Feld]) -> str:
    """Runde Felder, Nachbarn als ein Strich, alles in einem Pfad: so bleiben keine Nähte."""
    d, r = "", 0.48
    for x, y in sorted(da):
        d += punkt(x + 0.5, y + 0.5, r)
        if (x + 1, y) in da:
            d += f"M{x + 0.5} {zahl(y + 0.5 - r)}h1v{2 * r}h-1Z"
        if (x, y + 1) in da:
            d += f"M{zahl(x + 0.5 - r)} {y + 0.5}h{2 * r}v1h-{2 * r}Z"
    return d


def pruefen(verdeckt: set[Feld], dunkel: set[Feld]) -> None:
    """Unter dem Stern liest ein Scanner überall dasselbe: Beide Fälle müssen in der Fehlerkorrektur Platz haben."""
    wort = codewoerter()
    for falsch in (verdeckt & dunkel, verdeckt - dunkel):
        kaputt = {wort[f] for f in falsch if f in wort}
        for block in (0, 1):
            if len([w for w in kaputt if w % 2 == block]) > HOECHSTENS_JE_BLOCK:
                raise SystemExit("Der Stern verdeckt zu viel")


def muenze() -> str:
    zufall = random.Random(42)
    dunkel = felder()
    verdeckt = {(x, y) for x in range(N) for y in range(N) if abstand(x, y) < STERN_FREI}
    pruefen(verdeckt, dunkel)
    weit = range(-9, N + 9)
    zier = [(x, y) for x in weit for y in weit if not (-2 <= x < N + 2 and -2 <= y < N + 2) and abstand(x, y) < SCHEIBE - 1.5 and zufall.random() < 0.5]
    aussen = SCHEIBE + RAND
    raendel = "".join(f'<path d="M0 {-SCHEIBE - 1.15}V{-SCHEIBE - 0.35}" transform="rotate({i * 2.5:g})"/>' for i in range(144))
    ecken = "".join(
        f'<rect x="{x + 0.5}" y="{y + 0.5}" width="6" height="6" rx="2.9" fill="none" stroke="{DUNKEL}" stroke-width="1.08"/>'
        f'<circle cx="{x + 3.5}" cy="{y + 3.5}" r="1.55" fill="{DUNKEL}"/>'
        f'<path d="{stern(x + 3.5, y + 3.58, 1.15, 0.5)}" fill="#8a5710" stroke="#8a5710" stroke-width=".18" stroke-linejoin="round"/>'
        for x, y in ECKEN
    )
    s = 2.7 / 5
    return "".join([
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{zahl(MITTE - aussen)} {zahl(MITTE - aussen)} {zahl(2 * aussen)} {zahl(2 * aussen)}"><defs>',
        '<linearGradient id="g" x2=".6" y2="1"><stop stop-color="#ffe9a6"/><stop offset=".45" stop-color="#e9b440"/><stop offset="1" stop-color="#a86c14"/></linearGradient>',
        '<linearGradient id="m" x2=".7" y2="1"><stop stop-color="#e7ebf0"/><stop offset=".5" stop-color="#8b939d"/><stop offset="1" stop-color="#4b525a"/></linearGradient>',
        '<linearGradient id="p" x2=".7" y2="1"><stop stop-color="#fff6d8"/><stop offset=".55" stop-color="#ffdf8e"/><stop offset="1" stop-color="#f2bd52"/></linearGradient></defs>',
        f'<g transform="translate({MITTE} {MITTE})"><circle r="{zahl(aussen)}" fill="url(#m)"/><g stroke="#2b3036" stroke-width=".4">{raendel}</g><circle r="{SCHEIBE}" fill="#17120a"/><circle r="{zahl(SCHEIBE - 0.7)}" fill="url(#p)"/></g>',
        f'<path fill="#5a3a0a" opacity=".4" d="{"".join(punkt(x + 0.5, y + 0.5, 0.4) for x, y in zier)}"/>',
        f'<path fill="{DUNKEL}" d="{verschmolzen({f for f in dunkel if not in_ecke(*f)} - verdeckt)}"/>{ecken}',
        f'<path d="{stern(MITTE, MITTE + 0.35, 5, 0.56)}" fill="{DUNKEL}" stroke="{DUNKEL}" stroke-width="1.9" stroke-linejoin="round"/>',
        f'<path d="{stern(MITTE, MITTE + 0.35, 4.75, 0.56)}" fill="url(#g)" stroke="url(#g)" stroke-width="1" stroke-linejoin="round"/>',
        f'<g transform="translate({zahl(MITTE - 3.45 * s)} {zahl(MITTE + 0.45 - 2.5 * s)}) scale({s:g})" fill="{DUNKEL}"><path d="{VIER}"/><path transform="translate(3.7)" d="{ZWEI}"/></g></svg>\n',
    ])


if __name__ == "__main__":
    ZIEL.write_text(muenze(), encoding="utf8")
    print(f"{ZIEL.name}: {ZIEL.stat().st_size // 1024} KB")
