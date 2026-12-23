/** Sprachen der Seite. Die erste ist die Vorgabe und liegt ohne Vorsilbe in der Adresse. */
export const SPRACHEN = ["de", "en"] as const;
export type Sprache = (typeof SPRACHEN)[number];
export const VORGABE: Sprache = SPRACHEN[0];

/** Ein Text in allen Sprachen der Seite. */
export type Zweisprachig = Readonly<Record<Sprache, string>>;

/** Alle übrigen Sprachen, sie stehen als Vorsilbe in der Adresse. */
export const istVorsilbe = (wort: string): wort is Exclude<Sprache, "de"> => wort !== VORGABE && SPRACHEN.some((s) => s === wort);
