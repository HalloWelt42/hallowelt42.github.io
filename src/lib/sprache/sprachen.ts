/** Sprachen der Seite. Die erste ist die Vorgabe und liegt ohne Vorsilbe in der Adresse. */
export const SPRACHEN = ["de", "en"] as const;
export type Sprache = (typeof SPRACHEN)[number];

/** Ein Text in allen Sprachen der Seite. */
export type Zweisprachig = Readonly<Record<Sprache, string>>;
