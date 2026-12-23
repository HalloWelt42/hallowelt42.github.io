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
- `npm test` und `npm run check` prüfen Daten und Typen

## Lizenz

**Nicht-kommerzielle Nutzung** - Siehe [LICENSE](LICENSE)
