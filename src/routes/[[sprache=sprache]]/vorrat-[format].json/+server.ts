import { ANSICHTEN } from "../../../lib/server/ansichten";
import { VORGABE } from "../../../lib/sprache/sprachen";
import type { EntryGenerator, RequestHandler } from "./$types";

/** Liste aller Bilder zum Vorladen, je Sprache und Ausrichtung des Bildschirms. */
export const prerender = true;
export const trailingSlash = "never";

const FORMATE = ["quer", "hoch"];
export const entries: EntryGenerator = () => FORMATE.flatMap((format) => [{ format }, { sprache: "en", format }]);

export const GET: RequestHandler = ({ params }) => Response.json(ANSICHTEN[params.sprache ?? VORGABE].vorrat(params.format === "hoch"));
