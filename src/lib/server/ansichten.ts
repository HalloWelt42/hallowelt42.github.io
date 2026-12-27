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

// Ohne die Adresse führten die Tasten ins Leere; sie steht nur in den Geheimnissen des Ablaufs
const ladbar = sammlung.buecher.filter((b) => [b, ...(b.teile ?? [])].some((x) => x.laden)).map((b) => b.kennung);
if (ladbar.length && !import.meta.env.VITE_AUSGABE) throw new Error(`VITE_AUSGABE fehlt, gebraucht für ${ladbar.join(", ")}`);

/** Fertige Ansichten je Sprache, einmal beim Bau gerechnet. */
export const ANSICHTEN = { de: ansichten(sammlung, bilder, "de"), en: ansichten(sammlung, bilder, "en") } as const;
