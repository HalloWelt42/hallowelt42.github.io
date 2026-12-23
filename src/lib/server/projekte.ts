import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { sammlungLesen } from "../projekte/lesen";

/** Ordner des Profil-Repos mit projekte.toml und icons/; auf dem Mac liegt es daneben, im Ablauf setzt PROFIL den Ort. */
export const PROFIL = resolve(process.env.PROFIL ?? "../HalloWelt42");

export const sammlung = sammlungLesen(readFileSync(resolve(PROFIL, "projekte.toml"), "utf8"));
