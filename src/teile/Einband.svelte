<script lang="ts">
  import { BREITEN, groesste, srcset, type Bild } from "../lib/bilder/modell";
  import { buchdicke } from "../lib/buchdicke";

  /**
   * Ein Titelbild als gebundenes Buch: Rücken und Knick links, rechts und unten der Seitenblock, dicker mit der Seitenzahl.
   * Alle Maße hängen an der Breite des Platzes (cqi), das Buch sieht deshalb in jeder Größe gleich aus.
   */
  interface Props {
    bild: Bild;
    seiten?: number | undefined;
  }
  let { bild, seiten }: Props = $props();
  const titelbild = $derived(groesste(bild));
</script>

<div class="einband">
  <div class="buchkoerper" style:--dicke={buchdicke(seiten)} style:--decke={`url("${bild[0].quelle}")`}>
    <span class="kante unten" aria-hidden="true"></span>
    <span class="kante rechts" aria-hidden="true"></span>
    <div class="titel"><img src={titelbild.quelle} srcset={srcset(bild)} sizes={BREITEN.buch} width={titelbild.breite} height={titelbild.hoehe} alt="" loading="lazy" decoding="async" /></div>
  </div>
</div>

<style>
  .einband { align-self: start; width: 100%; min-width: 0; container-type: inline-size; }
  /* Der Seitenblock wächst nach rechts (--tiefe) und nach unten (--stufe); sein Platz ist für jedes Buch gleich frei */
  .buchkoerper {
    --tiefe: calc((1 + 9 * var(--dicke)) * 1cqi);
    --stufe: calc(var(--tiefe) * 0.62);
    position: relative; width: 90cqi; margin-bottom: 6.2cqi; aspect-ratio: 0.707;
    box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.45), calc(var(--tiefe) * 0.9) calc(var(--stufe) + 0.9rem) 1.4rem -0.4rem rgb(0 0 0 / 0.8);
  }
  .titel { position: absolute; inset: 0; overflow: hidden; border-radius: 2px 0 0 1px; }
  .titel::after { content: ""; position: absolute; inset: 0; background: var(--buch-falz), var(--buch-licht); }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }

  /* Zwei schräge Flächen: außen der Einband in den Farben des Titelbilds, dazwischen das Papier */
  .kante { position: absolute; transform-origin: 0 0; }
  .kante::after { content: ""; position: absolute; }
  .rechts { top: 0; left: 100%; width: var(--tiefe); height: 100%; background: var(--buch-kante), var(--decke) 100% 0 / 6000% 100%; transform: skewY(31.8deg); }
  .rechts::after { inset: 0 1.3px 0 1.2px; background: linear-gradient(90deg, rgb(0 0 0 / 0.42), rgb(0 0 0 / 0.1) 55%, rgb(0 0 0 / 0.22)), var(--buch-papier); }
  .unten { top: 100%; left: 0; width: 100%; height: var(--stufe); background: var(--buch-kante), var(--decke) 0 100% / 100% 6000%; transform: skewX(58.2deg); }
  .unten::after { inset: 1px 0 1.2px 3px; background: linear-gradient(rgb(0 0 0 / 0.62), rgb(0 0 0 / 0.4)), var(--buch-papier); }
</style>
