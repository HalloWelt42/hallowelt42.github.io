<script lang="ts">
  import { prefersReducedMotion } from "svelte/motion";
  import { MediaQuery } from "svelte/reactivity";
  import { szeneLaden } from "../lib/bilder/laden";
  import { mattscheibe } from "../lib/bilder/mattscheibe.svelte";
  import type { Szenenbild } from "../lib/bilder/modell";
  import type { Rechteck, Spiel } from "../lib/effekte/modell";
  import Motiv from "./Motiv.svelte";
  import Szenenspiel from "./Szenenspiel.svelte";

  /** Fester Hintergrund einer Seite. Ein neues Bild blendet erst über, wenn es fertig geladen ist. */
  interface Props {
    bild: Szenenbild;
    /** Dunkler Schleier: "schau" lässt das Motiv wirken, "lesen" nimmt es für Seiten mit viel Inhalt zurück */
    schleier: "schau" | "lesen";
    /** Bewegung im Motiv; "frei" nennt die Fläche ohne Glas. Dazu folgt das Motiv leicht dem Zeiger. */
    bewegung?: { readonly spiel: Spiel; readonly frei: () => Rechteck };
  }
  let { bild, schleier, bewegung }: Props = $props();

  // svelte-ignore state_referenced_locally
  let gezeigt = $state.raw({ bild, bewegung });

  $effect(() => {
    const neu = { bild, bewegung };
    let gilt = true;
    void szeneLaden(neu.bild).then(() => {
      if (gilt) gezeigt = neu;
    });
    return () => {
      gilt = false;
    };
  });

  const DAUER = 600;
  const weich = (_: Element) => ({ duration: prefersReducedMotion.current ? 0 : DAUER, css: (t: number) => `opacity: ${t}` });
  // Das alte Bild bleibt voll stehen, bis das neue es verdeckt; sonst schiene in der Mitte der Grund durch
  const stehen = (_: Element) => ({ duration: DAUER });

  const zeiger = new MediaQuery("(hover: hover) and (pointer: fine)", false);
  const wandert = $derived(bewegung !== undefined && zeiger.current && !prefersReducedMotion.current);
  /** Abstand des Zeigers von der Mitte des Fensters, -1 bis 1 */
  let abstand = $state.raw({ x: 0, y: 0 });
  function folgen(e: PointerEvent) {
    if (wandert) abstand = { x: (2 * e.clientX) / innerWidth - 1, y: (2 * e.clientY) / innerHeight - 1 };
  }

  let ebene = $state.raw<HTMLElement>();
  const motivflaeche = () => {
    const lage = ebene?.querySelector<HTMLElement>(".lage");
    return { breite: lage?.offsetWidth ?? 0, hoehe: lage?.offsetHeight ?? 0 };
  };

  /** Im Hochformat am Telefon läuft das Motiv nach unten aus, dort bleibt das Glas beim Filter */
  const auslaufend = new MediaQuery("(max-width: 47.99rem) and (orientation: portrait)", true);
  const ruht = $derived(schleier === "lesen" && !bewegung && !auslaufend.current);
  let fenster = $state({ breite: 0, hoehe: 0 });
  /** Zählt mit, weil der Browser beim Drehen des Geräts ein anderes Bild nachlädt */
  let geladen = $state(0);
  const ich = {};
  $effect(() => {
    void [gezeigt, geladen, fenster.breite, fenster.hoehe];
    // Beim Überblenden steht das neue Motiv hinter dem alten im Dokument
    const motiv = [...(ebene?.querySelectorAll<HTMLImageElement>(".lage img") ?? [])].at(-1);
    if (ruht && motiv) void mattscheibe.rechnen(ich, motiv);
    else mattscheibe.loesen(ich);
  });
  $effect(() => () => mattscheibe.loesen(ich));
</script>

<svelte:window onpointermove={folgen} bind:innerWidth={fenster.breite} bind:innerHeight={fenster.hoehe} />

<div class={["szene", schleier]}>
  <div class={["ebene", { wandert }]} bind:this={ebene} style:--x={abstand.x} style:--y={abstand.y} onloadcapture={() => geladen++}>
    {#key gezeigt.bild.motiv[0].quelle}
      <div class="lage" in:weich out:stehen><Motiv bilder={gezeigt.bild} sofort /></div>
    {/key}
    <div class="schleier"></div>
    {#if ebene && gezeigt.bewegung && !prefersReducedMotion.current}<Szenenspiel bild={gezeigt.bild} {...gezeigt.bewegung} {motivflaeche} />{/if}
  </div>
</div>

<style>
  .szene { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: var(--grund); }
  .ebene, .lage { position: absolute; inset: 0; }
  /* Etwas größer als das Fenster, damit beim Mitwandern kein Rand auftaucht */
  .wandert { scale: 1.03; translate: calc(var(--x) * -1.1%) calc(var(--y) * -1.1%); transition: translate 0.9s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .schleier { position: absolute; inset: -2%; background: var(--schleier); }
  .schau { --schleier: var(--schleier-schau); }
  .lesen { --schleier: var(--schleier-lesen); }

  /* Telefon: Das Motiv steht oben in voller Breite und läuft nach unten aus. So bleibt es über der Tafel ganz zu sehen. */
  @media (max-width: 47.99rem) and (orientation: portrait) {
    .lage { bottom: auto; height: min(100%, 177.8vw); mask-image: linear-gradient(#000 72%, transparent); }
    .schau { --schleier: var(--schleier-schau-hoch); }
  }
</style>
