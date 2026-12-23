<script lang="ts">
  import { HOCHFORMAT } from "../lib/bilder/laden";
  import { BREITEN, groesste, srcset, type Szenenbild } from "../lib/bilder/modell";

  /** Motiv, füllt seine Fläche. Im Hochformat kommt der eigene Ausschnitt. Schmückend, deshalb ohne Beschreibung. */
  interface Props {
    bilder: Szenenbild;
    /** sofort laden, für den Hintergrund einer Seite */
    sofort?: boolean;
  }
  let { bilder, sofort = false }: Props = $props();
  const rueckfall = $derived(groesste(bilder.motiv));
</script>

<picture>
  <source media={HOCHFORMAT} srcset={srcset(bilder.hoch)} sizes={BREITEN.szene} />
  <img srcset={srcset(bilder.motiv)} sizes={BREITEN.szene} src={rueckfall.quelle} width={rueckfall.breite} height={rueckfall.hoehe}
    alt="" loading={sofort ? "eager" : "lazy"} fetchpriority={sofort ? "high" : "auto"} decoding={sofort ? "sync" : "async"} />
</picture>

<style>
  picture { display: contents; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
