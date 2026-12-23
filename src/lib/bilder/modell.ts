import type { Zweisprachig } from "../sprache/sprachen";

/** Eine Datei eines Bilds in einer bestimmten Größe. */
export interface Groesse {
  readonly quelle: string;
  readonly breite: number;
  readonly hoehe: number;
}

/** Dasselbe Bild in mehreren Größen, die kleinste zuerst. */
export type Bild = readonly [Groesse, ...Groesse[]];

/** Hintergrund einer Seite: quer und als eigener Ausschnitt im Hochformat fürs Telefon. */
export interface Szenenbild {
  readonly motiv: Bild;
  readonly hoch: Bild;
  /** Mitte des Hochformats im Motiv, als Anteil der Breite */
  readonly mitte: number;
}

export interface Foto {
  readonly alt: Zweisprachig;
  /** Aufnahme je Sprache; ohne eigene englische Aufnahme steht dort die deutsche */
  readonly bild: Readonly<{ de: Bild; en: Bild }>;
}

/** Alle Bilder eines großen Projekts. Das erste Foto steht für das Projekt in Leisten und Kacheln. */
export interface Projektbilder extends Szenenbild {
  readonly fotos: readonly [Foto, ...Foto[]];
}

/** Alle freigegebenen Bilder der Seite, jeweils nach Kennung. */
export interface Bildbestand {
  readonly projekte: ReadonlyMap<string, Projektbilder>;
  readonly szenen: ReadonlyMap<string, Szenenbild>;
  readonly buecher: ReadonlyMap<string, Bild>;
}

export const srcset = (bild: Bild): string => bild.map((g) => `${g.quelle} ${g.breite}w`).join(", ");

/** Größte Fassung, für Browser ohne srcset. */
export const groesste = (bild: Bild): Groesse => bild[bild.length - 1] ?? bild[0];

/** Breite der Bilder in der Seite (sizes). Anzeige und Vorladen nehmen dieselben Werte, sonst lädt der Browser zwei Größen. */
export const BREITEN = {
  szene: "100vw",
  buehne: "(min-width: 70rem) 58vw, 94vw",
  kachel: "(min-width: 70rem) 23vw, 46vw",
  leiste: "12rem",
  buch: "(min-width: 92rem) 13rem, 8rem",
} as const;
