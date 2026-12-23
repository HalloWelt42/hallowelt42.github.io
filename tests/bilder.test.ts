import { expect, test } from "vitest";
import { bilderLesen, type Bedarf, type Vorhanden } from "../src/lib/bilder/lesen";
import { srcset } from "../src/lib/bilder/modell";

const summe = (zeichen: string) => zeichen.repeat(64);
const groesse = (datei: string, breite: number) => ({ datei, breite, hoehe: breite / 2, sha256: summe("a") });
const LISTE = {
  projekte: {
    spiel: {
      motiv: [groesse("motiv-480.webp", 480), groesse("motiv-1280.webp", 1280)],
      hoch: [groesse("hoch-360.webp", 360)],
      fotos: [
        { nummer: 1, sprache: "de", groessen: [groesse("foto-1-de.webp", 800)] },
        { nummer: 2, sprache: "de", groessen: [groesse("foto-2-de.webp", 800)] },
        { nummer: 2, sprache: "en", groessen: [groesse("foto-2-en.webp", 800)] },
      ],
    },
  },
  szenen: { horizont: { motiv: [groesse("horizont.webp", 1280)], hoch: [groesse("horizont-hoch.webp", 360)] } },
  buecher: { grundstein: [groesse("grundstein.webp", 240)] },
};
const TEXTE = {
  projekte: { spiel: { mitte: 0.5, fotos: [{ de: "Eins", en: "One" }, { de: "Zwei", en: "Two" }] } },
  szenen: { horizont: { mitte: 0.7 } },
};
const BEDARF: Bedarf = { projekte: ["spiel"], szenen: ["horizont"], buecher: ["grundstein"] };
const NAMEN = ["motiv-480", "motiv-1280", "hoch-360", "foto-1-de", "foto-2-de", "foto-2-en", "horizont", "horizont-hoch", "grundstein"].map((n) => `${n}.webp`);

const dateien = (aendern: (d: Map<string, Vorhanden>) => void = () => {}) => {
  const d = new Map<string, Vorhanden>(NAMEN.map((n) => [n, { adresse: `/fest/${n}`, sha256: summe("a") }]));
  aendern(d);
  return d;
};
const lesen = (d = dateien(), texte: unknown = TEXTE, bedarf = BEDARF) => bilderLesen(LISTE, texte, d, bedarf);

test("jede Größe steht mit Adresse und Breite im srcset", () => {
  const spiel = lesen().projekte.get("spiel");
  expect(spiel && srcset(spiel.motiv)).toBe("/fest/motiv-480.webp 480w, /fest/motiv-1280.webp 1280w");
});

test("ohne englische Aufnahme steht die deutsche da", () => {
  const fotos = lesen().projekte.get("spiel")?.fotos ?? [];
  expect(fotos.map((f) => f.bild.en[0].quelle)).toEqual(["/fest/foto-1-de.webp", "/fest/foto-2-en.webp"]);
});

test("ein nach der Freigabe geändertes Bild bricht den Bau ab", () => {
  const d = dateien((m) => m.set("grundstein.webp", { adresse: "/x", sha256: summe("b") }));
  expect(() => lesen(d)).toThrow("grundstein.webp wurde nach der Freigabe geändert");
});

test("ein Bild ohne Freigabe bricht den Bau ab", () => {
  const d = dateien((m) => m.set("heimlich.png", { adresse: "/x", sha256: summe("a") }));
  expect(() => lesen(d)).toThrow("heimlich.png ist nicht freigegeben");
});

test("fehlende Dateien, Bilder und Beschreibungen werden genannt", () => {
  expect(() => lesen(dateien((m) => m.delete("horizont.webp")))).toThrow("horizont.webp fehlt");
  expect(() => lesen(dateien(), TEXTE, { ...BEDARF, buecher: ["grundstein", "neu"] })).toThrow("buecher/neu hat keine Bilder");
  expect(() => lesen(dateien(), TEXTE, { ...BEDARF, projekte: [] })).toThrow("projekte/spiel kommt auf der Seite nicht vor");
  const ohne = { ...TEXTE, projekte: { spiel: { mitte: 0.5, fotos: [{ de: "Eins", en: "One" }] } } };
  expect(() => lesen(dateien(), ohne)).toThrow("spiel: Fotos und Beschreibungen passen nicht zusammen");
});
