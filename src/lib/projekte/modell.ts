import type { Zweisprachig } from "../sprache/sprachen";
import type { Symbolname } from "../symbole";

/** Was die Haupttaste eines Projekts tut; die Beschriftung kommt aus den Texten der Oberfläche. */
export const HANDLUNGEN = ["spielen", "ansehen", "anhoeren", "ausprobieren", "einrichten", "installieren"] as const;
export type Handlung = (typeof HANDLUNGEN)[number];

export interface Gruppe {
  readonly kennung: string;
  readonly titel: Zweisprachig;
}

interface Grundlage {
  /** Teil der Adresse und Schlüssel für Bilder und Effekte, etwa "puzzta" */
  readonly kennung: string;
  readonly name: string;
  /** Kennung der Gruppe */
  readonly gruppe: string;
  /** Ein Satz für Kacheln */
  readonly satz: Zweisprachig;
  /** Dateiname im Ordner icons/ des Profils */
  readonly icon: string;
  /** Öffentliches Repo im Konto */
  readonly repo: string;
  /** Wohin die Haupttaste führt: eine laufende Seite oder das Repo */
  readonly ziel: string;
}

export interface Staerke {
  readonly symbol: Symbolname;
  readonly titel: Zweisprachig;
  readonly text: Zweisprachig;
}

/** Video auf der Projektseite; geladen wird es erst, wenn jemand auf Abspielen drückt. */
export interface Video {
  /** Kennung des Videos auf der Videoplattform */
  readonly youtube: string;
  readonly titel: Zweisprachig;
}

/** Großes Projekt: Motiv auf der Startseite und eigene Seite. */
export interface GrossesProjekt extends Grundlage {
  readonly art: "gross";
  /** Reihenfolge auf der Startseite, ab 1 */
  readonly platz: number;
  readonly handlung: Handlung;
  readonly beschreibung: Zweisprachig;
  readonly staerken: readonly Staerke[];
  readonly videos: readonly Video[];
}

/** Kleines Projekt: Kachel mit Symbol und einem Satz. */
export interface KleinesProjekt extends Grundlage {
  readonly art: "klein";
}

export type Projekt = GrossesProjekt | KleinesProjekt;

/** Kennungen von Dateien, die nicht bei der Seite liegen. Was hier fehlt, liegt bei der Seite. */
export interface Ladekennungen {
  readonly pdf?: string;
  readonly epub?: string;
}

/** Ein einzeln erhältlicher Teil eines Buchs, etwa ein Band oder die Leseprobe, in denselben Formaten wie das Buch. */
export interface Buchteil {
  readonly kennung: string;
  readonly titel: Zweisprachig;
  readonly seiten: number;
  readonly laden?: Ladekennungen;
}

/** Ein Buch aus dem Regal. Die Bücher sind auf Deutsch geschrieben, deshalb gibt es Titel und Untertitel nur einmal. */
export interface Buch {
  readonly kennung: string;
  readonly titel: string;
  readonly untertitel: string;
  /** Fehlt, solange das Buch in Arbeit ist: Dann gibt es noch keine Datei zum Lesen */
  readonly seiten?: number;
  /** Fehlt bei der ersten Auflage */
  readonly auflage?: number;
  /** Das Buch gibt es zusätzlich als EPUB */
  readonly epub?: true;
  readonly satz: Zweisprachig;
  /** Worum es geht, in ein paar Absätzen */
  readonly klappentext?: Zweisprachig;
  /** Adresse des Repos mit Quelltexten zum Buch */
  readonly begleitmaterial?: string;
  readonly teile?: readonly Buchteil[];
  readonly laden?: Ladekennungen & { readonly probe?: string };
  /** Kennung des großen Projekts, zu dem das Buch gehört: Dessen Seite zeigt es auch */
  readonly projekt?: string;
}

/** Alles, was die Seite über Projekte und Bücher weiß, in der Reihenfolge der Anzeige. */
export interface Sammlung {
  readonly gruppen: readonly Gruppe[];
  readonly grosse: readonly GrossesProjekt[];
  readonly kleine: readonly KleinesProjekt[];
  readonly buecher: readonly Buch[];
}

