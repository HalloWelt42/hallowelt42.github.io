import { expect, test } from "vitest";
import { bildort } from "../src/lib/effekte/bildort";
import type { Art } from "../src/lib/effekte/modell";
import { EFFEKTE } from "../src/lib/effekte/projekte";
import { deckkraft, Welt } from "../src/lib/effekte/welt";

const TASTE = { x: 100, y: 200, breite: 160, hoehe: 48 };
const art = (mehr: Partial<Art> = {}): Art => ({ form: "punkt", farben: ["#fff"], anzahl: 10, groesse: [4, 8], dauer: [1, 1], ...mehr });
const laufen = (welt: Welt, sekunden: number) => {
  for (let i = 0; i < sekunden * 50; i++) welt.schritt(0.02);
};

test("ein Wurf startet an der Taste, fällt mit der Schwere und ist danach ganz verschwunden", () => {
  const welt = new Welt(100);
  welt.werfen([{ ab: "kante", art: art({ richtung: [-90, -90], tempo: [100, 100], schwere: 400 }) }], TASTE);
  expect(welt.teilchen).toHaveLength(10);
  expect(welt.teilchen.every((t) => t.x >= 100 && t.x <= 260 && t.y === 208)).toBe(true);
  laufen(welt, 0.2);
  expect(welt.teilchen.every((t) => t.y < 208)).toBe(true);
  laufen(welt, 0.6);
  expect(welt.teilchen.every((t) => t.y > 208)).toBe(true);
  laufen(welt, 0.3);
  expect(welt.teilchen).toHaveLength(0);
});

test("ein verzögerter Teil ist erst nach seinem Verzug zu sehen", () => {
  const welt = new Welt(100);
  welt.werfen([{ ab: { x: 0.5, hoch: [40, 40] }, verzug: 0.5, art: art() }], TASTE);
  const [t] = welt.teilchen;
  expect(t && [t.x, t.y, deckkraft(t)]).toEqual([180, 160, 0]);
  laufen(welt, 0.6);
  expect(t && deckkraft(t)).toBeGreaterThan(0.5);
});

test("auch bei vielen Klicks bleibt die Zahl der Teilchen begrenzt", () => {
  const welt = new Welt(50);
  for (let i = 0; i < 20; i++) welt.werfen([{ ab: "umriss", art: art() }], TASTE);
  expect(welt.teilchen).toHaveLength(50);
});

test("ein Strom hält seine Menge und klingt nach dem Loslassen aus", () => {
  const welt = new Welt(100);
  welt.stroemen(art({ dauer: [0.5, 1.5] }), () => [10, 20]);
  laufen(welt, 5);
  expect(welt.teilchen).toHaveLength(10);
  welt.loslassen();
  laufen(welt, 0.7);
  expect(welt.teilchen).toHaveLength(0);
});

const szene = { motiv: [{ quelle: "/q", breite: 1500, hoehe: 1000 }], hoch: [{ quelle: "/h", breite: 500, hoehe: 1000 }], mitte: 0.5 } as const;

test("eine Stelle im Motiv landet dort, wo der Browser sie beim Füllen zeigt", () => {
  // 1500 x 500 füllt das Bild in voller Breite, oben und unten fehlt je ein Viertel
  const quer = bildort(szene, false, { breite: 1500, hoehe: 500 });
  expect([quer(0, 0.25), quer(0.5, 0.5), quer(1, 0.75)]).toEqual([[0, 0], [750, 250], [1500, 500]]);
  // Das Hochformat zeigt das mittlere Drittel des Motivs
  const hoch = bildort(szene, true, { breite: 500, hoehe: 1000 });
  expect(hoch(0.5, 0.5)[0]).toBeCloseTo(250);
  expect(hoch(1 / 3, 0)[0]).toBeCloseTo(0);
  expect(hoch(2 / 3, 1)[0]).toBeCloseTo(500);
});

test("jeder Klickeffekt passt unter die Obergrenze und ist nach höchstens drei Sekunden vorbei", () => {
  for (const [kennung, { wurf }] of Object.entries(EFFEKTE)) {
    const welt = new Welt(260);
    welt.werfen(wurf, TASTE);
    expect(welt.teilchen.length, kennung).toBe(wurf.reduce((n, s) => n + s.art.anzahl, 0));
    laufen(welt, 3);
    expect(welt.teilchen.length, kennung).toBe(0);
  }
});
