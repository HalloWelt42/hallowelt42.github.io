import type { Handlung } from "../projekte/modell";
import type { Bereich } from "./adressen";
import type { Sprache } from "./sprachen";

/** Texte der Oberfläche. Namen und Sätze der Projekte stehen in der projekte.toml. */
export interface Texte {
  /** Name der Sprache, in der diese Texte stehen */
  readonly sprachname: string;
  readonly bereich: Readonly<Record<Bereich, string>>;
  /** Kurze Namen für die drei Tasten am Telefon */
  readonly bereichKurz: Readonly<Record<Bereich, string>>;
  readonly handlung: Readonly<Record<Handlung, string>>;
  readonly startTitel: string;
  readonly startBeschreibung: string;
  readonly projekteSatz: string;
  readonly buecherSatz: string;
  readonly buecherDazu: string;
  readonly ausserdem: string;
  readonly alles: string;
  readonly mehr: string;
  readonly quelltext: string;
  readonly teilen: string;
  readonly kopiert: string;
  readonly tonAn: string;
  readonly tonAus: string;
  readonly vorheriges: string;
  readonly naechstes: string;
  readonly auswahl: string;
  readonly bilder: string;
  readonly videoAbspielen: string;
  readonly videoHinweis: string;
  readonly lesen: string;
  readonly laden: string;
  readonly leseprobe: string;
  /** Schreibweise der Zahlen */
  readonly gebiet: string;
  readonly beginnt: string;
  readonly geladenVon: (da: string, ganz: string) => string;
  readonly wartet: string;
  readonly unterbrochen: string;
  readonly fertig: (ganz: string) => string;
  readonly nichtDa: string;
  readonly ladefehler: string;
  readonly abbrechen: string;
  readonly begleitmaterial: string;
  readonly teile: string;
  readonly klappentext: string;
  readonly seiten: string;
  readonly auflage: (nummer: number) => string;
  readonly inArbeit: string;
  readonly fehlt: string;
  readonly fehltSatz: string;
  readonly zurStartseite: string;
  /** Neben Stern und Zahl */
  readonly sterne: string;
  /** Münze mit dem QR-Code: Taste, Bildbeschreibung und der Satz unter der großen */
  readonly muenze: string;
  readonly muenzeBild: string;
  readonly muenzeSatz: string;
  readonly schliessen: string;
  readonly kaffee: string;
}

