<script lang="ts">
  import { klang } from "../lib/klang/klang.svelte";
  import type { Symbolname } from "../lib/symbole";
  import Symbol from "./Symbol.svelte";
  import Umlauf from "./Umlauf.svelte";

  /** Metallkappe. Mit "ziel" ein Link, sonst ein Knopf. Je Ansicht gibt es höchstens eine Haupttaste. */
  interface Props {
    text: string;
    symbol?: Symbolname;
    /** zeigt nur das Symbol, der Text bleibt für Vorleseprogramme und als Hinweis */
    nurSymbol?: boolean;
    haupt?: boolean;
    /** gewählt in einer Reihe von Tasten; ohne Angabe ist die Taste keine Wahl */
    gewaehlt?: boolean;
    ziel?: string;
    klick?: (ereignis: MouseEvent) => void;
  }
  let { text, symbol, nurSymbol = false, haupt = false, gewaehlt, ziel, klick }: Props = $props();

  const klassen = $derived(["taste", { haupt, gewaehlt, "nur-symbol": nurSymbol }]);
  const name = $derived(nurSymbol ? text : undefined);

  // Beim Tippen meldet der Finger ebenfalls "darüber"; den Klang dafür gibt es nur mit der Maus
  const darueber = (e: PointerEvent) => e.pointerType === "mouse" && klang.spielen("raste");
  const gedrueckt = (e: MouseEvent) => {
    klang.spielen("tastendruck");
    klick?.(e);
  };
</script>

{#snippet inhalt()}
  <Umlauf />
  {#if symbol}<Symbol name={symbol} />{/if}
  {#if !nurSymbol}<span class="text">{text}</span>{/if}
{/snippet}

{#if ziel !== undefined}
  <a class={klassen} href={ziel} onpointerenter={darueber} onclick={gedrueckt} title={name} aria-label={name} aria-current={gewaehlt ? "page" : undefined}>{@render inhalt()}</a>
{:else}
  <button type="button" class={klassen} onpointerenter={darueber} onclick={gedrueckt} title={name} aria-label={name} aria-pressed={gewaehlt}>{@render inhalt()}</button>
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
  .nur-symbol { padding: 0; width: 3rem; }

  .haupt {
    background: var(--haupt), var(--flaeche);
    box-shadow: var(--haupt-schatten);
    color: var(--haupt-schrift);
    --flaeche: var(--haupt-farbe);
    --umlauf-tempo: var(--umlauf-zeit-dauer);
    --umlauf-an: 1;
    --umlauf-lauf: running;
  }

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
  }
  /* Tastaturwahl: Fläche und Schrift werden heller, dazu läuft das Licht */
  .taste:focus-visible { outline: none; --flaeche: var(--kappe-hell); color: #fff; --umlauf-an: 1; --umlauf-lauf: running; }
  .haupt:focus-visible { --flaeche: var(--haupt-hell); color: #000; }
  .taste:active { translate: 0 2px; box-shadow: var(--kappe-gedrueckt); }
  @media (forced-colors: active) { .taste:focus-visible { outline: 2px solid; } }
</style>
