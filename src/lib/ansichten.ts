import { BREITEN, groesste, srcset, type Bild, type Bildbestand, type Szenenbild } from "./bilder/modell";
import { KONTO } from "./konto";
import type { Buch, GrossesProjekt, Handlung, Ladekennungen, Sammlung } from "./projekte/modell";
import { projektpfad } from "./sprache/adressen";
import type { Sprache } from "./sprache/sprachen";
import type { Symbolname } from "./symbole";

/** Was die Seiten zeigen: Daten und Bilder verbunden, fertig in einer Sprache. */
export interface Gruppentitel {
  readonly kennung: string;
  readonly titel: string;
}

export interface Projektkarte {
  readonly kennung: string;
  readonly name: string;
  readonly gruppe: Gruppentitel;
  readonly satz: string;
  /** Eigene Seite des Projekts */
  readonly seite: string;
  /** Wohin die Haupttaste führt */
  readonly ziel: string;
  readonly handlung: Handlung;
  /** Repo, sofern die Haupttaste nicht schon dorthin führt */
  readonly quelltext?: string;
  readonly foto: Bild;
}

export interface Schaustueck extends Projektkarte {
  readonly szene: Szenenbild;
}

export interface Projektseite extends Schaustueck {
  readonly beschreibung: string;
  readonly staerken: readonly { readonly symbol: Symbolname; readonly titel: string; readonly text: string }[];
  readonly videos: readonly { readonly youtube: string; readonly titel: string }[];
  readonly fotos: readonly { readonly alt: string; readonly bild: Bild }[];
  /** Bücher zu diesem Projekt */
  readonly buecher: readonly Buchkarte[];
}

export interface Kleinkarte {
  readonly kennung: string;
  readonly name: string;
  readonly gruppe: string;
  readonly satz: string;
  readonly ziel: string;
  readonly icon: string;
}

/** Liegt entweder bei der Seite oder wird über eine Kennung geladen. */
export type Datei = { readonly ziel: string } | { readonly kennung: string };

/** Die Dateien einer Ausgabe zum Lesen und Herunterladen. */
export interface Ausgabe {
  readonly seiten: number;
  readonly pdf: Datei;
  readonly epub?: Datei;
}

export interface Teilkarte extends Ausgabe {
  readonly kennung: string;
  readonly titel: string;
}

export interface Buchkarte {
  readonly kennung: string;
  readonly titel: string;
  readonly untertitel: string;
  readonly satz: string;
  /** Absätze */
  readonly klappentext?: readonly string[];
  /** Fehlt bei einem Buch in Arbeit */
  readonly ausgabe?: Ausgabe & { readonly auflage?: number };
  /** Leseprobe zum ganzen Buch */
  readonly probe?: Datei;
  /** Bände und Leseprobe, die es einzeln gibt */
  readonly teile?: readonly Teilkarte[];
  readonly begleitmaterial?: string;
  readonly bild: Bild;
}

/** Ein Bild zum Vorladen mit denselben Angaben wie in der Seite. */
export interface Vorratsbild {
  readonly src: string;
  readonly srcset: string;
  readonly sizes: string;
}

export const iconpfad = (datei: string): string => `/icons/${datei}`;
export const buchpfad = (kennung: string, art: "pdf" | "epub"): string => `/buecher/${kennung}.${art}`;

const ausgabe = (kennung: string, seiten: number, epub = false, laden: Ladekennungen = {}): Ausgabe => {
  const datei = (art: "pdf" | "epub"): Datei => (laden[art] ? { kennung: laden[art] } : { ziel: buchpfad(kennung, art) });
  return { seiten, pdf: datei("pdf"), ...(epub ? { epub: datei("epub") } : {}) };
};

