<script lang="ts">
  import { HANDLUNGSSYMBOL } from "../../../../lib/bereiche";
  import { BREITEN } from "../../../../lib/bilder/modell";
  import { EFFEKTE } from "../../../../lib/effekte/projekte";
  import { TEXTE } from "../../../../lib/sprache/texte";
  import Buch from "../../../../teile/Buch.svelte";
  import Glas from "../../../../teile/Glas.svelte";
  import Schirm from "../../../../teile/Schirm.svelte";
  import Seitenkopf from "../../../../teile/Seitenkopf.svelte";
    import Szene from "../../../../teile/Szene.svelte";
  import Taste from "../../../../teile/Taste.svelte";
  import TeilenTaste from "../../../../teile/TeilenTaste.svelte";
  import Video from "../../../../teile/Video.svelte";
  import Vorschau from "../../../../teile/Vorschau.svelte";
  import Zeichen from "../../../../teile/Zeichen.svelte";

  /** Seite eines großen Projekts: worum es geht, wie es aussieht, was es kann. */
  let { data } = $props();
  const t = $derived(TEXTE[data.sprache]);
  const projekt = $derived(data.projekt);
  const wurf = $derived(EFFEKTE[projekt.kennung]?.wurf);

  let wahl = $derived.by(() => {
    void projekt.kennung; // ein anderes Projekt beginnt wieder beim ersten Bild
    return 0;
  });
  const foto = $derived(projekt.fotos[wahl]);
</script>

<Seitenkopf titel="{projekt.name} - HalloWelt42" beschreibung={projekt.satz} szene={projekt.szene} />
<Szene bild={projekt.szene} schleier="lesen" />

<div class="projekt">
  <Glas als="section" class="vorstellung">
    <div>
      <p class="gruppe">{projekt.gruppe.titel}</p>
      <h1>{projekt.name}</h1>
      <p class="beschreibung">{projekt.beschreibung}</p>
    </div>
    <div class="tasten">
      <Taste haupt symbol={HANDLUNGSSYMBOL[projekt.handlung]} text={t.handlung[projekt.handlung]} ziel={projekt.ziel} {wurf} />
      {#if projekt.quelltext}<Taste symbol="github" text={t.quelltext} ziel={projekt.quelltext} {wurf} />{/if}
      <TeilenTaste text={t.teilen} textKopiert={t.kopiert} />
    </div>
  </Glas>

  <Glas als="section" class="buehne">
    {#if foto}<Schirm bild={foto.bild} alt={foto.alt} breite={BREITEN.buehne} sofort />{/if}
    {#if projekt.fotos.length > 1}
      <div class="wahl" role="group" aria-label={t.bilder}>
        {#each projekt.fotos as f, i (f.alt)}<Vorschau bild={f.bild} name={f.alt} ohneName gewaehlt={i === wahl} klick={() => (wahl = i)} />{/each}
      </div>
    {/if}
  </Glas>

  <Glas als="section" class="staerken">
    {#each projekt.staerken as staerke (staerke.titel)}
      <div class="staerke"><Zeichen name={staerke.symbol} /><div><h2>{staerke.titel}</h2><p>{staerke.text}</p></div></div>
    {/each}
  </Glas>

  {#each projekt.videos as video (video.youtube)}
    <div class="ganz"><Video youtube={video.youtube} titel={video.titel} szene={projekt.szene} {t} /></div>
  {/each}

  {#if projekt.buecher.length}
    <section class="ganz">
      <h2>{t.buecherDazu}</h2>
      <div class="buecher">{#each projekt.buecher as buch (buch.kennung)}<Buch {buch} {t} breit />{/each}</div>
    </section>
  {/if}
</div>

<style>
  .projekt { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
  .projekt :global(.vorstellung) { display: grid; gap: 1.5rem; padding: 2rem 2.5rem; }
  .gruppe { color: var(--akzent); font-weight: 600; }
  h1 { margin: 0.25rem 0 0.75rem; font-size: clamp(2.25rem, 6vw, 4rem); }
  .beschreibung { max-width: 48rem; font-size: 1.3rem; line-height: 1.5; }
  .tasten { display: grid; gap: 0.75rem; align-content: center; }
  .projekt :global(.buehne) { padding: 1.75rem; }
  .wahl { display: grid; grid-template-columns: repeat(auto-fill, minmax(0, 9rem)); gap: 0.9rem; margin-top: 1.5rem; }
  .projekt :global(.staerken) { display: flex; flex-direction: column; justify-content: space-evenly; gap: 1.5rem; padding: 2rem; }
  .staerke { display: grid; grid-template-columns: 2.75rem minmax(0, 1fr); align-items: start; }
  .staerke > :global(svg) { margin-top: 0.1rem; color: var(--akzent); font-size: 1.4rem; }
  .staerke h2 { font-size: 1.25rem; }
  .staerke p { margin-top: 0.2rem; color: var(--text-leise); }

  .buecher { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; margin-top: 0.9rem; }

  @media (min-width: 48rem) {
    .buecher { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .projekt :global(.vorstellung) { grid-template-columns: minmax(0, 1fr) 14rem; gap: 2.5rem; }
  }
  @media (min-width: 70rem) {
    .projekt { grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); }
    .projekt > :global(.vorstellung), .ganz { grid-column: 1 / -1; }
  }
  @media (max-width: 47.99rem) {
    .projekt { gap: 0.75rem; }
    .projekt :global(.vorstellung) { padding: 1.35rem; }
    .beschreibung { font-size: 1.125rem; }
    .projekt :global(.buehne) { padding: 1rem; }
    .projekt :global(.staerken) { padding: 1.35rem; }
    .wahl { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
