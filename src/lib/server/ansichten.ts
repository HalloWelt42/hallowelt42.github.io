import { ansichten } from "../ansichten";
import { EFFEKTE } from "../effekte/projekte";
import { DatenFehler } from "../projekte/lesen";
import { bilder } from "./bilder";
import { sammlung } from "./projekte";

// Jedes große Projekt braucht seine Bewegung, und keine beschreibt ein Projekt, das es nicht gibt
const kennungen = sammlung.grosse.map((p) => p.kennung);
const befunde = [
  ...kennungen.filter((k) => !EFFEKTE[k]).map((k) => `${k} hat keinen Effekt`),
  ...Object.keys(EFFEKTE).filter((k) => !kennungen.includes(k)).map((k) => `${k} kommt auf der Seite nicht vor`),
];
if (befunde.length) throw new DatenFehler(befunde, "src/lib/effekte/projekte.ts");

/** Fertige Ansichten je Sprache, einmal beim Bau gerechnet. */
export const ANSICHTEN = { de: ansichten(sammlung, bilder, "de"), en: ansichten(sammlung, bilder, "en") } as const;