export function ansichten({ gruppen, grosse, kleine, buecher }: Sammlung, bestand: Bildbestand, sprache: Sprache) {
  const gruppe = (kennung: string): Gruppentitel => ({ kennung, titel: gruppen.find((g) => g.kennung === kennung)?.titel[sprache] ?? "" });

  const buchkarte = ({ kennung, titel, untertitel, satz, klappentext, seiten: anzahl, auflage, epub, begleitmaterial, teile, laden }: Buch): Buchkarte => ({
    kennung,
    titel,
    untertitel,
    satz: satz[sprache],
    ...(klappentext ? { klappentext: klappentext[sprache].split(/\n{2,}/) } : {}),
    ...(anzahl ? { ausgabe: { ...ausgabe(kennung, anzahl, epub, laden), ...(auflage ? { auflage } : {}) } } : {}),
    ...(teile ? { teile: teile.map((teil) => ({ kennung: teil.kennung, titel: teil.titel[sprache], ...ausgabe(teil.kennung, teil.seiten, epub, teil.laden) })) } : {}),
    ...(laden?.probe ? { probe: { kennung: laden.probe } } : {}),
    ...(begleitmaterial ? { begleitmaterial } : {}),
    bild: finden(bestand.buecher, kennung),
  });

  const projektseite = (p: GrossesProjekt): Projektseite => {
    const bilder = finden(bestand.projekte, p.kennung);
    const repo = `${KONTO}/${p.repo}`;
    return {
      kennung: p.kennung,
      name: p.name,
      gruppe: gruppe(p.gruppe),
      satz: p.satz[sprache],
      seite: projektpfad(sprache, p.kennung),
      ziel: p.ziel,
      handlung: p.handlung,
      ...(p.ziel === repo ? {} : { quelltext: repo }),
      foto: bilder.fotos[0].bild[sprache],
      szene: { motiv: bilder.motiv, hoch: bilder.hoch, mitte: bilder.mitte },
      beschreibung: p.beschreibung[sprache],
      staerken: p.staerken.map((s) => ({ symbol: s.symbol, titel: s.titel[sprache], text: s.text[sprache] })),
      videos: p.videos.map((v) => ({ youtube: v.youtube, titel: v.titel[sprache] })),
      fotos: bilder.fotos.map((f) => ({ alt: f.alt[sprache], bild: f.bild[sprache] })),
      buecher: buecher.filter((b) => b.projekt === p.kennung).map(buchkarte),
    };
  };
  const seiten = grosse.map(projektseite);

  return {
    szene: (kennung: string): Szenenbild => finden(bestand.szenen, kennung),
    gruppen: gruppen.map((g) => gruppe(g.kennung)),
    schaustuecke: seiten.map(schaustueck),
    karten: seiten.map(karte),
    projektseite: (kennung: string): Projektseite | undefined => seiten.find((s) => s.kennung === kennung),
    kleine: kleine.map((p): Kleinkarte => ({ kennung: p.kennung, name: p.name, gruppe: p.gruppe, satz: p.satz[sprache], ziel: p.ziel, icon: iconpfad(p.icon) })),
    buecher: buecher.map(buchkarte),
    /** Alle Bilder der Seite in der Reihenfolge, in der man ihnen begegnet. */
    vorrat: (hochformat: boolean): Vorratsbild[] => [
      ...[...seiten.map((s) => s.szene), ...bestand.szenen.values()].map((s) => vorratsbild(hochformat ? s.hoch : s.motiv, BREITEN.szene)),
      ...seiten.map((s) => vorratsbild(s.foto, BREITEN.kachel)),
      ...buecher.map((b) => vorratsbild(finden(bestand.buecher, b.kennung), BREITEN.buch)),
      ...seiten.flatMap((s) => s.fotos.map((f) => vorratsbild(f.bild, BREITEN.buehne))),
    ],
  };
}

const vorratsbild = (bild: Bild, sizes: string): Vorratsbild => ({ src: groesste(bild).quelle, srcset: srcset(bild), sizes });

// Nur weitergeben, was die Ansicht zeigt: Alles andere stünde sonst ungenutzt in jeder Seite
function karte({ kennung, name, gruppe, satz, seite, ziel, handlung, quelltext, foto }: Projektseite): Projektkarte {
  return { kennung, name, gruppe, satz, seite, ziel, handlung, ...(quelltext ? { quelltext } : {}), foto };
}
const schaustueck = (s: Projektseite): Schaustueck => ({ ...karte(s), szene: s.szene });

function finden<T>(bestand: ReadonlyMap<string, T>, kennung: string): T {
  const da = bestand.get(kennung);
  if (!da) throw new Error(`Kein Bild für ${kennung}`);
  return da;
}
