import { gemerkt, merken } from "../speicher";
import { sterneZaehlen } from "./zaehlen";

const NAME = "sterne";
/** So lange gilt eine Zählung im Browser. GitHub erlaubt ohne Anmeldung nur 60 Fragen je Stunde und Anschluss. */
const GILT_MS = 60 * 60 * 1000;

function letzte(): { readonly zahl: number; readonly zeit: number } | undefined {
  const [zahl, zeit] = (gemerkt(NAME) ?? "").split("@").map(Number);
  return Number.isInteger(zahl) && Number.isFinite(zeit) ? { zahl: zahl as number, zeit: zeit as number } : undefined;
}

/** Der frischeste Stand: aus dem Browserspeicher, solange er gilt, sonst neu gezählt. Ohne Antwort bleibt es bei der Zahl vom Bau der Seite. */
export async function aktuelleSterne(jetzt = Date.now()): Promise<number | undefined> {
  const alt = letzte();
  if (alt && jetzt - alt.zeit < GILT_MS) return alt.zahl;
  const zahl = await sterneZaehlen(fetch);
  if (zahl !== undefined) merken(NAME, `${zahl}@${jetzt}`);
  return zahl;
}
