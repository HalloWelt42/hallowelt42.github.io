# HalloWelt42

Die Sammelseite aller Projekte: ansehen, ausprobieren, nachlesen.

## Bauen

Namen, Texte und Links stehen in der `projekte.toml` des Repos [HalloWelt42](https://github.com/HalloWelt42/HalloWelt42). Liegt es nicht als Nachbarordner daneben, nennt die Umgebungsvariable `PROFIL` den Ort.

```bash
npm ci
npm run build
```

- `npm run dev` startet die Seite zum Entwickeln
- `npm run muster` zeigt alle Bausteine auf einer Musterseite
- `python3 werkzeug/bilder.py <ordner>` rechnet freigegebene Vorlagen in die Größen der Seite um. Der Bau nimmt nur Bilder, deren Prüfsumme in `bilder/freigabe.json` steht
- `python3 werkzeug/symbole.py <logo.png>` macht aus dem Logo des Profils die Symbole für Tab und Installation
- `node werkzeug/sperre.mjs dist` prüft die fertige Seite vor der Auslieferung: nichts Privates, kein toter Link
- `npm test` und `npm run check` prüfen Daten und Typen

## Ausliefern

Der Ablauf `.github/workflows/seite.yml` baut bei jedem Push und einmal am Tag. Die Bücher holt er aus dem Release `buecher`, Dateiname ist die Kennung aus der `projekte.toml`. Mit `epub = true` gehört neben die PDF-Datei auch ein EPUB, `auflage` nennt die Auflage ab der zweiten. Unter `teile` stehen Bände und Leseprobe, die es einzeln gibt, jeweils mit eigener Kennung und in denselben Formaten.

Unter `laden` stehen bei einem Buch oder Teil Kennungen für `pdf` und `epub`, beim Buch auch für `probe`. Diese Dateien lädt die Seite selbst, mit Fortschritt, Fortsetzen nach einem Abriss und Prüfsumme. Dafür braucht der Bau die Umgebungsvariable `AUSGABE`. Ohne Kennung kommt die Datei wie bisher aus dem Release.

## Lizenz

**Nicht-kommerzielle Nutzung** - Siehe [LICENSE](LICENSE)
