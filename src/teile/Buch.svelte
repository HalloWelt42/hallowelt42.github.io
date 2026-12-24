<script lang="ts">
  import type { Buchkarte } from "../lib/ansichten";
  import { BREITEN, groesste, srcset } from "../lib/bilder/modell";
  import type { Texte } from "../lib/sprache/texte";
  import Glas from "./Glas.svelte";
  import Buchteile from "./Buchteile.svelte";
  import Taste from "./Taste.svelte";

  /** Ein Buch im Regal mit Titelbild, Lesen und Herunterladen. Gibt es auch ein EPUB, lädt je eine Taste das Format. Ein Buch in Arbeit hat noch keine Tasten. */
  interface Props {
    buch: Buchkarte;
    t: Texte;
    /** doppelt breit, das Titelbild steht neben dem Text */
    breit?: boolean;
  }
  let { buch, t, breit = false }: Props = $props();
  const titelbild = $derived(groesste(buch.bild));
</script>

<Glas als="article" class={["buch", { breit }]}>
  <div class="einband"><img src={titelbild.quelle} srcset={srcset(buch.bild)} sizes={BREITEN.buch} width={titelbild.breite} height={titelbild.hoehe} alt="" loading="lazy" decoding="async" /></div>
  <div class="worte">
    <h2 lang="de">{buch.titel}</h2>
    <p class="satz">{buch.satz}</p>
    {#if buch.ausgabe}
      <p class="seiten">{buch.ausgabe.auflage ? `${t.auflage(buch.ausgabe.auflage)}, ` : ""}<span class="zahl">{buch.ausgabe.seiten}</span> {t.seiten}</p>
      <div class={["tasten", { drei: buch.begleitmaterial || buch.teile, formate: buch.ausgabe.epub }]}>
        {#if buch.ausgabe.epub}
          <Taste symbol="laden" text="PDF" ziel={buch.ausgabe.pdf} datei />
          <Taste symbol="laden" text="EPUB" ziel={buch.ausgabe.epub} datei />
        {:else}
          <Taste symbol="lesen" text={t.lesen} ziel={buch.ausgabe.pdf} />
          <Taste nurSymbol symbol="laden" text={t.laden} ziel={buch.ausgabe.pdf} datei />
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
  .einband { position: relative; align-self: start; width: 100%; aspect-ratio: 0.707; overflow: hidden; border-radius: 2px 4px 4px 2px; box-shadow: var(--buch-schatten); }
  .einband::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--buch-ruecken); }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .worte { container-type: inline-size; display: flex; flex-direction: column; min-width: 0; }
  h2 { font-size: 1.25rem; hyphens: manual; }
  .satz, .seiten { margin-top: 0.35rem; color: var(--text-leise); font-size: 1rem; line-height: 1.4; }
  .zahl { font-family: var(--schrift-zahl); font-size: 0.9em; }
  .tasten { display: flex; gap: 0.6rem; margin-top: auto; padding-top: 0.9rem; }
  .tasten > :global(:first-child) { flex: 1; min-width: 0; max-width: 14rem; }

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
    :global(.buch:not(.breit)) .einband { width: 13rem; max-width: 100%; justify-self: center; }
    :global(.buch.breit) { grid-template-columns: minmax(0, 16.5rem) minmax(13rem, 1fr); gap: 2rem; padding: 1.75rem; }
    :global(.buch.breit) h2 { font-size: 2.1rem; }
    :global(.buch.breit) .satz { margin-top: 0.6rem; font-size: 1.125rem; }
    .tasten > :global(:first-child) { padding-inline: 0.5rem; }
  }
</style>
