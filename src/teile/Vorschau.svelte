<script lang="ts">
  import { BREITEN, type Bild } from "../lib/bilder/modell";
  import { tastenklang } from "../lib/klang/tastenklang";
  import Schirm from "./Schirm.svelte";

  /** Kleines Bild zum Auswählen. Das gewählte ist hell und trägt das Tastenlicht, die anderen treten zurück. */
  interface Props {
    bild: Bild;
    name: string;
    gewaehlt: boolean;
    klick: () => void;
    /** Name nur für Vorleseprogramme */
    ohneName?: boolean;
  }
  let { bild, name, gewaehlt, klick, ohneName = false }: Props = $props();
</script>

<button type="button" class={{ gewaehlt }} onclick={klick} aria-pressed={gewaehlt} aria-label={ohneName ? name : undefined} {@attach tastenklang}>
  <Schirm {bild} alt="" breite={BREITEN.leiste} schmal />
  <span class="zeile"><span class="licht"></span>{#if !ohneName}<span class="name">{name}</span>{/if}</span>
</button>

<style>
  button { display: block; width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; background: none; color: var(--text-leise); font: 600 1.0625rem/1.3 var(--schrift); text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  button :global(.schirm) { filter: brightness(0.62); transition: filter 0.2s; }
  .zeile { display: flex; align-items: center; min-height: 0.75rem; margin-top: 0.5rem; }
  .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .licht { flex: none; width: 0; height: 3px; border-radius: 1px; background: var(--licht); transition: width 0.2s, margin 0.2s; }
  .gewaehlt { color: var(--text); }
  .gewaehlt .licht { width: 14px; margin-right: 0.5rem; }
  .gewaehlt :global(.schirm) { filter: none; }
  @media (hover: hover) {
    button:hover { color: var(--text); }
    button:hover :global(.schirm) { filter: brightness(0.9); }
    .gewaehlt:hover :global(.schirm) { filter: none; }
  }
  button:focus-visible { outline: none; color: var(--akzent); }
  button:focus-visible :global(.schirm) { filter: brightness(1.12); }
  button:active :global(.schirm) { filter: brightness(0.8); }
  @media (prefers-reduced-motion: reduce) { .licht { transition: none; } }
</style>
