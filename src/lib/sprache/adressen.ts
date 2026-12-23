import { istVorsilbe, VORGABE, type Sprache } from "./sprachen";

/** Alle Bereiche der Seite mit ihrem Pfad ohne Sprache. */
const PFADE = { start: "/", projekte: "/projekte/", buecher: "/buecher/" } as const;
export type Bereich = keyof typeof PFADE;

const mitSprache = (sprache: Sprache, pfad: string) => (sprache === VORGABE ? pfad : `/${sprache}${pfad}`);

export const bereichspfad = (sprache: Sprache, bereich: Bereich): string => mitSprache(sprache, PFADE[bereich]);
export const projektpfad = (sprache: Sprache, kennung: string): string => `${bereichspfad(sprache, "projekte")}${kennung}/`;

/** Die Sprache steckt allein in der Adresse: /en/projekte/ ist Englisch, /projekte/ ist Deutsch. */
export function spracheVon(pfad: string): Sprache {
  const erstes = pfad.split("/")[1] ?? "";
  return istVorsilbe(erstes) ? erstes : VORGABE;
}

/** Dieselbe Seite in einer anderen Sprache. */
export function uebersetzt(pfad: string, sprache: Sprache): string {
  const bisher = spracheVon(pfad);
  return mitSprache(sprache, bisher === VORGABE ? pfad : pfad.slice(bisher.length + 1));
}

/** Bereich, dessen Taste leuchtet. Auf der Seite eines Projekts leuchtet keine. */
export function bereichVon(pfad: string): Bereich | undefined {
  const deutsch = uebersetzt(pfad, VORGABE);
  return (Object.keys(PFADE) as Bereich[]).find((b) => PFADE[b] === deutsch);
}
