<script lang="ts">
  import type { Snippet } from "svelte";
  import { BREITEN, type Bild } from "../lib/bilder/modell";
  import { tastenklang } from "../lib/klang/tastenklang";
  import Glas from "./Glas.svelte";
  import Schirm from "./Schirm.svelte";

  /** Ein Projekt im Raster, die ganze Kachel ist der Link. Mit Bildschirmfoto groß, mit Symbol klein. */
  interface Props {
    name: string;
    satz: string;
    ziel: string;
    foto?: Bild;
    icon?: string;
    /** doppelt breit, mit Text neben dem Bild und Platz für eine Taste */
    breit?: boolean;
    taste?: Snippet;
  }
  let { name, satz, ziel, foto, icon, breit = false, taste }: Props = $props();
</script>

<Glas als="article" class={["kachel", foto ? "gross" : "klein", { breit }]}>
  {#if foto}<Schirm bild={foto} alt="" breite={BREITEN.kachel} schmal={!breit} />{/if}
  {#if icon}<img src={icon} alt="" width="52" height="52" loading="lazy" />{/if}
  <div class="worte">
    <h3><a href={ziel} rel={ziel.startsWith("http") ? "external" : undefined} {@attach tastenklang}>{name}</a></h3>
    <p>{satz}</p>
    {#if breit && taste}<div class="taste-platz">{@render taste()}</div>{/if}
  </div>
</Glas>

<style>
  :global(.kachel) { position: relative; display: grid; height: 100%; min-width: 0; }
  :global(.kachel.gross) { grid-template-rows: auto 1fr; gap: 0.9rem; padding: 1rem; }
  :global(.kachel.klein) { grid-template-columns: 52px minmax(0, 1fr); align-items: start; gap: 1rem; padding: 0.9rem 1rem; }
  .worte { min-width: 0; }
  .taste-platz { display: none; }
  h3 { font-size: 1.35rem; }
  :global(.klein) h3 { font-size: 1.1rem; }
  p { margin-top: 0.2rem; color: var(--text-leise); font-size: 1rem; line-height: 1.4; }
  a { text-decoration: none; outline: none; }
  /* Der Link reicht über die ganze Kachel und trägt den Flächenwechsel für Zeiger und Tastatur */
  a::after { content: ""; position: absolute; inset: 0; border-radius: var(--rundung); transition: background-color 0.2s; }
  @media (hover: hover) { a:hover::after { background: rgba(255, 255, 255, 0.07); } }
  a:focus-visible { color: var(--akzent); }
  a:focus-visible::after { background: rgba(255, 255, 255, 0.12); }
  a:active::after { background: rgba(0, 0, 0, 0.18); }

  @media (max-width: 47.99rem) {
    :global(.kachel.gross) { gap: 0.65rem; padding: 0.65rem; }
    :global(.gross) h3 { font-size: 1.125rem; }
    :global(.gross) p { display: none; }
    :global(.kachel.breit > .schirm) { box-shadow: var(--schirm-rahmen-schmal); }
  }
  @media (min-width: 48rem) {
    :global(.kachel.breit) { grid-template: auto / minmax(0, 1fr) minmax(0, 1.35fr); align-items: center; gap: 1.6rem; padding: 1.6rem; }
    :global(.kachel.breit > .schirm) { order: 1; }
    :global(.breit) .worte { display: flex; flex-direction: column; align-items: start; align-self: stretch; }
    :global(.breit) h3 { font-size: 2.1rem; }
    :global(.breit) p { margin-top: 0.6rem; font-size: 1.125rem; }
    .taste-platz { display: block; position: relative; margin-top: auto; padding-top: 1rem; }
  }
</style>
