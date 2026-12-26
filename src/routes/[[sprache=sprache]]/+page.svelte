<script lang="ts">
  import { onMount } from "svelte";
  import { replaceState } from "$app/navigation";
  import { page } from "$app/state";
  import { HANDLUNGSSYMBOL } from "../../lib/bereiche";
  import type { Rechteck } from "../../lib/effekte/modell";
  import { EFFEKTE } from "../../lib/effekte/projekte";
  import { TEXTE } from "../../lib/sprache/texte";
  import { wischen } from "../../lib/wischen";
  import Glas from "../../teile/Glas.svelte";
  import Goldstern from "../../teile/Goldstern.svelte";
  import Leiste from "../../teile/Leiste.svelte";
  import Punkte from "../../teile/Punkte.svelte";
  import Seitenkopf from "../../teile/Seitenkopf.svelte";
  import Szene from "../../teile/Szene.svelte";
  import Taste from "../../teile/Taste.svelte";
  import Teilmuenze from "../../teile/Teilmuenze.svelte";

  /** Schaufenster: Das gewählte Projekt füllt den Bildschirm. Gewechselt wird nur von Hand, die Wahl steht in der Adresse. */
  let { data } = $props();
  const t = $derived(TEXTE[data.sprache]);
  let stelle = $state(0);
  const projekt = $derived(data.projekte[stelle]);
  const effekt = $derived(EFFEKTE[projekt?.kennung ?? ""]);

  const WAHL = "projekt";
  onMount(() => {
    const gemeint = page.url.searchParams.get(WAHL);
    stelle = Math.max(0, data.projekte.findIndex((p) => p.kennung === gemeint));
  });

  function waehlen(neu: number) {
    stelle = (neu + data.projekte.length) % data.projekte.length;
    const adresse = new URL(page.url.href);
    adresse.searchParams.set(WAHL, data.projekte[stelle]?.kennung ?? "");
    replaceState(adresse, page.state);
  }

  let buehne = $state.raw<HTMLElement>();
  let leistenplatz = $state.raw<HTMLElement>();
  const ABSTAND = 24;
  /** Größte Fläche ohne Glas: neben der Tafel bis zur Leiste oder, auf schmalen Bildschirmen, über der Tafel */
  function frei(): Rechteck {
    const tafel = buehne?.firstElementChild?.getBoundingClientRect() ?? new DOMRect();
    const leiste = leistenplatz?.getBoundingClientRect() ?? new DOMRect();
    const unten = leiste.height ? leiste.top : innerHeight;
    const daneben = { x: tafel.right + ABSTAND, y: 0, breite: Math.max(0, innerWidth - tafel.right - ABSTAND), hoehe: unten - ABSTAND };
    const darueber = { x: 0, y: 0, breite: innerWidth, hoehe: Math.max(0, tafel.top - ABSTAND) };
    return daneben.breite * daneben.hoehe > darueber.breite * darueber.hoehe ? daneben : darueber;
  }
  const bewegung = $derived(effekt && { spiel: effekt.spiel, frei });

  function taste(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") waehlen(stelle + 1);
    else if (e.key === "ArrowLeft") waehlen(stelle - 1);
    else return;
    e.preventDefault();
  }
</script>

<svelte:window onkeydown={taste} />

{#if projekt}
  <Seitenkopf titel={t.startTitel} beschreibung={t.startBeschreibung} szene={data.projekte[0]?.szene ?? projekt.szene} />
  <Szene bild={projekt.szene} schleier="schau" {bewegung} />
  <div class="start">
    <div class="stern-platz"><Goldstern sterne={data.sterne} {t} sprache={data.sprache} /><Teilmuenze {t} /></div>
    <div class="buehne" bind:this={buehne} {@attach wischen((richtung) => waehlen(stelle + richtung))}>
      <Glas als="section" class="tafel" aria-live="polite">
        <p class="gruppe">{projekt.gruppe.titel}</p>
        <h2>{projekt.name}</h2>
        <p class="satz">{projekt.satz}</p>
        <div class="tasten">
          <Taste haupt symbol={HANDLUNGSSYMBOL[projekt.handlung]} text={t.handlung[projekt.handlung]} ziel={projekt.ziel} wurf={effekt?.wurf} />
          <Taste symbol="info" text={t.mehr} ziel={projekt.seite} wurf={effekt?.wurf} />
        </div>
        <div class="punkte-platz"><Punkte projekte={data.projekte} {stelle} {waehlen} text={t.auswahl} /></div>
      </Glas>
    </div>
    <div class="leiste-platz" bind:this={leistenplatz}><Leiste projekte={data.projekte} {stelle} {waehlen} {t} /></div>
  </div>
{/if}

<style>
  .start { position: relative; display: grid; grid-template-rows: 1fr auto; height: 100%; gap: 1.5rem; }
  .buehne { display: grid; align-items: center; touch-action: pan-y; }
  .buehne :global(.tafel) { width: min(100%, 35rem); padding: 2.5rem; container-type: inline-size; }
  .gruppe { color: var(--akzent); font-weight: 600; }
  h2 { margin: 0.35rem 0 0.85rem; font-size: clamp(2.5rem, 14cqi, 4rem); overflow-wrap: normal; hyphens: none; }
  /* Zwei Zeilen sind immer reserviert, damit Tafel und Tasten beim Wechsel stehen bleiben */
  .satz { min-height: 2lh; font-size: 1.375rem; line-height: 1.45; }
  .tasten { display: flex; gap: 0.625rem; margin-top: 1.25rem; }
  .punkte-platz { display: none; }
  /* Rechts oben, bündig mit den Tasten im Kopf */
  .stern-platz { position: absolute; top: 0; right: 0; z-index: 1; display: grid; justify-items: end; gap: 1.1rem; }

  @media (max-width: 47.99rem) {
    .start { grid-template-rows: 1fr; }
    .buehne { align-items: end; }
    .buehne :global(.tafel) { padding: 1.35rem 1.35rem 0.4rem; }
    .gruppe { font-size: 1rem; }
    h2 { margin: 0.15rem 0 0.4rem; font-size: clamp(2rem, 13cqi, 2.6rem); }
    .satz { font-size: 1.125rem; }
    .tasten { margin-top: 1rem; }
    .tasten > :global(*) { flex: 1 1 0; padding-inline: 0.5rem; }
    .punkte-platz { display: block; margin-top: 0.35rem; }
    .leiste-platz { display: none; }
    .stern-platz { --muenze: 8.75rem; }
  }
  /* Niedriges Fenster am Telefon, auch durch die Leisten des Browsers: Die Münze steht neben dem Stern und füllt die Höhe über der Tafel */
  @media (max-width: 47.99rem) and (max-height: 45rem) {
    .stern-platz { --muenze: clamp(2.25rem, min(100svh - 32.5rem, 100vw - 15.5rem), 7.75rem); --stern-text: 7.75rem; --stern-umbruch: balance; grid-auto-flow: column; align-items: center; gap: 0.75rem; }
  }
  @media (max-width: 47.99rem) and (max-height: 37rem) { .stern-platz { --stern-text: 8.75rem; } }
  /* Telefon quer und kleine Fenster: Die Tafel reicht bis oben, der Stern bekommt eine eigene Zeile darüber */
  @media (max-height: 30rem), (min-width: 48rem) and (max-width: 63.99rem) and (max-height: 48rem) {
    .start { grid-template-rows: auto 1fr auto; }
    .stern-platz { --muenze: 2.75rem; --stern-text: auto; --stern-umbruch: nowrap; position: static; justify-self: end; grid-auto-flow: column; align-items: center; }
  }
</style>
