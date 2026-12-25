import { KONTO, KONTONAME } from "../konto";

/** Alle eigenen Projekte auf GitHub, die mit den meisten Sternen zuerst */
export const STERNLISTE = `${KONTO}?tab=repositories&type=source&sort=stargazers`;

const JE_SEITE = 100;
const adresse = (seite: number) => `https://api.github.com/users/${KONTONAME}/repos?type=owner&per_page=${JE_SEITE}&page=${seite}`;

interface Repo {
  readonly fork: boolean;
  readonly stargazers_count: number;
}
const istRepo = (r: unknown): r is Repo =>
  typeof r === "object" && r !== null && "fork" in r && typeof r.fork === "boolean" && "stargazers_count" in r && Number.isInteger(r.stargazers_count);

/**
 * Zählt die Sterne aller öffentlichen Projekte des Kontos. Neue Projekte sind von allein dabei, Kopien fremder Projekte zählen nicht.
 * Antwortet GitHub nicht wie erwartet, kommt nichts zurück statt einer halben Summe.
 */
export async function sterneZaehlen(holen: typeof fetch, schluessel?: string): Promise<number | undefined> {
  const headers = { accept: "application/vnd.github+json", ...(schluessel && { authorization: `Bearer ${schluessel}` }) };
  let summe = 0;
  try {
    for (let seite = 1; ; seite++) {
      const antwort = await holen(adresse(seite), { headers });
      const repos: unknown = antwort.ok ? await antwort.json() : undefined;
      if (!Array.isArray(repos) || !repos.every(istRepo)) return undefined;
      summe += repos.reduce((s, r) => s + (r.fork ? 0 : r.stargazers_count), 0);
      if (repos.length < JE_SEITE) return summe;
    }
  } catch {
    return undefined;
  }
}