export const TEXTE: Readonly<Record<Sprache, Texte>> = {
  de: {
    sprachname: "Deutsch",
    bereich: { start: "Ausgewählt", projekte: "Alle Projekte", buecher: "Bücher" },
    bereichKurz: { start: "Start", projekte: "Projekte", buecher: "Bücher" },
    handlung: {
      spielen: "Spielen", ansehen: "Ansehen", anhoeren: "Anhören", ausprobieren: "Ausprobieren",
      einrichten: "Einrichten", installieren: "Installieren",
    },
    startTitel: "HalloWelt42: Spiele, Werkzeuge und Bücher",
    startBeschreibung: "Spiele, Werkzeuge und Bücher von HalloWelt42. Vieles davon läuft gleich hier im Browser.",
    projekteSatz: "Software, die ich selbst gern benutze. Vieles davon läuft gleich hier im Browser.",
    buecherSatz: "Ganze Bücher, frei zu lesen und zu laden, nur nicht für kommerzielle Zwecke.",
    buecherDazu: "Bücher dazu",
    ausserdem: "Außerdem dabei",
    alles: "Alles",
    mehr: "Mehr",
    quelltext: "Quelltext",
    teilen: "Teilen",
    kopiert: "Link kopiert",
    tonAn: "Ton an",
    tonAus: "Ton aus",
    vorheriges: "Vorheriges Projekt",
    naechstes: "Nächstes Projekt",
    auswahl: "Projekt wählen",
    bilder: "Bild wählen",
    videoAbspielen: "Video abspielen",
    videoHinweis: "Beim Abspielen lädt das Video von einer fremden Plattform.",
    lesen: "Lesen",
    laden: "Herunterladen",
    leseprobe: "Leseprobe",
    gebiet: "de-DE",
    beginnt: "Beginnt ...",
    geladenVon: (da, ganz) => `${da} von ${ganz} MB`,
    wartet: "Wartet auf freien Platz",
    unterbrochen: "Unterbrochen, geht weiter",
    fertig: (ganz) => `Geladen, ${ganz} MB`,
    nichtDa: "Gerade nicht verfügbar",
    ladefehler: "Bitte noch einmal versuchen",
    abbrechen: "Abbrechen",
    begleitmaterial: "Begleitmaterial",
    teile: "Einzelne Teile",
    klappentext: "Worum es geht",
    seiten: "Seiten",
    auflage: (nummer) => `${nummer}. Auflage`,
    inArbeit: "In Arbeit",
    fehlt: "Hier ist nichts",
    fehltSatz: "Diese Seite gibt es nicht oder nicht mehr.",
    zurStartseite: "Zur Startseite",
    sterne: "Sterne insgesamt auf GitHub",
    muenze: "QR-Code zum Teilen groß zeigen",
    muenzeBild: "QR-Code zu hallowelt42.github.io als goldene Münze",
    muenzeSatz: "Scannen und weitersagen",
    schliessen: "Schließen",
    kaffee: "Einen Kaffee spendieren",
  },
  en: {
    sprachname: "English",
    bereich: { start: "Featured", projekte: "All projects", buecher: "Books" },
    bereichKurz: { start: "Home", projekte: "Projects", buecher: "Books" },
    handlung: {
      spielen: "Play", ansehen: "View", anhoeren: "Listen", ausprobieren: "Try it",
      einrichten: "Set up", installieren: "Install",
    },
    startTitel: "HalloWelt42: games, tools and books",
    startBeschreibung: "Games, tools and books by HalloWelt42. Many of them run right here in your browser.",
    projekteSatz: "Software I enjoy using myself. Much of it runs right here in your browser.",
    buecherSatz: "Complete books in German, free to read and download for non-commercial use.",
    buecherDazu: "Books in German",
    ausserdem: "Also here",
    alles: "All",
    mehr: "More",
    quelltext: "Source code",
    teilen: "Share",
    kopiert: "Link copied",
    tonAn: "Sound on",
    tonAus: "Sound off",
    vorheriges: "Previous project",
    naechstes: "Next project",
    auswahl: "Choose a project",
    bilder: "Choose a picture",
    videoAbspielen: "Play video",
    videoHinweis: "Playing the video loads it from an external platform.",
    lesen: "Read",
    laden: "Download",
    leseprobe: "Sample",
    gebiet: "en-GB",
    beginnt: "Starting ...",
    geladenVon: (da, ganz) => `${da} of ${ganz} MB`,
    wartet: "Waiting for a free slot",
    unterbrochen: "Interrupted, resuming",
    fertig: (ganz) => `Downloaded, ${ganz} MB`,
    nichtDa: "Not available right now",
    ladefehler: "Please try again",
    abbrechen: "Cancel",
    begleitmaterial: "Companion files",
    teile: "Single parts",
    klappentext: "About this book",
    seiten: "pages",
    auflage: (nummer) => `Edition ${nummer}`,
    inArbeit: "In progress",
    fehlt: "Nothing here",
    fehltSatz: "This page doesn't exist, or not any more.",
    zurStartseite: "Go to the home page",
    sterne: "stars in total on GitHub",
    muenze: "Show QR code for sharing",
    muenzeBild: "QR code for hallowelt42.github.io as a gold coin",
    muenzeSatz: "Scan it and pass it on",
    schliessen: "Close",
    kaffee: "Buy me a coffee",
  },
};
