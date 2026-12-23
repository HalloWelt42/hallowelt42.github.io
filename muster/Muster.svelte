<script lang="ts">
  import Glas from "../src/teile/Glas.svelte";
  import Kachel from "../src/teile/Kachel.svelte";
  import Schirm from "../src/teile/Schirm.svelte";
  import Taste from "../src/teile/Taste.svelte";
  import TonTaste from "../src/teile/TonTaste.svelte";
  import type { Bild } from "../src/lib/bilder/modell";
  import symbol from "./symbol.svg";
  import szene from "./szene.svg";

  const BILD: Bild = [{ quelle: szene, breite: 1600, hoehe: 1000 }];

  const REIHE = ["Alles", "Spiele und Spaß", "Alltag"];
  let wahl = $state("Alles");
  let gedrueckt = $state(0);
</script>

<div class="szene" style:background-image={`url("${szene}")`}></div>
<main>
  <header><h1>Bausteine</h1><TonTaste textAn="Ton an" textAus="Ton aus" /></header>

  <Glas als="section" class="feld">
    <h2>Tasten</h2>
    <div class="reihe">
      <Taste haupt symbol="abspielen" text="Spielen" klick={() => gedrueckt++} />
      <Taste symbol="github" text="Quelltext" ziel="#quelltext" />
      <Taste text="Ohne Symbol" klick={() => gedrueckt++} />
      <Taste nurSymbol symbol="teilen" text="Teilen" klick={() => gedrueckt++} />
    </div>
    <p>Gedrückt: <span class="zahl" id="zaehler">{gedrueckt}</span></p>
    <div class="reihe">
      {#each REIHE as eintrag (eintrag)}<Taste text={eintrag} gewaehlt={wahl === eintrag} klick={() => (wahl = eintrag)} />{/each}
    </div>
  </Glas>

  <div class="zwei">
    <Glas als="section" class="feld"><h2>Schirm</h2><div class="einschub"><Schirm bild={BILD} breite="50vw" alt="Berge im Abendlicht" sofort /></div></Glas>
    <Glas als="section" class="feld" dicht><h2>Glas ohne Unschärfe</h2><p>Für Flächen über bewegten Teilen und für schwache Geräte.</p></Glas>
  </div>

  <h2>Kacheln</h2>
  <div class="raster">
    <Kachel name="Erstes Beispiel" satz="Ein großes Projekt" ziel="#eins" foto={BILD} />
    <Kachel name="Zweites Beispiel" satz="Mit einem längeren Satz, der auch einmal in die zweite Zeile läuft" ziel="#zwei" foto={BILD} />
    <Kachel name="Donaudampfschifffahrt" satz="Langer Name" ziel="#drei" foto={BILD} />
  </div>
  <div class="raster">
    <Kachel name="Kleines Beispiel" satz="Nur ein Satz" ziel="#vier" icon={symbol} />
    <Kachel name="Noch eins" satz="Symbol und Text stehen immer in einer Flucht" ziel="#fuenf" icon={symbol} />
    <Kachel name="Und eins" satz="Kurz" ziel="#sechs" icon={symbol} />
  </div>
</main>

<style>
  .szene { position: fixed; inset: 0; z-index: -1; background: center / cover; }
  main { display: grid; gap: 1.25rem; max-width: 92rem; margin: auto; padding: clamp(1rem, 4vw, 4rem); }
  header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  h1 { font-size: clamp(2rem, 5vw, 3.5rem); }
  h2 { font-size: 1.5rem; }
  main :global(.feld) { display: grid; gap: 1.1rem; align-content: start; padding: 1.5rem; min-width: 0; }
  .reihe { display: flex; flex-wrap: wrap; gap: 0.625rem; }
  .zahl { font-family: var(--schrift-zahl); font-size: 0.9em; }
  .einschub { padding: 7px; }
  .zwei { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); }
  .raster { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); }
</style>
