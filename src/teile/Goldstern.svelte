<script lang="ts">
  import { onMount } from "svelte";
  import type { Sprache } from "../lib/sprache/sprachen";
  import type { Texte } from "../lib/sprache/texte";
  import { aktuelleSterne } from "../lib/sterne/stand";
  import { STERNLISTE } from "../lib/sterne/zaehlen";

  /** Kleiner goldener Stern, daneben die Summe aller Sterne auf GitHub. "sterne" ist der Stand vom Bau der Seite, beim Besuch kommt der frische dazu. */
  let { sterne, sprache, t }: { sterne: number | undefined; sprache: Sprache; t: Texte } = $props();
  let frisch = $state<number>();
  const zahl = $derived((frisch ?? sterne)?.toLocaleString(sprache));

  onMount(() => void aktuelleSterne().then((n) => (frisch = n)));
</script>

{#if zahl}
  <a href={STERNLISTE} rel="external">
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <linearGradient id="goldstern" x2="0.6" y2="1"><stop /><stop offset="0.45" /><stop offset="1" /></linearGradient>
      <path d="M50 11L61.8 36.8L89.9 40L69 59.2L74.7 87L50 73L25.3 87L31 59.2L10.1 40L38.2 36.8Z" />
    </svg>
    <b>{zahl}</b>
    <span>{t.sterne}</span>
  </a>
{/if}

<style>
  /* Der Innenabstand vergrößert nur die Trefferfläche, der Außenabstand gleicht ihn aus */
  a {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin: -0.6rem;
    padding: 0.6rem;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    text-decoration: none;
    outline: none;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8)) drop-shadow(0 0 8px rgba(5, 8, 10, 0.7));
  }
  svg { width: 2.25rem; height: 2.25rem; }
  path { fill: url(#goldstern); stroke: url(#goldstern); stroke-width: 9; stroke-linejoin: round; }
  stop { stop-color: var(--gold); }
  stop:first-child { stop-color: var(--gold-hell); }
  stop:last-child { stop-color: var(--gold-tief); }
  b, span { background: var(--silber) text; color: transparent; }
  b { font-size: 1.75rem; }
  span { font-size: 1.0625rem; }
  a:focus-visible :is(b, span) { background: var(--akzent) text; }
  @media (hover: hover) { a:hover :is(b, span) { background: #fff text; } }
  @media (max-width: 47.99rem) {
    svg { width: 1.6rem; height: 1.6rem; }
    b { font-size: 1.3rem; }
    span { font-size: 0.95rem; }
  }
  /* Ganz schmale Telefone: Der Text bricht um, sonst schiebt er den Stern aus dem Bild */
  @media (max-width: 23rem) { span { width: 8.5rem; line-height: 1.15; white-space: normal; } }
  @media (forced-colors: active) { b, span { background: none; color: LinkText; } }
</style>
