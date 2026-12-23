import { z } from "zod";
import { DatenFehler } from "../projekte/lesen";
import { SPRACHEN, type Sprache } from "../sprache/sprachen";
import type { Bild, Bildbestand, Foto, Projektbilder, Szenenbild } from "./modell";

/** Eine Bilddatei, wie sie wirklich im Ordner liegt. */
export interface Vorhanden {
  readonly adresse: string;
  readonly sha256: string;
}

/** Kennungen, für die es Bilder geben muss. */
export interface Bedarf {
  readonly projekte: readonly string[];
  readonly szenen: readonly string[];
  readonly buecher: readonly string[];
}

const groesse = z.strictObject({ datei: z.string(), breite: z.int().positive(), hoehe: z.int().positive(), sha256: z.string().length(64) });
const groessen = z.tuple([groesse], groesse);
const szene = z.strictObject({ motiv: groessen, hoch: groessen });
const aufnahme = z.strictObject({ nummer: z.int().positive(), sprache: z.enum(SPRACHEN), groessen });
const freigabe = z.strictObject({
  projekte: z.record(z.string(), szene.extend({ fotos: z.array(aufnahme) })),
  szenen: z.record(z.string(), szene),
  buecher: z.record(z.string(), groessen),
});

const wort = z.string().trim().min(1);
const mitte = z.number().min(0).max(1);
const angaben = z.strictObject({
  projekte: z.record(z.string(), z.strictObject({ mitte, fotos: z.array(z.strictObject({ de: wort, en: wort })).min(1) })),
  szenen: z.record(z.string(), z.strictObject({ mitte })),
});

type Groessen = z.infer<typeof groessen>;
type Freigabe = z.infer<typeof freigabe>;
type Eintrag = Freigabe["projekte"][string];
type Angaben = z.infer<typeof angaben>;
type Dateien = ReadonlyMap<string, Vorhanden>;

/**
 * Verbindet Freigabeliste, Beschreibungen und Dateien. Auf die Seite kommt nur, was freigegeben ist:
 * eine geänderte, fehlende oder fremde Datei bricht den Bau ab, ebenso ein Projekt oder Buch ohne Bild.
 */
export function bilderLesen(liste: unknown, beschreibungen: unknown, dateien: Dateien, bedarf: Bedarf): Bildbestand {
  const frei = freigabe.parse(liste);
  const texte = angaben.parse(beschreibungen);
  const befunde = [...dateiBefunde(frei, dateien), ...bedarfBefunde(frei, bedarf), ...fotoBefunde(frei, texte)];
  if (befunde.length) throw new DatenFehler(befunde, "bilder/freigabe.json");

  const alsBild = ([erste, ...rest]: Groessen): Bild => {
    const mitAdresse = ({ datei, breite, hoehe }: Groessen[0]) => ({ quelle: dateien.get(datei)?.adresse ?? "", breite, hoehe });
    return [mitAdresse(erste), ...rest.map(mitAdresse)];
  };
  const alsSzene = (s: { motiv: Groessen; hoch: Groessen }, stelle = 0.5): Szenenbild => ({ motiv: alsBild(s.motiv), hoch: alsBild(s.hoch), mitte: stelle });
  const alsProjekt = (kennung: string, eintrag: Eintrag): Projektbilder[] => {
    const [erstes, ...rest] = (texte.projekte[kennung]?.fotos ?? []).flatMap((alt, i): Foto[] => {
      const de = gesucht(eintrag, i + 1, "de");
      const en = gesucht(eintrag, i + 1, "en") ?? de;
      return de && en ? [{ alt, bild: { de: alsBild(de), en: alsBild(en) } }] : [];
    });
    return erstes ? [{ ...alsSzene(eintrag, texte.projekte[kennung]?.mitte), fotos: [erstes, ...rest] }] : [];
  };

  return {
    projekte: new Map(Object.entries(frei.projekte).flatMap(([k, e]) => alsProjekt(k, e).map((p) => [k, p] as const))),
    szenen: new Map(Object.entries(frei.szenen).map(([k, s]) => [k, alsSzene(s, texte.szenen[k]?.mitte)])),
    buecher: new Map(Object.entries(frei.buecher).map(([k, g]) => [k, alsBild(g)])),
  };
}

const gesucht = (e: Eintrag, nummer: number, sprache: Sprache): Groessen | undefined =>
  e.fotos.find((f) => f.nummer === nummer && f.sprache === sprache)?.groessen;

function dateiBefunde(frei: Freigabe, dateien: Dateien): string[] {
  const alle = [
    ...Object.values(frei.projekte).flatMap((e) => [...e.motiv, ...e.hoch, ...e.fotos.flatMap((f) => f.groessen)]),
    ...Object.values(frei.szenen).flatMap((s) => [...s.motiv, ...s.hoch]),
    ...Object.values(frei.buecher).flat(),
  ];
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

function bedarfBefunde(frei: Freigabe, bedarf: Bedarf): string[] {
  return (Object.keys(bedarf) as (keyof Bedarf)[]).flatMap((art) => {
    const da = Object.keys(frei[art]);
    return [
      ...bedarf[art].filter((k) => !da.includes(k)).map((k) => `${art}/${k} hat keine Bilder`),
      ...da.filter((k) => !bedarf[art].includes(k)).map((k) => `${art}/${k} kommt auf der Seite nicht vor`),
    ];
  });
}

function fotoBefunde(frei: Freigabe, texte: Angaben): string[] {
  return Object.entries(frei.projekte).flatMap(([kennung, e]) => {
    const deutsch = e.fotos.filter((f) => f.sprache === "de").map((f) => f.nummer).sort((a, b) => a - b);
    const beschrieben = (texte.projekte[kennung]?.fotos ?? []).map((_, i) => i + 1);
    return deutsch.join() === beschrieben.join() ? [] : [`${kennung}: Fotos und Beschreibungen passen nicht zusammen`];
  });
}
