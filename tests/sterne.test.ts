import { expect, test } from "vitest";
import { sterneZaehlen } from "../src/lib/sterne/zaehlen";

const repo = (stargazers_count: number, fork = false) => ({ fork, stargazers_count, name: "x" });
/** Antwortet je Seite mit einer Liste und merkt sich die Fragen */
function github(...seiten: unknown[]) {
  const fragen: string[] = [];
  const holen: typeof fetch = async (adresse) => {
    fragen.push(String(adresse));
    const inhalt = seiten[fragen.length - 1];
    return new Response(JSON.stringify(inhalt ?? {}), { status: inhalt ? 200 : 403 });
  };
  return { holen, fragen };
}

test("zählt über alle Seiten der Liste, ohne Kopien fremder Projekte", async () => {
  const { holen, fragen } = github(Array.from({ length: 100 }, () => repo(1)), [repo(5), repo(40, true), repo(0)]);
  expect(await sterneZaehlen(holen)).toBe(105);
  expect(fragen.map((f) => new URL(f).searchParams.get("page"))).toEqual(["1", "2"]);
});

test("nennt lieber keine Zahl als eine halbe", async () => {
  expect(await sterneZaehlen(github(Array.from({ length: 100 }, () => repo(1))).holen)).toBeUndefined();
  expect(await sterneZaehlen(github({ message: "rate limit" }).holen)).toBeUndefined();
  expect(await sterneZaehlen(github([{ name: "ohne Zahl" }]).holen)).toBeUndefined();
  expect(await sterneZaehlen(() => Promise.reject(new Error("kein Netz")))).toBeUndefined();
});
