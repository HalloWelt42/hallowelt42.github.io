/** Lädt eine Datei Stück für Stück, setzt nach einem Abriss an derselben Stelle fort und prüft am Ende die Prüfsumme. */

export type Zwischenstand =
  | { readonly art: "laedt"; readonly da: number; readonly ganz: number }
  /** Gerade sind alle Plätze belegt */
  | { readonly art: "wartet" }
  | { readonly art: "unterbrochen"; readonly da: number; readonly ganz: number };

/** Die Datei gibt es unter dieser Kennung gerade nicht. */
export class NichtDa extends Error {}

const VERSUCHE = 6; // hintereinander ohne ein einziges neues Byte
const STILLE_MS = 30_000; // so lange darf nichts ankommen, dann gilt die Verbindung als abgerissen
const HOECHSTENS_WARTEN_MS = 10 * 60_000;
const PAUSE_MS = 1000, LAENGSTE_PAUSE_MS = 15_000, PLATZ_FREI_S = 10;

export async function holen(adresse: string, melden: (stand: Zwischenstand) => void, abbruch: AbortSignal): Promise<Blob> {
  let teile: Uint8Array<ArrayBuffer>[] = [];
  let da = 0, ganz = 0, marke = "", fehlversuche = 0, gewartet = 0;
  for (;;) {
    abbruch.throwIfAborted();
    const waechter = new Waechter(abbruch);
    let pause: number;
    const vorher = da;
    try {
      const antwort = await fetch(adresse, {
        headers: da ? { Range: `bytes=${da}-`, ...(marke ? { "If-Range": marke } : {}) } : {},
        credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", signal: waechter.signal,
      });
      if (antwort.status === 404) throw new NichtDa();
      if (antwort.status === 503) {
        pause = (Number(antwort.headers.get("Retry-After")) || PLATZ_FREI_S) * 1000 + Math.random() * 3000; // versetzt, damit nicht alle zugleich kommen
        gewartet += pause;
        if (gewartet > HOECHSTENS_WARTEN_MS) throw new NichtDa();
        melden({ art: "wartet" });
        await warten(pause, abbruch);
        continue;
      }
      if (!antwort.ok || !antwort.body) throw new Error(`Antwort ${antwort.status}`);
      if (antwort.status === 200) { teile = []; da = 0; }
      marke = antwort.headers.get("ETag") ?? "";
      ganz = da + Number(antwort.headers.get("Content-Length"));
      const leser = antwort.body.getReader();
      melden({ art: "laedt", da, ganz });
      for (;;) {
        waechter.neu();
        const { done, value } = await leser.read();
        if (done) break;
        teile.push(value);
        da += value.length;
        melden({ art: "laedt", da, ganz });
      }
      if (da === ganz) return await fertig(adresse, antwort, teile);
    } catch (fehler) {
      abbruch.throwIfAborted();
      if (fehler instanceof NichtDa || fehler instanceof Beschaedigt) throw fehler;
    } finally {
      waechter.ende();
    }
    fehlversuche = da > vorher ? 1 : fehlversuche + 1;
    if (fehlversuche >= VERSUCHE) throw new Error("Keine Verbindung");
    melden({ art: "unterbrochen", da, ganz });
    await warten(Math.min(LAENGSTE_PAUSE_MS, PAUSE_MS * 2 ** (fehlversuche - 1)), abbruch);
  }
}

class Beschaedigt extends Error {}

async function fertig(adresse: string, antwort: Response, teile: Uint8Array<ArrayBuffer>[]): Promise<Blob> {
  const blob = new Blob(teile, { type: antwort.headers.get("Content-Type") ?? "application/octet-stream" });
  const roh = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  const summe = [...new Uint8Array(roh)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (summe !== antwort.headers.get("X-Pruefsumme")) throw new Beschaedigt("Prüfsumme stimmt nicht");
  // Nur für die Zählung: Geht die Meldung verloren, hat der Leser sein Buch trotzdem
  void fetch(adresse, { method: "POST", body: `${antwort.headers.get("X-Abruf")} ${summe}`, credentials: "omit", referrerPolicy: "no-referrer", keepalive: true }).catch(() => undefined);
  return blob;
}

/** Bricht einen Abruf ab, bei dem nichts mehr ankommt. Mobilfunk meldet solche Abrisse oft minutenlang nicht. */
class Waechter {
  readonly #still = new AbortController();
  readonly signal: AbortSignal;
  #uhr: ReturnType<typeof setTimeout> | undefined;
  constructor(abbruch: AbortSignal) {
    this.signal = AbortSignal.any([abbruch, this.#still.signal]);
    this.neu();
  }
  neu(): void {
    clearTimeout(this.#uhr);
    this.#uhr = setTimeout(() => this.#still.abort(), STILLE_MS);
  }
  ende(): void {
    clearTimeout(this.#uhr);
  }
}

const warten = (ms: number, abbruch: AbortSignal): Promise<void> =>
  new Promise((weiter, ab) => {
    const uhr = setTimeout(() => { abbruch.removeEventListener("abort", stopp); weiter(); }, ms);
    const stopp = () => { clearTimeout(uhr); ab(abbruch.reason as Error); };
    abbruch.addEventListener("abort", stopp, { once: true });
  });
