<script lang="ts">
  import { groesste, srcset, type Bild } from "../lib/bilder/modell";

  /** Rahmen für Bilder, wie ein eingelassener Bildschirm. Das Seitenverhältnis steht fest, bevor das Bild da ist. */
  interface Props {
    bild: Bild;
    alt: string;
    /** Breite in der Seite (sizes), siehe BREITEN */
    breite: string;
    /** schmaler Rand für Kacheln und Leisten */
    schmal?: boolean;
    /** sofort laden, nur für das wichtigste Bild einer Seite */
    sofort?: boolean;
  }
  let { bild, alt, breite, schmal = false, sofort = false }: Props = $props();
  const voll = $derived(groesste(bild));
</script>

<div class={["schirm", { schmal }]}>
  <img src={voll.quelle} srcset={srcset(bild)} sizes={breite} width={voll.breite} height={voll.hoehe} {alt} loading={sofort ? "eager" : "lazy"} decoding="async" />
</div>

<style>
  .schirm { position: relative; overflow: hidden; aspect-ratio: 16 / 10; border-radius: var(--rundung-klein); background: #07090b; box-shadow: var(--schirm-rahmen); }
  .schmal { box-shadow: var(--schirm-rahmen-schmal); }
  img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .schirm::after { content: ""; position: absolute; inset: 0; background: var(--schirm-glanz); pointer-events: none; }
</style>
