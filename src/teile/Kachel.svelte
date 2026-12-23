<script lang="ts">
  import Glas from "./Glas.svelte";
  import Schirm from "./Schirm.svelte";

  /** Ein Projekt im Raster: groß mit Bildschirmfoto, klein mit Symbol neben dem Text. Die ganze Kachel ist der Link. */
  interface Props {
    name: string;
    satz: string;
    ziel: string;
    bild: string;
    art: "gross" | "klein";
  }
  let { name, satz, ziel, bild, art }: Props = $props();
</script>

<Glas als="article" class="kachel {art}">
  {#if art === "gross"}<Schirm quelle={bild} alt="" schmal />{:else}<img src={bild} alt="" width="52" height="52" loading="lazy" />{/if}
  <div class="worte">
    <h3><a href={ziel}>{name}</a></h3>
    <p>{satz}</p>
  </div>
</Glas>

<style>
  :global(.kachel) { position: relative; display: grid; height: 100%; min-width: 0; }
  :global(.kachel.gross) { grid-template-rows: auto 1fr; gap: 0.9rem; padding: 1rem; }
  :global(.kachel.klein) { grid-template-columns: 52px minmax(0, 1fr); align-items: start; gap: 1rem; padding: 0.9rem 1rem; }
  .worte { min-width: 0; }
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
</style>
