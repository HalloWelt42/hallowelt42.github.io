import { ANSICHTEN } from "../../lib/server/ansichten";
import { STERNE } from "../../lib/server/sterne";
import { VORGABE } from "../../lib/sprache/sprachen";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const sprache = params.sprache ?? VORGABE;
  return { sprache, projekte: ANSICHTEN[sprache].schaustuecke, sterne: await STERNE };
};
