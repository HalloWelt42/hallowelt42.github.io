import { error } from "@sveltejs/kit";
import { ANSICHTEN } from "../../../../lib/server/ansichten";
import { sammlung } from "../../../../lib/server/projekte";
import { VORGABE } from "../../../../lib/sprache/sprachen";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const entries: EntryGenerator = () => sammlung.grosse.flatMap(({ kennung }) => [{ kennung }, { sprache: "en", kennung }]);

export const load: PageServerLoad = ({ params }) => {
  const sprache = params.sprache ?? VORGABE;
  const projekt = ANSICHTEN[sprache].projektseite(params.kennung) ?? error(404);
  return { sprache, projekt };
};
