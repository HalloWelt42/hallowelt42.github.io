<script lang="ts">
  import type { Datei, Teilkarte } from "../lib/ansichten";
  import type { Texte } from "../lib/sprache/texte";
  import { druecken, laeuft, meldung, prozent, stand } from "../lib/laden/ablauf.svelte";
  import Taste from "./Taste.svelte";

  /** Taste mit einer Tafel aller Bände und Leseproben eines Buchs. Die Tafel liegt über der Seite, damit die Karte so hoch bleibt wie ihre Nachbarn. */
  interface Props {
    titel: string;
    teile: readonly Teilkarte[];
    t: Texte;
  }
  let { titel, teile, t }: Props = $props();
  let tafel = $state<HTMLElement>();
  const kennungen = (teil: Teilkarte) => [teil.pdf, teil.epub].flatMap((d) => (d && "kennung" in d ? d.kennung : []));
  const ladestand = $derived.by(() => {
    const zeilen = teile.map((teil) => ({ titel: teil.titel, text: meldung(kennungen(teil), t), an: kennungen(teil).some((k) => laeuft(stand(k))) })).filter((z) => z.text);
    const zeile = zeilen.find((z) => z.an) ?? zeilen.at(-1);
    return zeile ? `${zeile.titel}: ${zeile.text}` : "";
  });
</script>

{#snippet laden(teil: Teilkarte, datei: Datei, art: "pdf" | "epub")}
  {const text = $derived(art.toUpperCase())}
  {#if "ziel" in datei}<a class="datei" href={datei.ziel} rel="external" download aria-label="{teil.titel}, {text}">{text}</a>
  {:else}
    {const an = $derived(laeuft(stand(datei.kennung)))}
    <button type="button" class="datei" onclick={() => druecken(datei.kennung, `${teil.kennung}.${art}`)} aria-label="{teil.titel}, {text}{an ? `: ${t.abbrechen}` : ""}">{an ? `${prozent(stand(datei.kennung))} %` : text}</button>
  {/if}
{/snippet}

<Taste nurSymbol symbol="material" text={t.teile} klick={() => tafel?.togglePopover()} />
<div class="tafel" popover="auto" bind:this={tafel} role="dialog" aria-label="{titel}: {t.teile}">
  <h3 lang="de">{titel}</h3>
  <ul>
    {#each teile as teil (teil.kennung)}
      <li>
        <span class="name">{teil.titel}</span>
        <span class="seiten"><span class="zahl">{teil.seiten}</span> {t.seiten}</span>
        {@render laden(teil, teil.pdf, "pdf")}
        {#if teil.epub}{@render laden(teil, teil.epub, "epub")}{/if}
      </li>
    {/each}
  </ul>
  {#if teile.some((teil) => kennungen(teil).length)}<p class="ladestand" role="status">{ladestand}</p>{/if}
</div>

<style>
  .tafel {
    width: min(30rem, calc(100vw - 1.5rem));
    max-height: calc(100dvh - 1.5rem);
    margin: auto;
    padding: 1.25rem;
    overflow-y: auto;
    border: 0;
    border-radius: var(--rundung);
    background: var(--glas-glanz), var(--glas-ton-dicht), #0b0d0f;
    box-shadow: var(--glas-kante), var(--glas-schatten);
    color: var(--text);
  }
  .tafel::backdrop { background: rgb(0 0 0 / 0.6); }
  h3 { margin: 0 0 0.75rem; font-size: 1.25rem; }
  ul { margin: 0; padding: 0; list-style: none; }
  li { display: grid; grid-template-columns: minmax(0, 1fr) 6.5rem 4rem 4rem; align-items: center; gap: 0.4rem; padding-block: 0.2rem; }
  .seiten { color: var(--text-leise); font-size: 1rem; text-align: right; padding-right: 0.5rem; white-space: nowrap; }
  .zahl { font-family: var(--schrift-zahl); font-size: 0.9em; }
  /* Der Platz ist immer da, damit die Tafel beim Laden nicht springt */
  .ladestand { min-height: 1.5em; margin-top: 0.5rem; color: var(--text-leise); font-size: 1rem; font-variant-numeric: tabular-nums; }
  .datei { border: 0; padding: 0; font: inherit; cursor: pointer; display: grid; place-items: center; min-height: 2.5rem; border-radius: var(--rundung-klein); background: var(--kappe), var(--kappe-farbe); box-shadow: var(--kappe-schatten); color: var(--kappe-schrift); font-weight: 600; text-decoration: none; }
  .datei:hover, .datei:focus-visible { outline: none; background: var(--kappe), var(--kappe-hell); color: #fff; }
  @media (max-width: 25rem) {
    .tafel { padding: 0.9rem; }
    li { grid-template-columns: minmax(0, 1fr) 3.5rem 3.5rem; }
    .seiten { display: none; }
  }
  @media (forced-colors: active) { .datei:focus-visible { outline: 2px solid; } }
</style>
