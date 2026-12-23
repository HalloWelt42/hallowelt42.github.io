<script lang="ts">
  import { groesste, srcset } from "../lib/bilder/modell";
  import Motiv from "../teile/Motiv.svelte";
  import Schirm from "../teile/Schirm.svelte";

  let { data } = $props();
  const BREITE = "(min-width: 60rem) 30vw, 100vw";
</script>

<svelte:head><title>HalloWelt42</title></svelte:head>

<!-- Vorläufig: zeigt jedes freigegebene Bild auf dem Weg von der Freigabeliste bis zur fertigen Seite. Die Startseite entsteht in Etappe 4. -->
<main>
  <h1>HalloWelt42</h1>
  {#each data.grosse as { projekt, bilder }, i (projekt.kennung)}
    <section>
      <div class="motiv"><Motiv {bilder} breite={BREITE} sofort={i === 0} /></div>
      <h2><a href={projekt.ziel}>{projekt.name}</a></h2>
      <div class="fotos">
        {#each bilder.fotos as { alt, bild }}
          <Schirm quelle={groesste(bild.de).quelle} groessen={srcset(bild.de)} breite={BREITE} alt={alt.de} />
        {/each}
      </div>
    </section>
  {/each}
</main>

<style>
  main { display: grid; gap: 2rem; padding: 1rem; }
  .motiv { aspect-ratio: 16 / 9; overflow: hidden; }
  .fotos { display: grid; gap: 1rem; margin-top: 1rem; }
  @media (orientation: portrait) { .motiv { aspect-ratio: 9 / 16; } }
  @media (min-width: 60rem) { main { grid-template-columns: repeat(3, minmax(0, 1fr)); } h1 { grid-column: 1 / -1; } }
</style>
