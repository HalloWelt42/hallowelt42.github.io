<script lang="ts">
  import { BEREICHE } from "../lib/bereiche";
  import { bereichspfad, type Bereich } from "../lib/sprache/adressen";
  import type { Sprache } from "../lib/sprache/sprachen";
  import { TEXTE } from "../lib/sprache/texte";
  import Taste from "./Taste.svelte";

  /** Die drei Bereiche am unteren Rand, für Telefon und Tablet hochkant. */
  let { sprache, bereich }: { sprache: Sprache; bereich: Bereich | undefined } = $props();
</script>

<nav class={{ frei: bereich === "start" }}>
  {#each BEREICHE as { bereich: b, symbol } (b)}<Taste gestapelt {symbol} text={TEXTE[sprache].bereichKurz[b]} ziel={bereichspfad(sprache, b)} gewaehlt={b === bereich} />{/each}
</nav>

<style>
  nav { display: none; }
  @media (max-width: 59.99rem) {
    nav {
      position: fixed;
      inset: auto 0 0;
      z-index: 2;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 14rem));
      justify-content: center;
      gap: 0.5rem;
      padding: 0.75rem var(--rand) max(0.75rem, env(safe-area-inset-bottom));
      background: var(--fussleiste);
    }
    /* Auf der Startseite liegen die Tasten frei über dem Motiv */
    .frei { background: none; }
  }
</style>
