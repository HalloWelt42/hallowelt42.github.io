import { parse } from "smol-toml";
import { z } from "zod";
import { KONTO } from "../konto";
import { istSymbol } from "../symbole";
import { HANDLUNGEN, type Buch, type GrossesProjekt, type Gruppe, type KleinesProjekt, type Sammlung } from "./modell";

/**
 * Liest die projekte.toml des GitHub-Profils. Sie ist die einzige Wahrheit für Namen, Texte und Links.
 * Für diese Seite zählen nur Projekte mit einem Abschnitt [gruppe.projekt.seite], alle anderen bleiben unsichtbar.
 * Fehlt eine Angabe oder eine Übersetzung, bricht der Bau mit einer Meldung ab, die alle Lücken nennt.
 */

const wort = z.string().trim().min(1);
const zweisprachig = z.strictObject({ de: wort, en: wort });
const kennung = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "nur Kleinbuchstaben, Ziffern und Bindestriche");

const symbol = z.string().refine(istSymbol, { error: (e) => `Symbol "${String(e.input)}" gibt es nicht` });

const grundfelder = { kennung, gruppe: kennung, satz: zweisprachig };
const seite = z.discriminatedUnion("art", [
  z.strictObject({
    art: z.literal("gross"),
    ...grundfelder,
    platz: z.int().positive(),
    handlung: z.enum(HANDLUNGEN),
    beschreibung: zweisprachig,
    staerken: z.array(z.strictObject({ symbol, titel: zweisprachig, text: zweisprachig })).min(1),
    videos: z.array(z.strictObject({ youtube: z.string().regex(/^[\w-]{11}$/, "keine Videokennung"), titel: zweisprachig })).default([]),
  }),
  z.strictObject({ art: z.literal("klein"), ...grundfelder }),
]);

const ladekennung = z.string().regex(/^[\w-]{22}$/, "keine Ladekennung").optional();
const buchteil = z.strictObject({ kennung, titel: zweisprachig, seiten: z.int().positive(), laden: z.strictObject({ pdf: ladekennung, epub: ladekennung }).optional() });
const buch = z
  .strictObject({ kennung, titel: wort, untertitel: wort, seiten: z.int().positive().optional(), in_arbeit: z.literal(true).optional(), auflage: z.int().min(2).optional(), epub: z.literal(true).optional(), satz: zweisprachig, klappentext: zweisprachig.optional(), begleitmaterial: wort.optional(), teile: z.array(buchteil).min(1).optional(), projekt: kennung.optional(), laden: z.strictObject({ pdf: ladekennung, epub: ladekennung, probe: ladekennung }).optional() })
  .refine((b) => (b.seiten === undefined) === (b.in_arbeit === true), "braucht entweder seiten oder in_arbeit = true")
  .refine((b) => !(b.in_arbeit && b.epub), "ein Buch in Arbeit hat noch kein EPUB")
  .refine((b) => !(b.in_arbeit && b.teile), "ein Buch in Arbeit hat noch keine Teile")
  .refine((b) => !(b.in_arbeit && b.laden), "ein Buch in Arbeit lässt sich noch nicht laden")
  .refine((b) => b.epub || ![b, ...(b.teile ?? [])].some((x) => x.laden?.epub), "hat eine Ladekennung für das EPUB, aber kein epub = true");

// Die Datei gehört dem Profil: Felder, die nur dort gelten, werden überlesen
const projekt = z.object({ name: wort, icon: wort, repo: wort, link: z.url().optional(), seite: seite.optional() });
const datei = z.object({
  seitengruppe: z.array(z.strictObject({ kennung, titel: zweisprachig })).default([]),
  buch: z.array(buch).default([]),
  gruppe: z.array(z.object({ projekt: z.array(projekt).default([]) })).default([]),
});
type Eintrag = z.infer<typeof projekt>;

export class DatenFehler extends Error {
  constructor(readonly befunde: readonly string[], quelle = "projekte.toml") {
    super(`${quelle} passt nicht zur Seite:\n${befunde.map((b) => `- ${b}`).join("\n")}`);
    this.name = "DatenFehler";
  }
}

