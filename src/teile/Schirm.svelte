<script lang="ts">
  /** Rahmen für Bilder, wie ein eingelassener Bildschirm. Das Seitenverhältnis steht fest, bevor das Bild da ist. */
  interface Props {
    quelle: string;
    /** weitere Größen desselben Bilds für srcset, dazu die Breite in der Seite */
    groessen?: string;
    breite?: string;
    alt: string;
    verhaeltnis?: string;
    /** schmaler Rand für Kacheln */
    schmal?: boolean;
    /** sofort laden, nur für das erste Bild einer Seite */
    sofort?: boolean;
  }
  let { quelle, groessen, breite, alt, verhaeltnis = "16 / 10", schmal = false, sofort = false }: Props = $props();
</script>

<div class={["schirm", { schmal }]} style:aspect-ratio={verhaeltnis}>
  <img src={quelle} srcset={groessen} sizes={breite} {alt} loading={sofort ? "eager" : "lazy"} decoding="async" />
</div>

<style>
  .schirm { position: relative; overflow: hidden; border-radius: var(--rundung-klein); background: #07090b; box-shadow: var(--schirm-rahmen); }
  .schmal { box-shadow: var(--schirm-rahmen-schmal); }
  img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .schirm::after { content: ""; position: absolute; inset: 0; background: var(--schirm-glanz); pointer-events: none; }
</style>
