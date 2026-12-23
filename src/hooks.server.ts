import type { Handle } from "@sveltejs/kit/hooks";
import { spracheVon } from "./lib/sprache/adressen";

/** Setzt die Sprache der Seite in <html lang="...">. */
export const handle: Handle = ({ event, resolve }) =>
  resolve(event, { transformPageChunk: ({ html }) => html.replace("%sprache%", spracheVon(event.url.pathname)) });
