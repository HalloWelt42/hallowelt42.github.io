import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import angaben from "../../../bilder/angaben.json";
import freigabe from "../../../bilder/freigabe.json";
import { bilderLesen, type Vorhanden } from "../bilder/lesen";
import { sammlung } from "./projekte";

const ORDNER = "/bilder/";
const adressen = import.meta.glob<string>("/bilder/**/*.{webp,avif,png,jpg,jpeg,svg,gif}", { eager: true, query: "?url", import: "default" });

const dateien = new Map<string, Vorhanden>(
  Object.entries(adressen).map(([pfad, adresse]) => {
    const inhalt = readFileSync(resolve(`.${pfad}`));
    return [pfad.slice(ORDNER.length), { adresse, sha256: createHash("sha256").update(inhalt).digest("hex") }];
  }),
);

/** Bilder je großem Projekt, geprüft gegen die Freigabeliste. */
export const bilder = bilderLesen(freigabe, angaben, dateien, sammlung.grosse.map((p) => p.kennung));
