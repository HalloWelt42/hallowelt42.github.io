import { expect, test } from "vitest";
import { entsaettigen, weichzeichnen } from "../src/lib/bilder/unschaerfe";

const flaeche = (breite: number, hoehe: number, farbe: (x: number, y: number) => readonly [number, number, number]) =>
  Uint8ClampedArray.from({ length: breite * hoehe * 4 }, (_, i) => [...farbe((i >> 2) % breite, Math.floor((i >> 2) / breite)), 255][i % 4] ?? 0);

test("eine einfarbige Fläche bleibt bis an den Rand, wie sie ist", () => {
  const punkte = flaeche(20, 12, () => [40, 90, 200]);
  weichzeichnen(punkte, 20, 12, 2.25);
  expect(punkte).toEqual(flaeche(20, 12, () => [40, 90, 200]));
});

test("eine harte Kante wird zum Verlauf mit der gewünschten Streuung", () => {
  const punkte = flaeche(60, 6, (x) => (x < 30 ? [0, 0, 0] : [200, 200, 200]));
  weichzeichnen(punkte, 60, 6, 2.25);
  const zeile = Array.from({ length: 60 }, (_, x) => punkte[x * 4] ?? 0);
  expect(zeile).toEqual(zeile.toSorted((a, b) => a - b));
  // Eine Streuung neben der Kante sind bei Gauß 16 Prozent der Höhe erreicht
  expect(Math.abs((zeile[27] ?? 0) / 200 - 0.13)).toBeLessThan(0.06);
  expect([zeile[15], zeile[45]]).toEqual([0, 200]);
});

test("Entsättigen lässt Grau stehen und rückt Farben zusammen", () => {
  const punkte = Uint8ClampedArray.from([120, 120, 120, 255, 200, 40, 40, 255]);
  entsaettigen(punkte, 0.85);
  expect([...punkte.subarray(0, 4)]).toEqual([120, 120, 120, 255]);
  expect(punkte[4]).toBeLessThan(200);
  expect(punkte[5]).toBeGreaterThan(40);
});
