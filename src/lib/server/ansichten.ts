import { ansichten } from "../ansichten";
import { bilder } from "./bilder";
import { sammlung } from "./projekte";

/** Fertige Ansichten je Sprache, einmal beim Bau gerechnet. */
export const ANSICHTEN = { de: ansichten(sammlung, bilder, "de"), en: ansichten(sammlung, bilder, "en") } as const;
