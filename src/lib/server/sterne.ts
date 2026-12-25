import { sterneZaehlen } from "../sterne/zaehlen";

/** Stand beim Bau der Seite, einmal für alle Sprachen gezählt. Der Ablauf baut sie täglich. */
export const STERNE = sterneZaehlen(fetch, process.env.GH_TOKEN);
