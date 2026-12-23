import { ANSICHTEN } from "../../../lib/server/ansichten";
import { VORGABE } from "../../../lib/sprache/sprachen";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ params }) => {
  const sprache = params.sprache ?? VORGABE;
  const { szene, buecher } = ANSICHTEN[sprache];
  return { sprache, szene: szene("horizont"), buecher };
};
