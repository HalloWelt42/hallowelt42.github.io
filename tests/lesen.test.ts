import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { KONTO } from "../src/lib/konto";
import { DatenFehler, sammlungLesen } from "../src/lib/projekte/lesen";

const DATEN = readFileSync(new URL("./daten/projekte.toml", import.meta.url), "utf8");

function befunde(alt: string | RegExp, neu: string): readonly string[] {
  const geaendert = DATEN.replace(alt, neu);
  expect(geaendert).not.toBe(DATEN);
  try {
    sammlungLesen(geaendert);
  } catch (fehler) {
    if (fehler instanceof DatenFehler) return fehler.befunde;
    throw fehler;
  }
  return [];
}

test("große Projekte stehen nach Platz, nicht nach ihrer Stelle in der Datei", () => {
  expect(sammlungLesen(DATEN).grosse.map((p) => p.name)).toEqual(["Erstes Beispiel", "Zweites Beispiel"]);
});

test("ohne Abschnitt für die Seite bleibt ein Projekt unsichtbar", () => {
  const { grosse, kleine } = sammlungLesen(DATEN);
  expect([...grosse, ...kleine].map((p) => p.name)).not.toContain("Nur im Profil");
  expect(kleine.map((p) => p.name)).toEqual(["Kleines Beispiel"]);
});

test("die Haupttaste führt zum Link und ohne Link zum Repo", () => {
  expect(sammlungLesen(DATEN).grosse.map((p) => p.ziel)).toEqual(["https://example.org/spiel/", `${KONTO}/zweites-beispiel`]);
});

test("eine fehlende Übersetzung nennt Projekt und Feld", () => {
  const [befund, ...weitere] = befunde('satz = { de = "Ein großes Projekt", en = "A big project" }', 'satz = { de = "Ein großes Projekt" }');
  expect(befund).toContain("Erstes Beispiel, seite.satz.en");
  expect(weitere).toEqual([]);
});

test("unbekannte Felder im Abschnitt der Seite fallen auf", () => {
  expect(befunde("platz = 1\n", "platz = 1\nplatzt = 3\n").join()).toContain("platzt");
});

test.each([
  ["platz = 2", "platz = 1", "Platz 1 ist mehrfach vergeben"],
  ['kennung = "kleines-beispiel"', 'kennung = "erstes-beispiel"', 'Kennung "erstes-beispiel" ist mehrfach vergeben'],
  ['gruppe = "spiele"', 'gruppe = "sport"', 'Erstes Beispiel: Gruppe "sport" gibt es nicht'],
])("Widerspruch zwischen Einträgen: %s wird %s", (alt, neu, erwartet) => {
  expect(befunde(alt, neu)).toEqual([erwartet]);
});

test("Videos sind freiwillig, eine Adresse statt der Kennung fällt auf", () => {
  expect(sammlungLesen(DATEN).grosse.map((p) => p.videos.length)).toEqual([1, 0]);
  expect(befunde('"abcdefghijk"', '"https://youtu.be/abcdefghijk"').join()).toContain("keine Videokennung");
});

test("die Datei des Profils ohne Angaben für die Seite ergibt eine leere Sammlung", () => {
  const profil = '[[gruppe]]\n[[gruppe.projekt]]\nname = "A"\nicon = "a.svg"\nrepo = "a"\n';
  expect(sammlungLesen(profil)).toEqual({ gruppen: [], grosse: [], kleine: [], buecher: [] });
});

test("Bücher bringen Seiten und den Link zum Begleitmaterial mit", () => {
  expect(sammlungLesen(DATEN).buecher).toEqual([
    {
      kennung: "erstes-buch",
      titel: "Erstes Buch",
      untertitel: "Mit Quelltexten",
      seiten: 120,
      satz: { de: "Ein Satz zum Buch", en: "One sentence about the book" },
      klappentext: { de: "Erster Absatz\n\nZweiter Absatz", en: "First paragraph\n\nSecond paragraph" },
      begleitmaterial: `${KONTO}/erstes-buch-material`,
    },
  ]);
});

test("ein Buch gehört zu einem Projekt mit eigener Seite", () => {
  const { grosse } = sammlungLesen(DATEN);
  const mit = (projekt: string) => `seiten = 120\nprojekt = "${projekt}"`;
  expect(sammlungLesen(DATEN.replace("seiten = 120", mit(grosse[0]?.kennung ?? ""))).buecher[0]?.projekt).toBe(grosse[0]?.kennung);
  expect(befunde("seiten = 120", mit("gibt-es-nicht")).join()).toContain("hat keine eigene Seite");
});

test("ein Buch in Arbeit hat keine Seitenzahl", () => {
  const [buch] = sammlungLesen(DATEN.replace("seiten = 120", "in_arbeit = true")).buecher;
  expect(buch).not.toHaveProperty("seiten");
});

test("ein Buch braucht entweder seiten oder in_arbeit", () => {
  expect(befunde("seiten = 120", "").join()).toContain("entweder seiten oder in_arbeit");
  expect(befunde("seiten = 120", "seiten = 120\nin_arbeit = true").join()).toContain("entweder seiten oder in_arbeit");
});

test("ein Buch nennt Auflage und EPUB", () => {
  const [buch] = sammlungLesen(DATEN.replace("seiten = 120", "seiten = 120\nauflage = 2\nepub = true")).buecher;
  expect(buch).toMatchObject({ seiten: 120, auflage: 2, epub: true });
  expect(befunde("seiten = 120", "in_arbeit = true\nepub = true").join()).toContain("noch kein EPUB");
});

test("ein Buch bringt seine einzelnen Teile mit, jede Kennung nur einmal", () => {
  const teil = (kennung: string) => `seiten = 120\nteile = [{ kennung = "${kennung}", titel = { de = "Band 1", en = "Volume 1" }, seiten = 40 }]`;
  const [buch] = sammlungLesen(DATEN.replace("seiten = 120", teil("erstes-buch-1"))).buecher;
  expect(buch?.teile).toEqual([{ kennung: "erstes-buch-1", titel: { de: "Band 1", en: "Volume 1" }, seiten: 40 }]);
  expect(befunde("seiten = 120", teil("erstes-buch")).join()).toContain('Buch "erstes-buch" steht mehrfach da');
  expect(befunde("seiten = 120", teil("erstes-buch-1").replace("seiten = 120", "in_arbeit = true")).join()).toContain("noch keine Teile");
});

test("ein unbekanntes Symbol fällt auf", () => {
  expect(befunde('symbol = "bilder"', 'symbol = "einhorn"').join()).toContain('Symbol "einhorn" gibt es nicht');
});

test("Ladekennungen gehören zu vorhandenen Formaten und haben 22 Zeichen", () => {
  const kennung = "A".repeat(22);
  const mit = (laden: string, rest = "") => `seiten = 120\nladen = { ${laden} }${rest}`;
  const [buch] = sammlungLesen(DATEN.replace("seiten = 120", mit(`pdf = "${kennung}", probe = "${kennung}"`))).buecher;
  expect(buch?.laden).toEqual({ pdf: kennung, probe: kennung });
  expect(befunde("seiten = 120", mit('pdf = "kurz"')).join()).toContain("keine Ladekennung");
  expect(befunde("seiten = 120", mit(`epub = "${kennung}"`)).join()).toContain("kein epub = true");
});
