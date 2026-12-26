<script lang="ts">
  import { tastenklang } from "../lib/klang/tastenklang";
  import type { Texte } from "../lib/sprache/texte";

  /** Goldene Münze mit dem QR-Code der Seite. Ein Tipp zeigt sie groß, damit jemand anderes sie abscannen kann. Das Bild baut werkzeug/qr_muenze.py. */
  let { t }: { t: Texte } = $props();
  const BILD = "/teilen-muenze.svg";
  let gross = $state.raw<HTMLDialogElement>();
</script>

<button class="muenze" type="button" title={t.muenze} aria-label={t.muenze} onclick={() => gross?.showModal()} {@attach tastenklang}>
  <img src={BILD} alt="" width="464" height="464" />
</button>

<dialog bind:this={gross} aria-label={t.muenze}>
  <button type="button" aria-label={t.schliessen} onclick={() => gross?.close()} {@attach tastenklang}>
    <img src={BILD} alt={t.muenzeBild} width="464" height="464" />
    <span>{t.muenzeSatz}</span>
  </button>
</dialog>

<style>
  button { padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
  img { width: 100%; height: auto; }
  .muenze { display: block; width: var(--muenze, 8.75rem); border-radius: 50%; filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55)); }
  .muenze img { transition: transform 0.2s; }
  .muenze:focus-visible { outline: 2px solid var(--akzent); outline-offset: 3px; }
  @media (hover: hover) { .muenze:hover img { transform: scale(1.04); } }

  dialog { width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 0; border: 0; background: none; color: var(--text); }
  dialog::backdrop { background: rgba(5, 8, 10, 0.86); }
  /* Die ganze Fläche schließt wieder */
  dialog button { display: grid; place-content: center; justify-items: center; gap: 1.25rem; width: 100%; height: 100%; outline: none; }
  dialog img { width: min(88vw, 100dvh - 7rem, 34rem); }
  dialog span { font-size: 1.25rem; font-weight: 600; }
  dialog[open] img { animation: auf 0.25s ease-out; }
  @keyframes auf { from { transform: scale(0.7); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .muenze img { transition: none; } dialog[open] img { animation: none; } }
</style>
