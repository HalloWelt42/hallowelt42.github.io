import type { Vorratsbild } from "../ansichten";
import { bereichspfad } from "../sprache/adressen";
import type { Sprache } from "../sprache/sprachen";
import { BREITEN, groesste, srcset, type Szenenbild } from "./modell";

const GLEICHZEITIG = 3;
export const HOCHFORMAT = "(orientation: portrait)";

/** Lädt ein Bild und rechnet es fertig. Danach erscheint es ohne Warten; schlägt es fehl, versucht es die Seite selbst. */
async function bildLaden({ src, srcset: groessen, sizes }: Vorratsbild): Promise<void> {
  const bild = new Image();
  bild.sizes = sizes;
  bild.srcset = groessen;
  bild.src = src;
  await bild.decode().catch(() => undefined);
}

/** Wartet, bis der Hintergrund bereitliegt, damit das Überblenden nicht auf ein halbes Bild trifft. */
export function szeneLaden(szene: Szenenbild): Promise<void> {
  const bild = matchMedia(HOCHFORMAT).matches ? szene.hoch : szene.motiv;
  return bildLaden({ src: groesste(bild).quelle, srcset: srcset(bild), sizes: BREITEN.szene });
}

export const vorratsdatei = (sprache: Sprache, hochformat: boolean): string =>
  `${bereichspfad(sprache, "start")}vorrat-${hochformat ? "hoch" : "quer"}.json`;

/** Holt nach dem Start alle Bilder der Seite im Hintergrund, passend zum Bildschirm. Wer Daten spart, lädt nur, was er ansieht. */
export async function vorratLaden(sprache: Sprache): Promise<void> {
  const netz = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (netz?.saveData) return;
  try {
    const antwort = await fetch(vorratsdatei(sprache, matchMedia(HOCHFORMAT).matches));
    if (!antwort.ok) return;
    const offen = ((await antwort.json()) as Vorratsbild[]).values();
    const holen = async () => {
      for (const bild of offen) await bildLaden(bild);
    };
    await Promise.all(Array.from({ length: GLEICHZEITIG }, holen));
  } catch {
    // ohne Vorrat lädt jede Seite ihre Bilder beim Öffnen
  }
}
