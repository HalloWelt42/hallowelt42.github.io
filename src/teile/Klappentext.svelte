<script lang="ts">
  import type { Buchkarte } from "../lib/ansichten";
  import type { Texte } from "../lib/sprache/texte";
  import Einband from "./Einband.svelte";
  import Tafel from "./Tafel.svelte";

  /** Tafel mit Titelbild und Klappentext eines Buchs. */
  interface Props {
    buch: Buchkarte;
    t: Texte;
  }
  let { buch, t }: Props = $props();
  let tafel = $state<Tafel>();
  export const umschalten = (): void => tafel?.umschalten();
</script>

<Tafel bind:this={tafel} name="{buch.titel}: {t.klappentext}" breit>
  <div class="innen">
    <div class="bild"><Einband bild={buch.bild} seiten={buch.ausgabe?.seiten} /></div>
    <div>
      <h3 lang="de">{buch.titel}</h3>
      <p class="untertitel" lang="de">{buch.untertitel}</p>
      {#each buch.klappentext ?? [] as absatz (absatz)}<p>{absatz}</p>{/each}
    </div>
  </div>
</Tafel>

<style>
  .innen { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: 1.5rem; }
  h3 { font-size: 1.35rem; }
  p { margin-top: 0.75rem; font-size: 1.0625rem; line-height: 1.5; }
  .untertitel { margin-top: 0.25rem; color: var(--text-leise); font-size: 1rem; line-height: 1.4; }
  @media (max-width: 40rem) { .innen { grid-template-columns: 8.5rem minmax(0, 1fr); gap: 1.25rem; } }
  @media (max-width: 30rem) {
    .innen { grid-template-columns: minmax(0, 1fr); }
    .bild { width: 6.5rem; }
  }
</style>
