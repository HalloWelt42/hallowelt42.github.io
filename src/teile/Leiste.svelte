<script lang="ts">
  import type { Projektkarte } from "../lib/ansichten";
  import { mittigRollen } from "../lib/rollen";
  import type { Texte } from "../lib/sprache/texte";
  import Glas from "./Glas.svelte";
  import Taste from "./Taste.svelte";
  import Vorschau from "./Vorschau.svelte";

  /** Alle Projekte als kleine Bilder unter dem Schaufenster. Das gewählte rückt von selbst ins Bild. */
  interface Props {
    projekte: readonly Projektkarte[];
    stelle: number;
    waehlen: (stelle: number) => void;
    t: Texte;
  }
  let { projekte, stelle, waehlen, t }: Props = $props();
  let bahn: HTMLElement;

  $effect(() => mittigRollen(bahn, bahn.children[stelle]));
</script>

<Glas als="nav" class="leiste" aria-label={t.auswahl}>
  <Taste nurSymbol symbol="links" text={t.vorheriges} klick={() => waehlen(stelle - 1)} />
  <div class="bahn" bind:this={bahn}>
    {#each projekte as projekt, i (projekt.kennung)}
      <div class="platz"><Vorschau bild={projekt.foto} name={projekt.name} gewaehlt={i === stelle} klick={() => waehlen(i)} /></div>
    {/each}
  </div>
  <Taste nurSymbol symbol="rechts" text={t.naechstes} klick={() => waehlen(stelle + 1)} />
</Glas>

<style>
  :global(.leiste) { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 1rem; padding: 1.1rem; }
  :global(.leiste > .taste) { width: 2.5rem; }
  .bahn { position: relative; display: flex; gap: 0.9rem; overflow: auto hidden; padding: 2px; scrollbar-width: none; overscroll-behavior-x: contain; }
  .bahn::-webkit-scrollbar { display: none; }
  /* Es passen immer ganze Bilder in die Bahn, keins ist angeschnitten */
  .platz { flex: 0 0 calc((100% - (var(--zahl) - 1) * 0.9rem) / var(--zahl)); min-width: 0; --zahl: 4; }
  @media (min-width: 60rem) { .platz { --zahl: 5; } }
  @media (min-width: 76rem) { .platz { --zahl: 6; } }
  @media (min-width: 88rem) { .platz { --zahl: 8; } }
</style>