export function sammlungLesen(toml: string): Sammlung {
  const roh: unknown = parse(toml);
  const gelesen = datei.safeParse(roh);
  if (!gelesen.success) throw new DatenFehler(gelesen.error.issues.map((i) => `${ortVon(i.path, roh)}: ${i.message}`));

  const gruppen: Gruppe[] = gelesen.data.seitengruppe;
  const alle = gelesen.data.gruppe.flatMap((g) => g.projekt);
  const grosse = alle.flatMap((e) => gross(e) ?? []).sort((a, b) => a.platz - b.platz);
  const kleine = alle.flatMap((e) => klein(e) ?? []);

  const buecher = gelesen.data.buch.map(alsBuch);

  const befunde = zusammenhaenge(gruppen, grosse, kleine, buecher);
  if (befunde.length) throw new DatenFehler(befunde);
  return { gruppen, grosse, kleine, buecher };
}

const grundlage = (e: Eintrag) => {
  const { name, icon, repo } = e;
  return { name, icon, repo, ziel: e.link ?? `${KONTO}/${repo}` };
};

const gross = (e: Eintrag): GrossesProjekt | undefined =>
  e.seite?.art === "gross" ? { ...grundlage(e), ...e.seite } : undefined;

const klein = (e: Eintrag): KleinesProjekt | undefined =>
  e.seite?.art === "klein" ? { ...grundlage(e), ...e.seite } : undefined;

const alsBuch = ({ kennung, titel, untertitel, seiten, auflage, epub, satz, klappentext, begleitmaterial, teile, projekt, laden }: z.infer<typeof buch>): Buch => ({
  kennung,
  titel,
  untertitel,
  ...(seiten ? { seiten } : {}),
  ...(auflage ? { auflage } : {}),
  ...(epub ? { epub } : {}),
  satz,
  ...(klappentext ? { klappentext } : {}),
  ...(begleitmaterial ? { begleitmaterial: `${KONTO}/${begleitmaterial}` } : {}),
  ...(teile ? { teile } : {}),
  ...(projekt ? { projekt } : {}),
  ...(laden ? { laden } : {}),
});

/** Prüfungen, die mehrere Einträge betreffen. */
function zusammenhaenge(gruppen: Gruppe[], grosse: GrossesProjekt[], kleine: KleinesProjekt[], buecher: Buch[]): string[] {
  const alle = [...grosse, ...kleine];
  const bekannt = new Set(gruppen.map((g) => g.kennung));
  return [
    ...doppelte(gruppen.map((g) => g.kennung)).map((k) => `Gruppe "${k}" steht mehrfach da`),
    ...doppelte(alle.map((p) => p.kennung)).map((k) => `Kennung "${k}" ist mehrfach vergeben`),
    ...doppelte(buecher.flatMap((b) => [b.kennung, ...(b.teile ?? []).map((teil) => teil.kennung)])).map((k) => `Buch "${k}" steht mehrfach da`),
    ...doppelte(grosse.map((p) => p.platz)).map((n) => `Platz ${n} ist mehrfach vergeben`),
    ...alle.filter((p) => !bekannt.has(p.gruppe)).map((p) => `${p.name}: Gruppe "${p.gruppe}" gibt es nicht`),
    ...buecher.filter((b) => b.projekt && !grosse.some((p) => p.kennung === b.projekt)).map((b) => `Buch "${b.kennung}": Projekt "${b.projekt}" hat keine eigene Seite`),
  ];
}

const doppelte = <T>(werte: T[]): T[] => [...new Set(werte.filter((w, i) => werte.indexOf(w) !== i))];

/** Nennt das Projekt beim Namen statt nur seine Stelle in der Datei. */
function ortVon(pfad: readonly PropertyKey[], roh: unknown): string {
  let stelle: unknown = roh;
  let name = "";
  const rest: string[] = [];
  for (const teil of pfad) {
    stelle = (stelle as Record<PropertyKey, unknown> | undefined)?.[teil];
    const eigener = (stelle as { name?: unknown } | undefined)?.name;
    if (typeof eigener === "string") {
      name = eigener;
      rest.length = 0;
    } else rest.push(String(teil));
  }
  return [name, rest.join(".")].filter(Boolean).join(", ");
}
