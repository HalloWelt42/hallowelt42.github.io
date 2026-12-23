<script lang="ts">
  import { onMount } from "svelte";
  import { replaceState } from "$app/navigation";
  import { page } from "$app/state";
  import { HANDLUNGSSYMBOL } from "../../../lib/bereiche";
  import { EFFEKTE } from "../../../lib/effekte/projekte";
  import { mittigRollen } from "../../../lib/rollen";
  import { TEXTE } from "../../../lib/sprache/texte";
  import Kachel from "../../../teile/Kachel.svelte";
  import Seitenkopf from "../../../teile/Seitenkopf.svelte";
  import Szene from "../../../teile/Szene.svelte";
  import Taste from "../../../teile/Taste.svelte";

  /** Alle Projekte als Raster, nach Gruppen gefiltert. Die gewählte Gruppe steht in der Adresse. */
  let { data } = $props();
  const t = $derived(TEXTE[data.sprache]);

  const FILTER = "gruppe";
  /** Jede siebte Kachel liegt breit: Mit allen 14 Projekten gehen so die Reihen zu zwei und zu vier Spalten auf. */
  const BREIT_ALLE = 7;
  const liegtBreit = (stelle: number) => stelle % BREIT_ALLE === 0;

  let gruppe = $state<string>();
  let tasten: HTMLElement;
  const grosse = $derived(data.grosse.filter((p) => !gruppe || p.gruppe.kennung === gruppe));
  const kleine = $derived(data.kleine.filter((p) => !gruppe || p.gruppe === gruppe));

  onMount(() => {
    const gemeint = page.url.searchParams.get(FILTER);
    gruppe = data.gruppen.find((g) => g.kennung === gemeint)?.kennung;
  });

  // Am Telefon passt nicht jede Gruppe ins Bild; die gewählte rückt in die Mitte
  $effect(() => mittigRollen(tasten, tasten.children[1 + data.gruppen.findIndex((g) => g.kennung === gruppe)]));

  function filtern(neu: string | undefined) {
    gruppe = neu;
    const adresse = new URL(page.url.href);
    if (neu) adresse.searchParams.set(FILTER, neu);
    else adresse.searchParams.delete(FILTER);
    replaceState(adresse, page.state);
  }
</script>

<Seitenkopf titel="{t.bereich.projekte} - HalloWelt42" beschreibung={t.projekteSatz} szene={data.szene} />
<Szene bild={data.szene} schleier="lesen" />

<div class="einleitung"><h1>{t.bereich.projekte}</h1><p>{t.projekteSatz}</p></div>

<div class="filter" bind:this={tasten}>
  <Taste text={t.alles} gewaehlt={!gruppe} klick={() => filtern(undefined)} />
  {#each data.gruppen as g (g.kennung)}<Taste text={g.titel} gewaehlt={gruppe === g.kennung} klick={() => filtern(g.kennung)} />{/each}
</div>

{#if grosse.length}
  <div class="raster">
    {#each grosse as projekt, i (projekt.kennung)}
      <div class={{ breit: liegtBreit(i) }}>
        <Kachel name={projekt.name} satz={projekt.satz} ziel={projekt.seite} foto={projekt.foto} breit={liegtBreit(i)}>
          {#snippet taste()}<Taste haupt={i === 0} symbol={HANDLUNGSSYMBOL[projekt.handlung]} text={t.handlung[projekt.handlung]} ziel={projekt.ziel} wurf={EFFEKTE[projekt.kennung]?.wurf} />{/snippet}
        </Kachel>
      </div>
    {/each}
  </div>
{/if}

{#if kleine.length}
  {#if grosse.length}<h2>{t.ausserdem}</h2>{/if}
  <div class="raster kleine">
    {#each kleine as projekt (projekt.kennung)}<Kachel name={projekt.name} satz={projekt.satz} ziel={projekt.ziel} icon={projekt.icon} />{/each}
  </div>
{/if}

<style>
  h1 { font-size: clamp(1.9rem, 5vw, 3.25rem); }
  .einleitung p { margin-top: 0.35rem; font-size: clamp(1.0625rem, 2vw, 1.3rem); }
  .filter { display: flex; flex-wrap: wrap; gap: 0.625rem; margin: 1.75rem 0 1.5rem; }
  .raster { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; }
  .kleine { grid-template-columns: minmax(0, 1fr); }
  h2 { margin: 2.25rem 0 1rem; font-size: 1.6rem; }

  @media (min-width: 48rem) {
    .raster { gap: 1.25rem; }
    .breit { grid-column: span 2; }
    .kleine { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 70rem) {
    .raster { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    .kleine { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  /* Telefon: eine Reihe, die man zur Seite schiebt; sie reicht bis an den Rand */
  @media (max-width: 47.99rem) {
    .filter { flex-wrap: nowrap; gap: 0.5rem; margin: 1rem calc(-1 * var(--rand)) 0.75rem; padding: 2px var(--rand) 6px; overflow: auto hidden; scrollbar-width: none; }
    .filter::-webkit-scrollbar { display: none; }
    .filter > :global(.taste) { flex: none; padding-inline: 1rem; }
  }
</style>
