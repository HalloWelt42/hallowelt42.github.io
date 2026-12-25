import { describe, expect, it } from "vitest";
import { buchdicke, DICKSTES } from "../src/lib/buchdicke";

describe("buchdicke", () => {
  it("wächst mit der Seitenzahl", () => {
    expect(buchdicke(63)).toBeLessThan(buchdicke(703));
    expect(buchdicke(703)).toBeLessThan(buchdicke(1585));
  });
  it("bleibt zwischen 0 und 1", () => {
    expect(buchdicke(0)).toBe(0);
    expect(buchdicke(DICKSTES)).toBe(1);
    expect(buchdicke(5000)).toBe(1);
  });
  it("zeichnet ein Buch ohne Seitenzahl hauchdünn", () => {
    expect(buchdicke(undefined)).toBe(0);
  });
});
