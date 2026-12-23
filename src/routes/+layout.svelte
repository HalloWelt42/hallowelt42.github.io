<script lang="ts">
  import "../lib/stil/grund.css";
  import { onMount, type Snippet } from "svelte";
  import { page } from "$app/state";
  import { vorratLaden } from "../lib/bilder/laden";
  import { klang } from "../lib/klang/klang.svelte";
  import { bereichVon, spracheVon } from "../lib/sprache/adressen";
  import Fussleiste from "../teile/Fussleiste.svelte";
  import Kopf from "../teile/Kopf.svelte";

  let { children }: { children: Snippet } = $props();
  const pfad = $derived(page.url.pathname);
  const sprache = $derived(spracheVon(pfad));
  const bereich = $derived(bereichVon(pfad));

  // Beim Umschalten ohne Neuladen muss die Sprache auch am Dokument stimmen
  $effect(() => {
    document.documentElement.lang = sprache;
  });

  onMount(() => {
    void klang.vorbereiten();
    const vorladen = () => void vorratLaden(sprache);
    if (document.readyState === "complete") vorladen();
    else addEventListener("load", vorladen, { once: true });
  });
</script>

<div class="seite">
  <Kopf {sprache} {pfad} {bereich} />
  <main>{@render children()}</main>
  <!-- Gemeinsame Fußzeile aller öffentlichen Seiten: GitHub, Sterne, Kaffeekasse, Installieren. Sie kommt mit der Auslieferung dazu. -->
  <footer>{#key sprache}<seiten-fuss></seiten-fuss>{/key}</footer>
</div>
<Fussleiste {sprache} {bereich} />

<style>
  .seite { display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr); width: 100%; max-width: var(--breite); min-height: 100dvh; margin: auto; padding: env(safe-area-inset-top) max(var(--rand), env(safe-area-inset-right)) 0 max(var(--rand), env(safe-area-inset-left)); }
  main { min-width: 0; }
  footer { min-height: 2.75rem; margin: 0.9rem 0; color: var(--text); }
  @media (max-width: 59.99rem) { footer { margin: 0.5rem 0 calc(5.25rem + max(0.75rem, env(safe-area-inset-bottom))); } }
</style>
