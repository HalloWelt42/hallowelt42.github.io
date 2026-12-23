<script lang="ts">
  import { groesste, srcset, type Projektbilder } from "../lib/bilder/modell";

  /** Motiv eines Projekts, füllt seine Fläche. Im Hochformat kommt der eigene Ausschnitt. Schmückend, deshalb ohne Beschreibung. */
  interface Props {
    bilder: Pick<Projektbilder, "motiv" | "hoch">;
    /** Breite in der Seite, damit der Browser die passende Größe holt */
    breite?: string;
    /** sofort laden, nur für das erste Motiv */
    sofort?: boolean;
  }
  let { bilder, breite = "100vw", sofort = false }: Props = $props();
  const rueckfall = $derived(groesste(bilder.motiv));
</script>

<picture>
  <source media="(orientation: portrait)" srcset={srcset(bilder.hoch)} sizes={breite} />
  <img srcset={srcset(bilder.motiv)} sizes={breite} src={rueckfall.quelle} width={rueckfall.breite} height={rueckfall.hoehe}
    alt="" loading={sofort ? "eager" : "lazy"} fetchpriority={sofort ? "high" : "auto"} decoding="async" />
</picture>

<style>
  picture { display: contents; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
