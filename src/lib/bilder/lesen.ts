import { z } from "zod";
import { DatenFehler } from "../projekte/lesen";
import { SPRACHEN, type Sprache } from "../sprache/sprachen";
import type { Bild, Foto, Projektbilder } from "./modell";

/** Eine Bilddatei, wie sie wirklich im Ordner liegt. */
export interface Vorhanden {
  readonly adresse: string;
  readonly sha256: string;
}

const groesse = z.strictObject({ datei: z.string(), breite: z.int().positive(), hoehe: z.int().positive(), sha256: z.string().length(64) });
const groessen = z.tuple([groesse], groesse);
const freigabe = z.record(
  z.string(),
  z.strictObject({
    motiv: groessen,
    hoch: groessen,
    fotos: z.array(z.strictObject({ nummer: z.int().positive(), sprache: z.enum(SPRACHEN), groessen })),
  }),
);
const wort = z.string().trim().min(1);
const angaben = z.record(z.string(), z.strictObject({ mitte: z.number().min(0).max(1), fotos: z.array(z.strictObject({ de: wort, en: wort })).min(1) }));

type Groessen = z.infer<typeof groessen>;
type Eintrag = z.infer<typeof freigabe>[string];

/**
 * Verbindet Freigabeliste, Beschreibungen und Dateien. Auf die Seite kommt nur, was freigegeben ist:
 * eine geänderte, fehlende oder fremde Datei bricht den Bau ab, ebenso ein Projekt ohne Bilder.
 */
export function bilderLesen(
  liste: unknown,
  beschreibungen: unknown,
  dateien: ReadonlyMap<string, Vorhanden>,
  projekte: readonly string[],
): ReadonlyMap<string, Projektbilder> {
  const freigegeben = freigabe.parse(liste);
  const texte = angaben.parse(beschreibungen);
  const befunde = [...dateiBefunde(freigegeben, dateien), ...projektBefunde(freigegeben, texte, projekte)];
  if (befunde.length) throw new DatenFehler(befunde, "bilder/freigabe.json");

  const alsBild = ([erste, ...rest]: Groessen): Bild => {
    const mitAdresse = ({ datei, breite, hoehe }: Groessen[0]) => ({ quelle: dateien.get(datei)?.adresse ?? "", breite, hoehe });
    return [mitAdresse(erste), ...rest.map(mitAdresse)];
  };
  const alsFotos = (kennung: string, eintrag: Eintrag): Foto[] =>
    (texte[kennung]?.fotos ?? []).flatMap((alt, i) => {
      const de = aufnahme(eintrag, i + 1, "de");
      const en = aufnahme(eintrag, i + 1, "en") ?? de;
      return de && en ? [{ alt, bild: { de: alsBild(de), en: alsBild(en) } }] : [];
    });

  return new Map(
    Object.entries(freigegeben).map(([k, e]) => [k, { motiv: alsBild(e.motiv), hoch: alsBild(e.hoch), fotos: alsFotos(k, e) }]),
  );
}

const aufnahme = (e: Eintrag, nummer: number, sprache: Sprache): Groessen | undefined =>
  e.fotos.find((f) => f.nummer === nummer && f.sprache === sprache)?.groessen;

function dateiBefunde(freigegeben: Record<string, Eintrag>, dateien: ReadonlyMap<string, Vorhanden>): string[] {
  const alle = Object.values(freigegeben).flatMap((e) => [...e.motiv, ...e.hoch, ...e.fotos.flatMap((f) => f.groessen)]);
  const erlaubt = new Set(alle.map((g) => g.datei));
  return [
    ...alle.flatMap((g) => {
      const da = dateien.get(g.datei);
      if (!da) return [`${g.datei} fehlt`];
      return da.sha256 === g.sha256 ? [] : [`${g.datei} wurde nach der Freigabe geändert`];
    }),
    ...[...dateien.keys()].filter((d) => !erlaubt.has(d)).map((d) => `${d} ist nicht freigegeben`),
  ];
}

function projektBefunde(freigegeben: Record<string, Eintrag>, texte: z.infer<typeof angaben>, projekte: readonly string[]): string[] {
  return [
    ...projekte.filter((p) => !freigegeben[p]).map((p) => `${p} hat keine Bilder`),
    ...Object.entries(freigegeben).flatMap(([kennung, e]) => {
      if (!projekte.includes(kennung)) return [`${kennung} ist kein großes Projekt`];
      const deutsch = e.fotos.filter((f) => f.sprache === "de").map((f) => f.nummer).sort((a, b) => a - b);
      const beschrieben = (texte[kennung]?.fotos ?? []).map((_, i) => i + 1);
      return deutsch.join() === beschrieben.join() ? [] : [`${kennung}: Fotos und Beschreibungen passen nicht zusammen`];
    }),
  ];
}
