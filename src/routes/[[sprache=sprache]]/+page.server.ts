import { ANSICHTEN } from "../../lib/server/ansichten";
import { VORGABE } from "../../lib/sprache/sprachen";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ params }) => {
  const sprache = params.sprache ?? VORGABE;
  return { sprache, projekte: ANSICHTEN[sprache].schaustuecke };
};
