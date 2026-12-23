<script lang="ts">
  import { page } from "$app/state";
  import { bereichspfad, spracheVon } from "../lib/sprache/adressen";
  import { TEXTE } from "../lib/sprache/texte";
  import Glas from "../teile/Glas.svelte";
  import Taste from "../teile/Taste.svelte";

  const sprache = $derived(spracheVon(page.url.pathname));
  const t = $derived(TEXTE[sprache]);
</script>

<svelte:head><title>{t.fehlt} - HalloWelt42</title><meta name="robots" content="noindex" /></svelte:head>

<Glas als="section" class="fehlt">
  <h1>{t.fehlt}</h1>
  <p>{t.fehltSatz}</p>
  <Taste haupt text={t.zurStartseite} ziel={bereichspfad(sprache, "start")} />
</Glas>

<style>
  :global(.fehlt) { display: grid; justify-items: start; gap: 1rem; max-width: 35rem; margin-top: 8vh; padding: 2.5rem; }
  h1 { font-size: 2.5rem; }
  p { margin-bottom: 0.75rem; font-size: 1.25rem; }
</style>
