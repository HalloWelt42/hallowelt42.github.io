<script lang="ts">
  import { szeneLaden } from "../lib/bilder/laden";
  import type { Szenenbild } from "../lib/bilder/modell";
  import Motiv from "./Motiv.svelte";

  /** Fester Hintergrund einer Seite. Ein neues Bild blendet erst über, wenn es fertig geladen ist. */
  interface Props {
    bild: Szenenbild;
    /** Dunkler Schleier: "schau" lässt das Motiv wirken, "lesen" nimmt es für Seiten mit viel Inhalt zurück */
    schleier: "schau" | "lesen";
  }
  let { bild, schleier }: Props = $props();

  // svelte-ignore state_referenced_locally
  let gezeigt = $state.raw(bild);

  $effect(() => {
    const neu = bild;
    let gilt = true;
    void szeneLaden(neu).then(() => {
      if (gilt) gezeigt = neu;
    });
    return () => {
      gilt = false;
    };
  });

  const DAUER = 600;
  const weich = (_: Element) => ({ duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : DAUER, css: (t: number) => `opacity: ${t}` });
  // Das alte Bild bleibt voll stehen, bis das neue es verdeckt; sonst schiene in der Mitte der Grund durch
  const stehen = (_: Element) => ({ duration: DAUER });
</script>

<div class={["szene", schleier]}>
  {#key gezeigt.motiv[0].quelle}
    <div class="lage" in:weich out:stehen><Motiv bilder={gezeigt} sofort /></div>
  {/key}
</div>

<style>
  .szene { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--grund); }
  .szene::after { content: ""; position: absolute; inset: 0; background: var(--schleier); }
  .lage { position: absolute; inset: 0; }
  .schau { --schleier: var(--schleier-schau); }
  .lesen { --schleier: var(--schleier-lesen); }

  /* Telefon: Das Motiv steht oben in voller Breite und läuft nach unten aus. So bleibt es über der Tafel ganz zu sehen. */
  @media (max-width: 47.99rem) and (orientation: portrait) {
    .lage { bottom: auto; height: min(100%, 177.8vw); mask-image: linear-gradient(#000 72%, transparent); }
    .schau { --schleier: var(--schleier-schau-hoch); }
  }
</style>
