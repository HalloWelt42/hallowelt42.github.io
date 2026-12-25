<script lang="ts">
  import type { Snippet } from "svelte";
  import { mattscheibe } from "../lib/bilder/mattscheibe.svelte";
  import { leistung } from "../lib/effekte/leistung.svelte";
  import type { HTMLAttributes } from "svelte/elements";

  /** Rauchglas über einer Szene. "dicht" verzichtet auf die Unschärfe, für Flächen über bewegten Teilen. */
  interface Props extends HTMLAttributes<HTMLElement> {
    als?: "div" | "section" | "nav" | "article";
    dicht?: boolean;
    children: Snippet;
  }
  let { als = "div", dicht = false, children, ...rest }: Props = $props();

  const ohne = $derived(dicht || leistung.sparsam);
  const matt = $derived(ohne ? undefined : mattscheibe.adresse);
</script>

<svelte:element this={als} {...rest} class={["glas", ohne && "dicht", matt && "matt", rest.class]}>
  {#if matt}<span class="scheibe" aria-hidden="true"><span class="hintergrund" style:--matt="url({matt})"></span></span>{/if}
  {@render children()}
</svelte:element>

<style>
  .glas {
    border-radius: var(--rundung);
    background: var(--glas-glanz), var(--glas-ton);
    -webkit-backdrop-filter: var(--glas-unschaerfe);
    backdrop-filter: var(--glas-unschaerfe);
    box-shadow: var(--glas-kante), var(--glas-schatten);
  }
  .dicht { background: var(--glas-glanz), var(--glas-ton-dicht); -webkit-backdrop-filter: none; backdrop-filter: none; }
  /* Über einem ruhenden Hintergrund: das fertig gerechnete Bild steht fest im Fenster, zu sehen ist nur der Ausschnitt der Fläche.
     clip-path schneidet auch fest stehende Teile ab, overflow könnte das nicht. */
  .matt { position: relative; isolation: isolate; background: none; box-shadow: var(--glas-schatten); -webkit-backdrop-filter: none; backdrop-filter: none; }
  .scheibe { position: absolute; inset: 0; z-index: -1; border-radius: var(--rundung); clip-path: inset(0 round var(--rundung)); pointer-events: none; }
  .scheibe::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--glas-glanz), var(--glas-ton); box-shadow: var(--glas-kante); }
  .hintergrund { position: fixed; inset: 0; background: var(--schleier-lesen), var(--matt) 0 0 / 100% 100%; }
  @media (prefers-reduced-transparency: reduce) {
    .glas { background: var(--glas-ton-dicht); -webkit-backdrop-filter: none; backdrop-filter: none; }
    .scheibe { display: none; }
  }
</style>
