<script lang="ts">
  import type { Snippet } from "svelte";
  import { leistung } from "../lib/effekte/leistung.svelte";
  import type { HTMLAttributes } from "svelte/elements";

  /** Rauchglas über einer Szene. "dicht" verzichtet auf die Unschärfe, für Flächen über bewegten Teilen. */
  interface Props extends HTMLAttributes<HTMLElement> {
    als?: "div" | "section" | "nav" | "article";
    dicht?: boolean;
    children: Snippet;
  }
  let { als = "div", dicht = false, children, ...rest }: Props = $props();
</script>

<svelte:element this={als} {...rest} class={["glas", (dicht || leistung.sparsam) && "dicht", rest.class]}>{@render children()}</svelte:element>

<style>
  .glas {
    border-radius: var(--rundung);
    background: var(--glas-glanz), var(--glas-ton);
    -webkit-backdrop-filter: var(--glas-unschaerfe);
    backdrop-filter: var(--glas-unschaerfe);
    box-shadow: var(--glas-kante), var(--glas-schatten);
  }
  .dicht { background: var(--glas-glanz), var(--glas-ton-dicht); -webkit-backdrop-filter: none; backdrop-filter: none; }
  @media (prefers-reduced-transparency: reduce) {
    .glas { background: var(--glas-ton-dicht); -webkit-backdrop-filter: none; backdrop-filter: none; }
  }
</style>
