import { defineParams } from "@sveltejs/kit/params";
import { istVorsilbe } from "./lib/sprache/sprachen";

export const params = defineParams({
  sprache: (wort) => (istVorsilbe(wort) ? wort : undefined),
});
