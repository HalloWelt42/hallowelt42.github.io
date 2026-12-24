<script lang="ts">
  import { TEXTE } from "../../../lib/sprache/texte";
  import Buch from "../../../teile/Buch.svelte";
  import Seitenkopf from "../../../teile/Seitenkopf.svelte";
  import Szene from "../../../teile/Szene.svelte";

  /** Das Regal. Bei ungerader Anzahl liegt das erste Buch breit, damit die Reihen voll werden. */
  let { data } = $props();
  const t = $derived(TEXTE[data.sprache]);
  const breites = $derived(data.buecher.length % 2 === 1 ? data.buecher[0] : undefined);
</script>

<Seitenkopf titel="{t.bereich.buecher} - HalloWelt42" beschreibung={t.buecherSatz} szene={data.szene} />
<Szene bild={data.szene} schleier="lesen" />

<h1>{t.bereich.buecher}</h1>
<p>{t.buecherSatz}</p>
<div class="regal">
  {#each data.buecher as buch (buch.kennung)}<div class={{ breit: buch === breites }}><Buch {buch} {t} breit={buch === breites} /></div>{/each}
</div>

<style>
  h1 { font-size: clamp(1.9rem, 5vw, 3.25rem); }
  p { margin-top: 0.35rem; font-size: clamp(1.0625rem, 2vw, 1.3rem); }
  .regal { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; margin-top: 1.25rem; }
  @media (min-width: 48rem) {
    .regal { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; margin-top: 1.75rem; }
    .breit { grid-column: span 2; }
  }
  @media (min-width: 92rem) { .regal { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
</style>
