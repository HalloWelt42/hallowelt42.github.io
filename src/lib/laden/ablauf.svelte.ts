import { SvelteMap } from "svelte/reactivity";
import type { Texte } from "../sprache/texte";
import { ausFolge } from "./folge";
import { holen, NichtDa, type Zwischenstand } from "./holen";

/** Alle Downloads der Seite nach ihrer Kennung. Sie laufen weiter, wenn man auf der Seite woanders hingeht. */
type Stand = Zwischenstand | { readonly art: "fertig"; readonly ganz: number; readonly adresse: string } | { readonly art: "nichtDa" } | { readonly art: "fehler" };

/** Steht nicht im Quelltext, der Bau setzt sie ein. */
declare const __FOLGE__: readonly number[];

const staende = new SvelteMap<string, Stand>();
const laufende = new Map<string, AbortController>();

export const stand = (kennung: string): Stand | undefined => staende.get(kennung);
export const laeuft = (s: Stand | undefined): boolean => s?.art === "laedt" || s?.art === "wartet" || s?.art === "unterbrochen";

/** Wie weit der Download ist; nach einem Abriss bleibt der Stand stehen, denn es geht dort weiter. */
export const prozent = (s: Stand | undefined): number => ((s?.art === "laedt" || s?.art === "unterbrochen") && s.ganz ? Math.floor((s.da / s.ganz) * 100) : 0);

/** Startet den Download; läuft er schon, bricht er ab; ist er fertig, sichert er die Datei noch einmal. */
export async function druecken(kennung: string, dateiname: string): Promise<void> {
  const s = staende.get(kennung);
  if (s?.art === "fertig") return sichern(s.adresse, dateiname);
  const alter = laufende.get(kennung);
  if (alter) return alter.abort();

  const abbruch = new AbortController();
  laufende.set(kennung, abbruch);
  if (laufende.size === 1) addEventListener("beforeunload", nachfragen);
  staende.set(kennung, { art: "laedt", da: 0, ganz: 0 });
  try {
    const blob = await holen(ausFolge(__FOLGE__) + kennung, (z) => staende.set(kennung, z), abbruch.signal);
    fertigeVergessen(); // höchstens ein ganzes Buch bleibt im Speicher
    const adresse = URL.createObjectURL(blob);
    staende.set(kennung, { art: "fertig", ganz: blob.size, adresse });
    sichern(adresse, dateiname);
  } catch (fehler) {
    if (abbruch.signal.aborted) staende.delete(kennung);
    else staende.set(kennung, { art: fehler instanceof NichtDa ? "nichtDa" : "fehler" });
  } finally {
    laufende.delete(kennung);
    if (!laufende.size) removeEventListener("beforeunload", nachfragen);
  }
}

/** Was unter dem Titel steht, solange es zu einer dieser Dateien etwas zu sagen gibt. */
export function meldung(kennungen: readonly string[], t: Texte): string | undefined {
  const alle = kennungen.map(stand).filter((s) => s !== undefined);
  const s = alle.find(laeuft) ?? alle.at(-1);
  switch (s?.art) {
    case "laedt": return s.ganz ? t.geladenVon(mb(s.da, t), mb(s.ganz, t)) : t.beginnt;
    case "wartet": return t.wartet;
    case "unterbrochen": return t.unterbrochen;
    case "fertig": return t.fertig(mb(s.ganz, t));
    case "nichtDa": return t.nichtDa;
    case "fehler": return t.ladefehler;
    default: return undefined;
  }
}

function mb(bytes: number, t: Texte): string {
  const wert = bytes / 1e6, stellen = wert < 10 ? 2 : 1;
  return wert.toLocaleString(t.gebiet, { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

function fertigeVergessen(): void {
  for (const [kennung, s] of staende) {
    if (s.art !== "fertig") continue;
    URL.revokeObjectURL(s.adresse);
    staende.delete(kennung);
  }
}

function sichern(adresse: string, dateiname: string): void {
  const verweis = document.createElement("a");
  verweis.href = adresse;
  verweis.download = dateiname;
  verweis.click();
}

const nachfragen = (ereignis: BeforeUnloadEvent): void => ereignis.preventDefault();
