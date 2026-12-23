<script lang="ts">
  import type { Szenenbild } from "../lib/bilder/modell";
  import type { Texte } from "../lib/sprache/texte";
  import Glas from "./Glas.svelte";
  import Motiv from "./Motiv.svelte";
  import Taste from "./Taste.svelte";

  /** Ein Video. Vor dem Klick kommt nichts von der fremden Plattform, das Bild davor ist das Motiv des Projekts. */
  interface Props {
    youtube: string;
    titel: string;
    szene: Szenenbild;
    t: Texte;
  }
  let { youtube, titel, szene, t }: Props = $props();
  let laeuft = $state(false);
</script>

<Glas als="section" class="video">
  <div class="rahmen">
    {#if laeuft}
      <iframe src="https://www.youtube-nocookie.com/embed/{youtube}?autoplay=1" title={titel} allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>
    {:else}
      <Motiv bilder={{ motiv: szene.motiv, hoch: szene.motiv }} />
      <div class="start"><Taste symbol="abspielen" text={t.videoAbspielen} klick={() => (laeuft = true)} /></div>
    {/if}
  </div>
  <div class="worte"><h2>{titel}</h2><p>{t.videoHinweis}</p></div>
</Glas>

<style>
  :global(.video) { display: grid; gap: 1.1rem; padding: 1.4rem; }
  .rahmen { position: relative; overflow: hidden; aspect-ratio: 16 / 9; margin: 7px; border-radius: var(--rundung-klein); background: #000; box-shadow: var(--schirm-rahmen); }
  iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .start { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(5, 8, 10, 0.35); }
  h2 { font-size: 1.35rem; }
  p { margin-top: 0.25rem; color: var(--text-leise); font-size: 1rem; }
  @media (max-width: 47.99rem) { :global(.video) { padding: 0.75rem; } .worte { padding: 0 0.35rem 0.35rem; } }
</style>
