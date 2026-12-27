<script lang="ts">
  import type { Datei } from "../lib/ansichten";
  import { druecken, laeuft, prozent, stand } from "../lib/laden/ablauf.svelte";
  import type { Texte } from "../lib/sprache/texte";
  import type { Symbolname } from "../lib/symbole";
  import Taste from "./Taste.svelte";

  /** Lädt eine Datei: aus der Seite selbst als Link, sonst über ihre Kennung mit Fortschritt auf der Kappe. */
  interface Props {
    datei: Datei;
    dateiname: string;
    text: string;
    symbol?: Symbolname;
    nurSymbol?: boolean;
    t: Texte;
  }
  let { datei, dateiname, text, symbol = "laden", nurSymbol = false, t }: Props = $props();
  const s = $derived("kennung" in datei ? stand(datei.kennung) : undefined);
</script>

{#if "ziel" in datei}
  <Taste {symbol} {text} {nurSymbol} ziel={datei.ziel} datei />
{:else if s?.art === "wartet"}
  <Taste symbol="uhr" nurSymbol text="{text}: {t.wartet}, {t.abbrechen}" klick={() => druecken(datei.kennung, dateiname)} />
{:else if laeuft(s)}
  <Taste kurz="{prozent(s)} %" text="{text}: {t.abbrechen}" klick={() => druecken(datei.kennung, dateiname)} />
{:else}
  <Taste symbol={s?.art === "fertig" ? "haken" : symbol} {text} {nurSymbol} klick={() => druecken(datei.kennung, dateiname)} />
{/if}
