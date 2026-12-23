<script lang="ts">
  import { SYMBOLE, type Symbolname } from "../lib/symbole";

  let { name }: { name: Symbolname } = $props();
  const [breite, hoehe, , , pfad] = $derived(SYMBOLE[name].icon);
</script>

<svg viewBox="0 0 {breite} {hoehe}" aria-hidden="true"><path fill="currentColor" d={String(pfad)} /></svg>

<style>
  svg { height: 1em; width: 1.25em; flex: none; overflow: visible; }
</style>
