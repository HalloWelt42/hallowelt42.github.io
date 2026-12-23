import { expect, test } from "vitest";
import { bilderLesen, type Vorhanden } from "../src/lib/bilder/lesen";
import { srcset } from "../src/lib/bilder/modell";

const summe = (zeichen: string) => zeichen.repeat(64);
const groesse = (datei: string, breite: number) => ({ datei, breite, hoehe: breite / 2, sha256: summe("a") });
const LISTE = {
  spiel: {
    motiv: [groesse("spiel/motiv-480.webp", 480), groesse("spiel/motiv-1280.webp", 1280)],
    hoch: [groesse("spiel/hoch-360.webp", 360)],
    fotos: [
      { nummer: 1, sprache: "de", groessen: [groesse("spiel/foto-1-de-800.webp", 800)] },
      { nummer: 2, sprache: "de", groessen: [groesse("spiel/foto-2-de-800.webp", 800)] },
      { nummer: 2, sprache: "en", groessen: [groesse("spiel/foto-2-en-800.webp", 800)] },
    ],
  },
};
const TEXTE = { spiel: { mitte: 0.5, fotos: [{ de: "Eins", en: "One" }, { de: "Zwei", en: "Two" }] } };
const namen = ["motiv-480", "motiv-1280", "hoch-360", "foto-1-de-800", "foto-2-de-800", "foto-2-en-800"].map((n) => `spiel/${n}.webp`);
const dateien = (aendern: (d: Map<string, Vorhanden>) => void = () => {}) => {
  const d = new Map<string, Vorhanden>(namen.map((n) => [n, { adresse: `/fest/${n}`, sha256: summe("a") }]));
  aendern(d);
  return d;
};
const lesen = (d = dateien(), texte: unknown = TEXTE, projekte = ["spiel"]) => bilderLesen(LISTE, texte, d, projekte);

test("jede Größe steht mit Adresse und Breite im srcset", () => {
  const spiel = lesen().get("spiel");
  expect(spiel && srcset(spiel.motiv)).toBe("/fest/spiel/motiv-480.webp 480w, /fest/spiel/motiv-1280.webp 1280w");
});

test("ohne englische Aufnahme steht die deutsche da", () => {
  const fotos = lesen().get("spiel")?.fotos ?? [];
  expect(fotos.map((f) => f.bild.en[0].quelle)).toEqual(["/fest/spiel/foto-1-de-800.webp", "/fest/spiel/foto-2-en-800.webp"]);
});

test("ein nach der Freigabe geändertes Bild bricht den Bau ab", () => {
  const d = dateien((m) => m.set("spiel/hoch-360.webp", { adresse: "/x", sha256: summe("b") }));
  expect(() => lesen(d)).toThrow("spiel/hoch-360.webp wurde nach der Freigabe geändert");
});

test("ein Bild ohne Freigabe bricht den Bau ab", () => {
  const d = dateien((m) => m.set("spiel/heimlich.png", { adresse: "/x", sha256: summe("a") }));
  expect(() => lesen(d)).toThrow("spiel/heimlich.png ist nicht freigegeben");
});

test("fehlende Datei, fehlendes Projekt und fehlende Beschreibung werden genannt", () => {
  expect(() => lesen(dateien((m) => m.delete("spiel/hoch-360.webp")))).toThrow("spiel/hoch-360.webp fehlt");
  expect(() => lesen(dateien(), TEXTE, ["spiel", "neu"])).toThrow("neu hat keine Bilder");
  expect(() => lesen(dateien(), TEXTE, [])).toThrow("spiel ist kein großes Projekt");
  expect(() => lesen(dateien(), { spiel: { mitte: 0.5, fotos: [{ de: "Eins", en: "One" }] } })).toThrow("passen nicht zusammen");
});
