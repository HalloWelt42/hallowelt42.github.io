<script lang="ts">
  import { page } from "$app/state";
  import { groesste, type Szenenbild } from "../lib/bilder/modell";
  import { DOMAIN } from "../lib/domain";
  import { spracheVon, uebersetzt } from "../lib/sprache/adressen";
  import { SPRACHEN, VORGABE } from "../lib/sprache/sprachen";

  /** Titel und Angaben für Suchmaschinen und für die Vorschau beim Teilen. */
  interface Props {
    titel: string;
    beschreibung: string;
    szene: Szenenbild;
  }
  let { titel, beschreibung, szene }: Props = $props();
  const pfad = $derived(page.url.pathname);
  const adresse = $derived(DOMAIN + pfad);
  const bild = $derived(groesste(szene.motiv));
</script>

<svelte:head>
  <title>{titel}</title>
  <meta name="description" content={beschreibung} />
  <link rel="canonical" href={adresse} />
  {#each SPRACHEN as sprache (sprache)}<link rel="alternate" hreflang={sprache} href={DOMAIN + uebersetzt(pfad, sprache)} />{/each}
  <link rel="alternate" hreflang="x-default" href={DOMAIN + uebersetzt(pfad, VORGABE)} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="HalloWelt42" />
  <meta property="og:locale" content={spracheVon(pfad) === "de" ? "de_DE" : "en_GB"} />
  <meta property="og:title" content={titel} />
  <meta property="og:description" content={beschreibung} />
  <meta property="og:url" content={adresse} />
  <meta property="og:image" content={DOMAIN + bild.quelle} />
  <meta property="og:image:width" content={String(bild.breite)} />
  <meta property="og:image:height" content={String(bild.hoehe)} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
