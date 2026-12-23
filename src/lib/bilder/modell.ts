import type { Zweisprachig } from "../sprache/sprachen";

/** Eine Datei eines Bilds in einer bestimmten Größe. */
export interface Groesse {
  readonly quelle: string;
  readonly breite: number;
  readonly hoehe: number;
}

/** Dasselbe Bild in mehreren Größen, die kleinste zuerst. */
export type Bild = readonly [Groesse, ...Groesse[]];

export interface Foto {
  readonly alt: Zweisprachig;
  /** Aufnahme je Sprache; ohne eigene englische Aufnahme steht dort die deutsche */
  readonly bild: Readonly<{ de: Bild; en: Bild }>;
}

/** Alle Bilder eines großen Projekts. */
export interface Projektbilder {
  /** Motiv im Querformat */
  readonly motiv: Bild;
  /** Ausschnitt des Motivs im Hochformat fürs Telefon */
  readonly hoch: Bild;
  readonly fotos: readonly Foto[];
}

export const srcset = (bild: Bild): string => bild.map((g) => `${g.quelle} ${g.breite}w`).join(", ");

/** Größte Fassung, für Browser ohne srcset. */
export const groesste = (bild: Bild): Groesse => bild[bild.length - 1] ?? bild[0];
