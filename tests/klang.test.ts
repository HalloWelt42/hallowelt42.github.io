import { expect, test } from "vitest";
import { angleichen } from "../src/lib/klang/erzeugen";

test("angleichen bringt den höchsten Ausschlag auf den Pegel, auch wenn er negativ ist", () => {
  const werte = new Float32Array([0.1, -0.2, 0.05]);
  angleichen(werte, 0.5);
  expect([...werte].map((w) => Number(w.toFixed(3)))).toEqual([0.25, -0.5, 0.125]);
});

test("Stille bleibt Stille", () => {
  const werte = new Float32Array(3);
  angleichen(werte, 0.5);
  expect([...werte]).toEqual([0, 0, 0]);
});
