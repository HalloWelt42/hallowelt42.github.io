<script lang="ts">
  import { KAFFEEKASSE } from "../lib/domain";
  import { merken } from "../lib/speicher";
  import { bereichspfad, uebersetzt, type Bereich } from "../lib/sprache/adressen";
  import type { Sprache } from "../lib/sprache/sprachen";
  import { TEXTE } from "../lib/sprache/texte";
  import { BEREICHE } from "../lib/bereiche";
  import Taste from "./Taste.svelte";
  import TeilenTaste from "./TeilenTaste.svelte";
  import TonTaste from "./TonTaste.svelte";

  /** Kopf jeder Seite: Name, Bereiche, Sprache, Ton, Teilen und Kaffeekasse. Auf schmalen Bildschirmen stehen die Bereiche in der Fußleiste. */
  interface Props {
    sprache: Sprache;
    pfad: string;
    bereich: Bereich | undefined;
  }
  let { sprache, pfad, bereich }: Props = $props();
  const t = $derived(TEXTE[sprache]);
  const andere = $derived<Sprache>(sprache === "de" ? "en" : "de");
</script>

<header>
  <svelte:element this={bereich === "start" ? "h1" : "p"} class="name"><a href={bereichspfad(sprache, "start")}>HalloWelt42</a></svelte:element>
  <nav>
    {#each BEREICHE as { bereich: b, symbol } (b)}<Taste {symbol} text={t.bereich[b]} ziel={bereichspfad(sprache, b)} gewaehlt={b === bereich} />{/each}
  </nav>
  <div class="werkzeug">
    <Taste kurz={andere.toUpperCase()} text={TEXTE[andere].sprachname} ziel={uebersetzt(pfad, andere)} zielsprache={andere} klick={() => merken("sprache", andere)} />
    <TonTaste textAn={t.tonAn} textAus={t.tonAus} />
    <TeilenTaste nurSymbol text={t.teilen} textKopiert={t.kopiert} />
    <Taste kaffee text={t.kaffee} ziel={KAFFEEKASSE} />
  </div>
</header>

<style>
  header { display: flex; align-items: center; gap: 0.625rem; padding: 2.25rem 0; }
  .name { margin-right: auto; font-size: 1.875rem; font-weight: 600; line-height: 1.12; letter-spacing: 0.02em; text-shadow: 0 1px 12px rgba(5, 8, 10, 0.7); }
  .name a { text-decoration: none; }
  .name a:focus-visible { outline: none; color: var(--akzent); }
  nav, .werkzeug { display: flex; gap: 0.625rem; }
  @media (max-width: 69.99rem) { header { padding: 1.5rem 0; } }
  @media (max-width: 59.99rem) { nav { display: none; } }
  @media (max-width: 47.99rem) {
    header { padding: 1rem 0; }
    .name { font-size: 1.5rem; }
    .werkzeug { gap: 0.4rem; }
  }
  /* Vier Tasten und der Name in einer Zeile */
  @media (max-width: 24.99rem) {
    header { gap: 0.4rem; }
    .name { font-size: 1.3rem; }
    .werkzeug { gap: 0.3rem; }
    .werkzeug > :global(.taste) { width: 2.75rem; min-height: 2.75rem; }
  }
</style>
