import { describe, expect, it } from "vitest";
import { alsFolge, ausFolge } from "../src/lib/laden/folge";

describe("Zahlenfolge", () => {
  it("kommt unverändert zurück und sieht bei jedem Startwert anders aus", () => {
    const text = "https://beispiel.test/pfad/";
    for (const start of [1, 77, 4_294_967_295]) expect(ausFolge(alsFolge(text, start))).toBe(text);
    expect(alsFolge(text, 5).slice(1)).not.toEqual(alsFolge(text, 6).slice(1));
    expect(ausFolge([])).toBe("");
  });
});
