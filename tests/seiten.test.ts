import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ansichten } from "../src/lib/ansichten";
import type { Bild, Bildbestand, Projektbilder } from "../src/lib/bilder/modell";
import { sammlungLesen } from "../src/lib/projekte/lesen";
import { bereichspfad, bereichVon, projektpfad, spracheVon, uebersetzt } from "../src/lib/sprache/adressen";

test("die Sprache steht in der Adresse, Deutsch ohne Vorsilbe", () => {
  expect([bereichspfad("de", "start"), bereichspfad("en", "start"), projektpfad("en", "puzzta")]).toEqual(["/", "/en/", "/en/projekte/puzzta/"]);
  expect(["/", "/projekte/", "/en/", "/en/buecher/", "/entwurf/"].map(spracheVon)).toEqual(["de", "de", "en", "en", "de"]);
});

test("Umschalten bleibt auf derselben Seite, hin und zurück", () => {
  for (const pfad of ["/", "/projekte/", "/projekte/puzzta/", "/buecher/"]) {
    const englisch = uebersetzt(pfad, "en");
    expect(englisch).toBe(`/en${pfad}`);
    expect(uebersetzt(englisch, "de")).toBe(pfad);
    expect(uebersetzt(englisch, "en")).toBe(englisch);
  }
});

test("in jeder Sprache leuchtet die Taste des Bereichs, auf einer Projektseite keine", () => {
  expect(["/", "/en/", "/en/projekte/", "/buecher/", "/projekte/puzzta/"].map(bereichVon)).toEqual(["start", "start", "projekte", "buecher", undefined]);
});

const sammlung = sammlungLesen(readFileSync(new URL("./daten/projekte.toml", import.meta.url), "utf8"));
const bild = (name: string): Bild => [{ quelle: `/${name}.webp`, breite: 800, hoehe: 500 }];
const bilder = (kennung: string): Projektbilder => ({
  motiv: bild(`${kennung}-quer`),
  hoch: bild(`${kennung}-hoch`),
  mitte: 0.5,
  fotos: [{ alt: { de: "Ansicht", en: "View" }, bild: { de: bild(`${kennung}-de`), en: bild(`${kennung}-en`) } }],
});
const bestand: Bildbestand = {
  projekte: new Map(sammlung.grosse.map((p) => [p.kennung, bilder(p.kennung)])),
  szenen: new Map([["horizont", { motiv: bild("horizont-quer"), hoch: bild("horizont-hoch"), mitte: 0.5 }]]),
  buecher: new Map(sammlung.buecher.map((b) => [b.kennung, bild(b.kennung)])),
};

test("führt die Haupttaste schon zum Repo, gibt es keine zweite Taste zum Quelltext", () => {
  const seiten = ansichten(sammlung, bestand, "de").karten;
  expect(seiten.map((s) => s.quelltext !== undefined)).toEqual([true, false]);
  for (const s of seiten) expect(s.quelltext).not.toBe(s.ziel);
});

test("Texte, Fotos und Adressen kommen in der verlangten Sprache", () => {
  const [erstes] = sammlung.grosse;
  const seite = ansichten(sammlung, bestand, "en").projektseite(erstes?.kennung ?? "");
  expect(seite?.satz).toBe(erstes?.satz.en);
  expect(seite?.fotos[0]?.alt).toBe("View");
  expect(seite?.foto[0].quelle).toMatch(/-en\.webp$/);
  expect(seite?.seite).toMatch(/^\/en\/projekte\//);
});

test("der Klappentext kommt in Absätzen", () => {
  expect(ansichten(sammlung, bestand, "en").buecher[0]?.klappentext).toEqual(["First paragraph", "Second paragraph"]);
});

test("der Vorrat enthält jedes Bild im richtigen Format, das Motiv des ersten Projekts zuerst", () => {
  const { vorrat } = ansichten(sammlung, bestand, "de");
  const hoch = vorrat(true).map((b) => b.src);
  expect(hoch[0]).toBe(`/${sammlung.grosse[0]?.kennung}-hoch.webp`);
  expect(hoch).toContain("/horizont-hoch.webp");
  expect(hoch.some((s) => s.includes("-quer"))).toBe(false);
  for (const b of sammlung.buecher) expect(hoch).toContain(`/${b.kennung}.webp`);
});
