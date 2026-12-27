<script lang="ts">
  import type { Buchkarte } from "../lib/ansichten";
  import { meldung } from "../lib/laden/ablauf.svelte";
  import type { Texte } from "../lib/sprache/texte";
  import Buchteile from "./Buchteile.svelte";
  import Einband from "./Einband.svelte";
  import Glas from "./Glas.svelte";
  import Klappentext from "./Klappentext.svelte";
  import Ladetaste from "./Ladetaste.svelte";
  import Taste from "./Taste.svelte";
  import Zeichen from "./Zeichen.svelte";

  /** Ein Buch im Regal mit Titelbild, Lesen und Herunterladen. Gibt es auch ein EPUB, lädt je eine Taste das Format. Ein Buch in Arbeit hat noch keine Tasten. */
  interface Props {
    buch: Buchkarte;
    t: Texte;
    /** doppelt breit, das Titelbild steht neben dem Text */
    breit?: boolean;
  }
  let { buch, t, breit = false }: Props = $props();
  let klappentext = $state<Klappentext>();
  const kennungen = $derived([buch.probe, buch.ausgabe?.pdf, buch.ausgabe?.epub].flatMap((d) => (d && "kennung" in d ? d.kennung : [])));
  const ladestand = $derived(meldung(kennungen, t));
</script>

<Glas als="article" class={["buch", { breit }]}>
  {#if buch.klappentext}
    <button type="button" class="auf einband-taste" onclick={() => klappentext?.umschalten()} tabindex="-1" aria-hidden="true"><Einband bild={buch.bild} seiten={buch.ausgabe?.seiten} /></button>
  {:else}<Einband bild={buch.bild} seiten={buch.ausgabe?.seiten} />{/if}
  <div class="worte">
    {#if buch.klappentext}
      <h2><button type="button" class="auf" onclick={() => klappentext?.umschalten()} title={t.klappentext} aria-label="{buch.titel}: {t.klappentext}"><span lang="de">{buch.titel}</span> <span class="info"><Zeichen name="info" /></span></button></h2>
      <Klappentext bind:this={klappentext} {buch} {t} />
    {:else}<h2 lang="de">{buch.titel}</h2>{/if}
    <p class="satz">{buch.satz}</p>
    {#if buch.ausgabe}
      <p class="seiten" role={kennungen.length ? "status" : undefined}>{#if ladestand}<span class="stand">{ladestand}</span>{:else}{buch.ausgabe.auflage ? `${t.auflage(buch.ausgabe.auflage)}, ` : ""}<span class="zahl">{buch.ausgabe.seiten}</span> {t.seiten}{/if}</p>
      {#if buch.probe}<div class="probe"><Ladetaste datei={buch.probe} dateiname="{buch.kennung}-leseprobe.pdf" symbol="lesen" text={t.leseprobe} {t} /></div>{/if}
      <div class={["tasten", { drei: buch.begleitmaterial || buch.teile, formate: buch.ausgabe.epub, darunter: buch.probe }]}>
        {#if buch.ausgabe.epub}
          <Ladetaste text="PDF" datei={buch.ausgabe.pdf} dateiname="{buch.kennung}.pdf" {t} />
          <Ladetaste text="EPUB" datei={buch.ausgabe.epub} dateiname="{buch.kennung}.epub" {t} />
        {:else if "ziel" in buch.ausgabe.pdf}
          <Taste symbol="lesen" text={t.lesen} ziel={buch.ausgabe.pdf.ziel} />
          <Taste nurSymbol symbol="laden" text={t.laden} ziel={buch.ausgabe.pdf.ziel} datei />
        {:else}
          <Ladetaste text="PDF" datei={buch.ausgabe.pdf} dateiname="{buch.kennung}.pdf" {t} />
        {/if}
        {#if buch.begleitmaterial}<Taste nurSymbol symbol="ordner" text={t.begleitmaterial} ziel={buch.begleitmaterial} />{/if}
        {#if buch.teile}<Buchteile titel={buch.titel} teile={buch.teile} {t} />{/if}
      </div>
    {:else}
      <p class="seiten">{t.inArbeit}</p>
    {/if}
  </div>
</Glas>

<style>
  :global(.buch) { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 1.1rem; height: 100%; min-width: 0; padding: 0.9rem; }
  .worte { container-type: inline-size; display: flex; flex-direction: column; min-width: 0; }
  h2 { font-size: 1.25rem; hyphens: manual; }
  .auf { padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
  .einband-taste { display: block; align-self: start; width: 100%; min-width: 0; }
  .info { color: var(--text-leise); font-size: 0.75em; }
  .auf:hover .info, .auf:focus-visible .info { color: var(--text); }
  .satz, .seiten { margin-top: 0.35rem; color: var(--text-leise); font-size: 1rem; line-height: 1.4; }
  .zahl { font-family: var(--schrift-zahl); font-size: 0.9em; }
  .tasten { display: flex; gap: 0.6rem; margin-top: auto; padding-top: 0.9rem; }
  .tasten > :global(:first-child) { flex: 1; min-width: 0; max-width: 14rem; }
  .stand { font-variant-numeric: tabular-nums; }
  .probe { display: grid; margin-top: auto; padding-top: 0.9rem; max-width: 18.6rem; }
  .darunter { margin-top: 0; padding-top: 0.6rem; }

  /* Zwei Formate: beide Tasten gleich breit. In schmalen Karten ohne Symbol, in sehr schmalen rückt der Ordner darunter */
  .formate > :global(:nth-child(-n + 2)) { flex: 1 1 3.4rem; min-width: 0; max-width: 9rem; padding-inline: 0.5rem; }
  @container (max-width: 17rem) {
    .formate { flex-wrap: wrap; gap: 0.35rem; }
    .formate > :global(:nth-child(-n + 2)) { padding-inline: 0; }
    .formate > :global(:nth-child(-n + 2) > svg) { display: none; }
  }

  /* Schmale Karten: ohne Satz, und mit drei Tasten verliert die breite ihr Symbol */
  @media (max-width: 69.99rem) {
    :global(.buch:not(.breit)) .satz, :global(.buch:not(.breit)) .drei:not(.formate) > :global(:first-child > svg) { display: none; }
    :global(.buch:not(.breit)) .drei:not(.formate) > :global(:first-child) { padding-inline: 0.25rem; }
  }
  @media (max-width: 47.99rem) {
    .satz, .drei:not(.formate) > :global(:first-child > svg) { display: none; }
    .drei:not(.formate) > :global(:first-child) { padding-inline: 0.25rem; }
  }
  @media (min-width: 70rem) {
    :global(.buch) { grid-template-columns: 10rem minmax(0, 1fr); gap: 1.5rem; padding: 1.4rem; }
    h2 { font-size: 1.35rem; }
  }
  /* Regal: Titelbild oben, Text darunter; das erste Buch liegt breit */
  @media (min-width: 92rem) {
    :global(.buch:not(.breit)) { grid-template: auto 1fr / minmax(0, 1fr); gap: 1.25rem; }
    :global(.buch:not(.breit) > .einband), :global(.buch:not(.breit)) > .einband-taste { width: 13rem; max-width: 100%; justify-self: center; }
    :global(.buch.breit) { grid-template-columns: minmax(0, 16.5rem) minmax(13rem, 1fr); gap: 2rem; padding: 1.75rem; }
    :global(.buch.breit) h2 { font-size: 2.1rem; }
    :global(.buch.breit) .satz { margin-top: 0.6rem; font-size: 1.125rem; }
    .tasten > :global(:first-child) { padding-inline: 0.5rem; }
  }
</style>
