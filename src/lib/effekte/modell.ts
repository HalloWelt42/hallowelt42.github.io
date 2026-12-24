/** Von und bis; jedes Teilchen bekommt einen zufälligen Wert dazwischen. */
export type Spanne = readonly [von: number, bis: number];

/** Rechteck in Bildpunkten des Fensters. */
export interface Rechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

export type Form =
  | "achtel" | "blatt" | "blitz" | "bluete" | "farbkarte" | "film" | "funke" | "karteikarte" | "note"
  | "punkt" | "puzzle" | "rotor" | "schein" | "seite" | "stern" | "tropfen" | "wolke" | "zettel";

/** Wie eine Sorte Teilchen aussieht und fliegt. Winkel in Grad (0 rechts, -90 oben), Wege in Bildpunkten, Zeiten in Sekunden. */
export interface Art {
  readonly form: Form;
  readonly farben: readonly [string, ...string[]];
  readonly anzahl: number;
  readonly groesse: Spanne;
  readonly dauer: Spanne;
  readonly richtung?: Spanne;
  readonly tempo?: Spanne;
  /** Beschleunigung nach unten, negativ steigt es auf */
  readonly schwere?: number;
  /** Anteil des Tempos, der je Sekunde verloren geht */
  readonly bremse?: number;
  /** Lage am Anfang */
  readonly lage?: Spanne;
  /** Grad je Sekunde */
  readonly drehen?: Spanne;
  /** Kippt um die eigene Achse wie ein fallendes Blatt, Umdrehungen je Sekunde */
  readonly flattern?: number;
  /** Schwankt seitlich, Bildpunkte je Sekunde */
  readonly pendeln?: Spanne;
  /** Größe am Ende im Verhältnis zum Anfang */
  readonly wachsen?: number;
  /** Helligkeit schwankt wie bei Sternen */
  readonly flimmern?: boolean;
  readonly deckkraft?: number;
}

/**
 * Ein Teil des Klickeffekts. Die Teilchen starten verteilt an der Oberkante der Taste, der Reihe nach rund um sie herum
 * oder alle an einem Punkt über ihr: "x" als Anteil der Breite, "hoch" in Bildpunkten.
 */
export interface Salve {
  readonly ab: "kante" | "umriss" | { readonly x: number; readonly hoch: Spanne };
  readonly verzug?: number;
  readonly art: Art;
  /** Verbindet nahe Teilchen dieser Salve mit Linien */
  readonly faden?: { readonly farbe: string; readonly weite: number };
}
export type Wurf = readonly Salve[];

/** Stelle im Motiv, als Anteil seiner Breite und Höhe. */
export type Quelle = { readonly x: Spanne; readonly y: Spanne } | { readonly punkte: readonly (readonly [x: number, y: number])[] };

/** Leise Bewegung im Motiv: Teilchen, die ständig da sind, und Ereignisse, die ab und zu kommen. */
export interface Spiel {
  readonly stroeme: readonly { readonly quelle: Quelle; readonly art: Art }[];
  readonly ereignis?: { readonly alle: Spanne; readonly quelle: Quelle; readonly arten: readonly [Art, ...Art[]] };
}

export interface Effekt {
  readonly wurf: Wurf;
  readonly spiel: Spiel;
}
