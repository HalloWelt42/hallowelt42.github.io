<script module lang="ts">
  type Punkt = readonly [x: number, y: number];
  const MITTE: Punkt = [100, 104];
  const ZACKEN = 5;

  /** Eckpunkte eines Sterns, abwechselnd Spitze und Kerbe, oben beginnend */
  const ecken = (spitze: number, kerbe: number): readonly Punkt[] =>
    Array.from({ length: 2 * ZACKEN }, (_, i) => {
      const [weite, winkel] = [i % 2 ? kerbe : spitze, (i * Math.PI) / ZACKEN - Math.PI / 2];
      return [MITTE[0] + weite * Math.cos(winkel), MITTE[1] + weite * Math.sin(winkel)];
    });
  const zug = (punkte: readonly Punkt[]) => `M${punkte.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;

  const RAND = zug(ecken(86, 49));
  const GLAS = ecken(76, 43);
  const GLASFORM = zug(GLAS);
  /** Schliff: Jede Zacke hat eine helle und eine dunkle Seite, wie von links oben beleuchtet */
  const SCHLIFF = GLAS.map((p, i) => ({ form: zug([MITTE, p, GLAS[(i + 1) % GLAS.length] ?? p]), hell: i % 2 === 1 }));
  /** Schriftgröße nach Länge der Zahl, damit sie immer im Glas bleibt */
  const GROESSEN = [66, 66, 60, 48, 40, 34];
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import type { Sprache } from "../lib/sprache/sprachen";
  import type { Texte } from "../lib/sprache/texte";
  import { aktuelleSterne } from "../lib/sterne/stand";
  import { STERNLISTE } from "../lib/sterne/zaehlen";

  /** Goldener Stern mit der Summe aller Sterne auf GitHub. "sterne" ist der Stand vom Bau der Seite, beim Besuch kommt der frische dazu. */
  let { sterne, sprache, t }: { sterne: number | undefined; sprache: Sprache; t: Texte } = $props();
  let frisch = $state<number>();
  const zahl = $derived((frisch ?? sterne)?.toLocaleString(sprache));

  onMount(() => void aktuelleSterne().then((n) => (frisch = n)));
</script>

{#if zahl}
  <a href={STERNLISTE} rel="external" aria-label={t.sterneSatz(zahl)}>
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="gs-gold" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stop-color="#fff6cf" /><stop offset="0.18" stop-color="#f3c550" /><stop offset="0.36" stop-color="#a86a12" />
          <stop offset="0.5" stop-color="#ffe9a0" /><stop offset="0.66" stop-color="#d1952a" /><stop offset="0.84" stop-color="#7a4508" /><stop offset="1" stop-color="#e9b64a" />
        </linearGradient>
        <linearGradient id="gs-fase" x1="0.9" y1="1" x2="0.1" y2="0">
          <stop offset="0" stop-color="#fff1b8" /><stop offset="0.4" stop-color="#b87a1c" /><stop offset="1" stop-color="#5a3205" />
        </linearGradient>
        <radialGradient id="gs-glas" cx="100" cy="112" r="78" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#7a3d00" /><stop offset="0.45" stop-color="#b86400" /><stop offset="0.7" stop-color="#f09a12" /><stop offset="1" stop-color="#ffd966" />
        </radialGradient>
        <!-- Zur Mitte hin dunkler, damit die silberne Zahl klar davor steht -->
        <radialGradient id="gs-tiefe" cx="100" cy="112" r="56" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#1d0b00" stop-opacity="0.82" /><stop offset="0.6" stop-color="#2b1200" stop-opacity="0.6" /><stop offset="1" stop-color="#3a1a00" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="gs-spiegel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.75" /><stop offset="1" stop-color="#fff" stop-opacity="0.04" />
        </linearGradient>
        <linearGradient id="gs-silber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.12" stop-color="#fff" /><stop offset="0.42" stop-color="#d5dbe2" /><stop offset="0.52" stop-color="#8f99a5" /><stop offset="0.62" stop-color="#eef2f6" /><stop offset="0.92" stop-color="#a9b2bd" />
        </linearGradient>
        <linearGradient id="gs-streif"><stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset="0.5" stop-color="#fff" stop-opacity="0.8" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
        <clipPath id="gs-ganz"><path d={zug(ecken(94, 55))} /></clipPath>
        <clipPath id="gs-innen"><path d={GLASFORM} /></clipPath>
      </defs>
      <path class="metall" d={RAND} fill="url(#gs-gold)" stroke="url(#gs-gold)" stroke-width="16" />
      <path d={RAND} fill="none" stroke="#fff8dc" stroke-opacity="0.55" stroke-width="1.2" />
      <path d={GLASFORM} fill="url(#gs-glas)" stroke="url(#gs-fase)" stroke-width="7" />
      <g clip-path="url(#gs-innen)">
        {#each SCHLIFF as { form, hell } (form)}<path d={form} fill={hell ? "#fff0a8" : "#2a1300"} fill-opacity={hell ? 0.26 : 0.24} />{/each}
        <rect width="200" height="200" fill="url(#gs-tiefe)" />
        <!-- Spiegelung oben im Glas, dazu ein Lichtpunkt -->
        <path d="M0 0H200V66Q104 100 0 92Z" fill="url(#gs-spiegel)" fill-opacity="0.6" />
        <ellipse cx="92" cy="50" rx="3.4" ry="9" fill="#fff" fill-opacity="0.85" transform="rotate(17 92 50)" />
      </g>
      <!-- Rand und Füllung getrennt, weil Safari sonst den Rand über das Silber malt -->
      <g font-size={GROESSEN[zahl.length] ?? 28}><text class="rand" x={MITTE[0]} y="112">{zahl}</text><text x={MITTE[0]} y="112" fill="url(#gs-silber)">{zahl}</text></g>
      <g clip-path="url(#gs-ganz)"><rect class="streif" x="-70" y="-20" width="46" height="240" fill="url(#gs-streif)" /></g>
    </svg>
    <span>{t.sterne}</span>
  </a>
{/if}

<style>
  a { display: grid; justify-items: center; gap: 0.15rem; width: max-content; text-decoration: none; outline: none; }
  svg { display: block; width: 11rem; height: auto; overflow: visible; filter: drop-shadow(0 8px 14px rgb(0 0 0 / 0.6)); transition: scale 0.25s; }
  path { stroke-linejoin: round; }
  text {
    font-family: var(--schrift);
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: central;
  }
  .rand { fill: #1c0d00; stroke: #1c0d00; stroke-width: 5px; stroke-linejoin: round; }
  span {
    background: linear-gradient(#fff 18%, #c3cbd4 52%, #929ca8 58%, #e9edf1 82%) text;
    color: transparent;
    font-weight: 600;
    font-size: 1.125rem;
    line-height: 1.2;
    white-space: nowrap;
    filter: drop-shadow(0 1px 1px #000) drop-shadow(0 0 5px rgb(5 8 10 / 0.95));
  }

  /* Ein Lichtstreif läuft einmal beim Öffnen über den Stern und wieder, wenn man ihn berührt. Danach ruht das Bild. */
  .streif { rotate: 24deg; transform-box: view-box; transform-origin: center; translate: 0; animation: streif 1.3s 0.9s ease-in-out both; }
  @keyframes streif { to { translate: 310px 0; } }
  a:hover .streif, a:focus-visible .streif { animation: streif-wieder 1.1s ease-in-out both; }
  @keyframes streif-wieder { to { translate: 310px 0; } }
  a:focus-visible svg { scale: 1.05; }
  a:focus-visible span { background: var(--akzent) text; }
  a:active svg { scale: 0.97; }
  @media (hover: hover) { a:hover svg { scale: 1.05; } }
  @media (max-width: 69.99rem), (max-height: 50rem) { svg { width: 8.5rem; } span { font-size: 1rem; } }
  @media (max-width: 47.99rem) { svg { width: 6.5rem; } span { font-size: 0.875rem; } }
  /* Auf sehr kleinen Telefonen reicht die Tafel bis hier hoch */
  @media (max-width: 47.99rem) and (max-height: 39rem) and (orientation: portrait) { a { display: none; } }
  @media (prefers-reduced-motion: reduce) { .streif { display: none; } svg { transition: none; } }
  @media (forced-colors: active) { span { background: none; color: LinkText; filter: none; } }
</style>
