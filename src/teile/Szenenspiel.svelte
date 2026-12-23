<script lang="ts">
  import { onMount } from "svelte";
  import { HOCHFORMAT } from "../lib/bilder/laden";
  import type { Szenenbild } from "../lib/bilder/modell";
  import { bildort } from "../lib/effekte/bildort";
  import { Leinwand } from "../lib/effekte/leinwand";
  import { leistung } from "../lib/effekte/leistung.svelte";
  import type { Quelle, Rechteck, Spiel } from "../lib/effekte/modell";
  import { Welt, type Ort } from "../lib/effekte/welt";

  /** Leise Bewegung über dem Motiv. Sie bleibt in der freien Fläche, damit das Glas daneben nicht ständig neu gerechnet wird. */
  interface Props {
    bild: Szenenbild;
    spiel: Spiel;
    /** Maße der Fläche, die das Motiv füllt */
    motivflaeche: () => Pick<Rechteck, "breite" | "hoehe">;
    /** Fläche ohne Glas, in Bildpunkten des Fensters */
    frei: () => Rechteck;
  }
  let { bild, spiel, motivflaeche, frei }: Props = $props();

  const HOECHSTENS = 220;
  const RAND = 36;
  const VERSUCHE = 8;

  let canvas: HTMLCanvasElement;
  let platz = $state.raw<Rechteck>({ x: 0, y: 0, breite: 0, hoehe: 0 });
  const welt = new Welt(HOECHSTENS);

  const aus = ([von, bis]: readonly [number, number]) => von + Math.random() * (bis - von);

  /** Sucht eine Stelle der Quelle, die in der freien Fläche liegt. Gibt es keine, bleibt das Teilchen unsichtbar daneben. */
  function stelle(quelle: Quelle): Ort {
    const umrechnen = bildort(bild, matchMedia(HOCHFORMAT).matches, motivflaeche());
    let ort: Ort = [-1, -1];
    for (let i = 0; i < VERSUCHE; i++) {
      const [u, v] = "punkte" in quelle ? (quelle.punkte[Math.floor(Math.random() * quelle.punkte.length)] ?? [0, 0]) : [aus(quelle.x), aus(quelle.y)];
      const [x, y] = umrechnen(u, v);
      ort = [x - platz.x, y - platz.y];
      if (ort[0] > 0 && ort[1] > -RAND && ort[0] < platz.breite && ort[1] < platz.hoehe) return ort;
    }
    return ort;
  }

  let bisEreignis = 1;
  function ereignis(vergangen: number) {
    const e = spiel.ereignis;
    if (!e || leistung.sparsam || (bisEreignis -= vergangen) > 0) return;
    bisEreignis = aus(e.alle);
    welt.zuenden(e.arten[Math.floor(Math.random() * e.arten.length)] ?? e.arten[0], stelle(e.quelle));
  }

  let leinwand: Leinwand | undefined = $state.raw();
  const messen = () => {
    platz = frei();
    leinwand?.groesse(platz.breite, platz.hoehe);
  };

  onMount(() => {
    const neu = new Leinwand(canvas, welt, {
      rand: RAND,
      vorBild(vergangen) {
        leistung.bild(vergangen);
        ereignis(vergangen);
      },
    });
    leinwand = neu;
    messen();
    void document.fonts.ready.then(messen);
    neu.starten();
    return () => neu.anhalten();
  });

  $effect(() => {
    if (!leinwand || !platz.breite) return;
    const anteil = leistung.sparsam ? 0.5 : 1;
    for (const { quelle, art } of spiel.stroeme) welt.stroemen(art, () => stelle(quelle), anteil);
    return () => welt.loslassen();
  });
</script>

<svelte:window onresize={messen} />
<canvas bind:this={canvas} aria-hidden="true" style:left="{platz.x}px" style:top="{platz.y}px" style:width="{platz.breite}px" style:height="{platz.hoehe}px"></canvas>

<style>
  canvas { position: absolute; pointer-events: none; }
</style>
