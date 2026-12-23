import type { Handlung } from "./projekte/modell";
import type { Bereich } from "./sprache/adressen";
import type { Symbolname } from "./symbole";

/** Bereiche in der Reihenfolge ihrer Tasten. */
export const BEREICHE: readonly { readonly bereich: Bereich; readonly symbol: Symbolname }[] = [
  { bereich: "start", symbol: "stern" },
  { bereich: "projekte", symbol: "alle" },
  { bereich: "buecher", symbol: "buch" },
];

/** Symbol der Haupttaste je Handlung. */
export const HANDLUNGSSYMBOL: Readonly<Record<Handlung, Symbolname>> = {
  spielen: "abspielen",
  ansehen: "auge",
  anhoeren: "hoeren",
  ausprobieren: "hand",
  einrichten: "werkzeug",
  installieren: "laden",
};
