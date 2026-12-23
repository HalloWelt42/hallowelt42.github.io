import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import { error } from "@sveltejs/kit";
import { PROFIL, sammlung } from "../../../lib/server/projekte";
import type { EntryGenerator, RequestHandler } from "./$types";

/** Symbole der kleinen Projekte. Sie liegen nur im Profil-Repo und kommen beim Bau in die Seite. */
export const prerender = true;
export const trailingSlash = "never";

const DATEIEN = new Set(sammlung.kleine.map((p) => p.icon));
const ARTEN: Readonly<Record<string, string>> = { ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" };

export const entries: EntryGenerator = () => [...DATEIEN].map((datei) => ({ datei }));

export const GET: RequestHandler = ({ params: { datei } }) => {
  const art = ARTEN[extname(datei)];
  if (!DATEIEN.has(datei) || !art) error(404);
  return new Response(new Uint8Array(readFileSync(resolve(PROFIL, "icons", datei))), { headers: { "content-type": art } });
};
