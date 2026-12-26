<script lang="ts">
  import type { Wurf } from "../lib/effekte/modell";
  import { wurfBeimKlick } from "../lib/effekte/werfen";
  import { tastenklang } from "../lib/klang/tastenklang";
  import type { Symbolname } from "../lib/symbole";
  import Tasse from "./Tasse.svelte";
  import Zeichen from "./Zeichen.svelte";
  import Umlauf from "./Umlauf.svelte";

  /** Metallkappe. Mit "ziel" ein Link, sonst ein Knopf. Je Ansicht gibt es höchstens eine Haupttaste. */
  interface Props {
    text: string;
    symbol?: Symbolname;
    /** zeigt nur das Symbol, der Text bleibt für Vorleseprogramme und als Hinweis */
    nurSymbol?: boolean;
    /** steht statt des Textes auf der Kappe, der volle Text bleibt als Hinweis */
    kurz?: string;
    /** Symbol über dem Text, für die Leiste am Telefon */
    gestapelt?: boolean;
    haupt?: boolean;
    /** orange Taste mit der Kaffeetasse */
    kaffee?: boolean;
    /** gewählt in einer Reihe von Tasten; ohne Angabe ist die Taste keine Wahl */
    gewaehlt?: boolean;
    ziel?: string;
    /** Sprache der Seite, zu der ein Link führt, wenn sie von dieser abweicht */
    zielsprache?: string;
    /** Der Link lädt eine Datei herunter */
    datei?: boolean;
    klick?: (ereignis: MouseEvent) => void;
    /** Effekt beim Klick, passend zum Projekt der Taste */
    wurf?: Wurf;
  }
  let { text, symbol, nurSymbol = false, kurz, gestapelt = false, haupt = false, kaffee = false, gewaehlt, ziel, zielsprache, datei = false, klick, wurf }: Props = $props();

  const klassen = $derived(["taste", { haupt, kaffee, gewaehlt, gestapelt, "nur-symbol": nurSymbol || kaffee || kurz !== undefined }]);
  const name = $derived(nurSymbol || kaffee || kurz !== undefined ? text : undefined);
  /** Fremde Seiten und Dateien gehören nicht zum Bau und nicht in die Vorschau des Links */
  const auswaerts = $derived(ziel !== undefined && (datei || /^https?:|\.pdf$/.test(ziel)));

  function gedrueckt(ereignis: MouseEvent) {
    klick?.(ereignis);
    if (wurf) wurfBeimKlick(wurf, ereignis);
  }
</script>

{#snippet inhalt()}
  <Umlauf />
  {#if symbol}<Zeichen name={symbol} />{/if}
  {#if kaffee}<Tasse />{:else if !nurSymbol}<span class="text">{kurz ?? text}</span>{/if}
{/snippet}

{#if ziel !== undefined}
  <a class={klassen} href={ziel} rel={auswaerts ? "external" : undefined} hreflang={zielsprache} download={datei ? "" : undefined} onclick={gedrueckt} {@attach tastenklang}
    title={name} aria-label={name} aria-current={gewaehlt ? "page" : undefined}>{@render inhalt()}</a>
{:else}
  <button type="button" class={klassen} onclick={gedrueckt} {@attach tastenklang} title={name} aria-label={name} aria-pressed={gewaehlt}>{@render inhalt()}</button>
{/if}

<style>
  .taste {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    min-height: 3rem;
    margin: 0;
    padding: 0.5rem 1.25rem;
    border: 0;
    border-radius: var(--rundung-klein);
    background: var(--kappe), var(--flaeche);
    box-shadow: var(--kappe-schatten);
    color: var(--kappe-schrift);
    font: 600 1.0625rem/1.2 var(--schrift);
    text-decoration: none;
    text-align: center;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition: translate 0.12s, box-shadow 0.12s, background-color 0.2s, color 0.2s;
    --flaeche: var(--kappe-farbe);
    --umlauf-tempo: var(--umlauf-zeit);
  }
  .taste > :global(svg), .text { position: relative; }
  .nur-symbol { padding: 0; width: 3rem; flex: none; }
  .gestapelt { flex-direction: column; gap: 0.2rem; min-width: 0; min-height: 3.625rem; padding: 0.6rem 0.25rem 0.35rem; font-size: 0.9375rem; }

  .haupt {
    background: var(--haupt), var(--flaeche);
    box-shadow: var(--haupt-schatten);
    color: var(--haupt-schrift);
    --flaeche: var(--haupt-farbe);
    --umlauf-tempo: var(--umlauf-zeit-dauer);
    --umlauf-an: 1;
    --umlauf-lauf: running;
  }

  .kaffee { background: var(--kaffee), var(--flaeche); box-shadow: var(--haupt-schatten); color: #fff; --flaeche: var(--kaffee-farbe); }

  /* Gewählt: hellere Fläche und das kleine Tastenlicht in der Kappe */
  .gewaehlt { --flaeche: var(--kappe-gewaehlt); color: var(--text); }
  .gewaehlt > :global(svg) { color: var(--akzent); }
  .gewaehlt::before {
    content: "";
    position: absolute;
    top: 4px;
    left: 50%;
    width: 18px;
    height: 3px;
    margin-left: -9px;
    border-radius: 1px;
    background: var(--licht);
  }

  @media (hover: hover) {
    .taste:hover { --umlauf-an: 1; --umlauf-lauf: running; }
    .kaffee:hover { --flaeche: var(--kaffee-hell); }
  }
  /* Tastaturwahl: Fläche und Schrift werden heller, dazu läuft das Licht */
  .taste:focus-visible { outline: none; --flaeche: var(--kappe-hell); color: #fff; --umlauf-an: 1; --umlauf-lauf: running; }
  .haupt:focus-visible { --flaeche: var(--haupt-hell); color: #000; }
  .kaffee:focus-visible { --flaeche: var(--kaffee-hell); }
  .taste:active { translate: 0 2px; box-shadow: var(--kappe-gedrueckt); }
  @media (forced-colors: active) { .taste:focus-visible { outline: 2px solid; } }
</style>
