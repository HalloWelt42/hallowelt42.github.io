import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { holen, NichtDa, type Zwischenstand } from "../src/lib/laden/holen";

const BUCH = new Uint8Array(1000).map((_, i) => i % 251);
const SUMME = [...new Uint8Array(await crypto.subtle.digest("SHA-256", BUCH))].map((b) => b.toString(16).padStart(2, "0")).join("");

interface Anfrage { readonly methode: string; readonly koepfe: Record<string, string>; readonly inhalt?: string }
type Antworter = (a: Anfrage, signal: AbortSignal) => Response;
let anfragen: Anfrage[], staende: Zwischenstand[];

/** Liefert ab der verlangten Stelle und verhält sich danach wie angegeben. */
function liefern(bis = 1000, danach: "fertig" | "reisst" | "still" = "fertig", { marke = "a", summe = SUMME } = {}): Antworter {
  return ({ koepfe }, signal) => {
    const gleich = !koepfe["If-Range"] || koepfe["If-Range"] === marke;
    const ab = gleich ? Number(/bytes=(\d+)-/.exec(koepfe["Range"] ?? "")?.[1] ?? 0) : 0;
    const strom = new ReadableStream<Uint8Array>({
      start(s) {
        s.enqueue(BUCH.slice(ab, bis));
        if (danach === "fertig") s.close();
        else signal.addEventListener("abort", () => s.error(signal.reason));
      },
      pull(s) { if (danach === "reisst") s.error(new Error("weg")); },
    });
    return new Response(strom, { status: ab ? 206 : 200, headers: { "Content-Length": String(1000 - ab), ETag: marke, "X-Pruefsumme": summe, "X-Abruf": "f00" } });
  };
}

function netz(...antworten: Antworter[]): void {
  let n = 0;
  vi.stubGlobal("fetch", async (_: string, o: RequestInit) => {
    const a: Anfrage = { methode: o.method ?? "GET", koepfe: { ...(o.headers as Record<string, string>) }, ...(o.body ? { inhalt: o.body as string } : {}) };
    anfragen.push(a);
    if (a.methode === "POST") return new Response(null, { status: 204 });
    return antworten[Math.min(n++, antworten.length - 1)]!(a, o.signal!);
  });
}

async function laden(abbruch = new AbortController()): Promise<Uint8Array> {
  const lauf = holen("https://ausgabe.test/x", (s) => staende.push(s), abbruch.signal);
  lauf.catch(() => undefined);
  let offen = true;
  void lauf.finally(() => (offen = false)).catch(() => undefined);
  while (offen) await vi.advanceTimersByTimeAsync(1000);
  return new Uint8Array(await (await lauf).arrayBuffer());
}

beforeEach(() => { vi.useFakeTimers(); anfragen = []; staende = []; });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test("lädt am Stück und meldet die Ankunft", async () => {
  netz(liefern());
  expect(await laden()).toEqual(BUCH);
  expect(anfragen.map((a) => a.inhalt)).toEqual([undefined, `f00 ${SUMME}`]);
  expect(staende.at(-1)).toEqual({ art: "laedt", da: 1000, ganz: 1000 });
});

test("setzt nach einem Abriss an derselben Stelle fort", async () => {
  netz(liefern(400, "reisst"), liefern());
  expect(await laden()).toEqual(BUCH);
  expect(anfragen[1]!.koepfe).toEqual({ Range: "bytes=400-", "If-Range": "a" });
});

test("eine stille Leitung gilt als Abriss", async () => {
  netz(liefern(400, "still"), liefern());
  expect(await laden()).toEqual(BUCH);
  expect(staende).toContainEqual({ art: "unterbrochen", da: 400, ganz: 1000 });
});

test("wer vorankommt, darf beliebig oft abreißen", async () => {
  netz(...Array.from({ length: 19 }, (_, i) => liefern((i + 1) * 50, "reisst")), liefern());
  expect(await laden()).toEqual(BUCH);
});

test("langsam ist erlaubt: ein Stück alle 20 Sekunden, über fünf Stunden", async () => {
  netz(({}, signal) => {
    let n = 0;
    const strom = new ReadableStream<Uint8Array>({
      async pull(s) {
        await new Promise((w) => setTimeout(w, 20_000));
        if (signal.aborted) return s.error(signal.reason);
        s.enqueue(BUCH.slice(n, ++n));
        if (n === 1000) s.close();
      },
    });
    return new Response(strom, { headers: { "Content-Length": "1000", ETag: "a", "X-Pruefsumme": SUMME, "X-Abruf": "f00" } });
  });
  expect(await laden()).toEqual(BUCH);
  expect(anfragen.filter((a) => a.methode === "GET")).toHaveLength(1);
});

test("eine neue Auflage beginnt von vorn", async () => {
  netz(liefern(400, "reisst"), liefern(1000, "fertig", { marke: "b" }));
  expect(await laden()).toEqual(BUCH);
});

test("wartet auf einen freien Platz", async () => {
  const voll: Antworter = () => new Response(null, { status: 503 });
  netz(voll, voll, liefern());
  expect(await laden()).toEqual(BUCH);
  expect(staende.filter((s) => s.art === "wartet")).toHaveLength(2);
});

test("gibt es die Datei nicht, ist sofort Schluss", async () => {
  netz(() => new Response(null, { status: 404 }));
  await expect(laden()).rejects.toBeInstanceOf(NichtDa);
  expect(anfragen).toHaveLength(1);
});

test("eine beschädigte Datei kommt nicht an und wird nicht gemeldet", async () => {
  netz(liefern(1000, "fertig", { summe: "0" }));
  await expect(laden()).rejects.toThrow("Prüfsumme");
  expect(anfragen).toHaveLength(1);
});

test("ohne Netz gibt der Lader nach einigen Versuchen auf", async () => {
  netz(() => { throw new Error("kein Netz"); });
  await expect(laden()).rejects.toThrow("Keine Verbindung");
});

test("Abbrechen wirkt sofort", async () => {
  const abbruch = new AbortController();
  netz(liefern(400, "still"));
  setTimeout(() => abbruch.abort(), 2500);
  await expect(laden(abbruch)).rejects.toThrow();
  expect(anfragen).toHaveLength(1);
});
