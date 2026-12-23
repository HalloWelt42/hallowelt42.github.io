<!-- Umlaufender Glanz: Ein weißes Licht läuft innen an der Kante entlang, dahinter ein weicher Schein in der Fläche.
     Gedreht wird nur ein fertiges Bild (transform), das kostet keine neue Berechnung je Bild.
     Wann das Licht läuft, bestimmt die Taste über --umlauf-an (0 oder 1). -->
<span class="umlauf" aria-hidden="true">
  <span class="schein"><span class="ring breit"><span class="licht"></span></span></span>
  <span class="ring"><span class="licht"></span></span>
</span>

<style>
  .umlauf, .schein, .ring { position: absolute; inset: 0; border-radius: inherit; }
  .umlauf { overflow: hidden; pointer-events: none; opacity: var(--umlauf-an, 0); transition: opacity 0.35s; }
  .schein { filter: blur(7px); opacity: 0.4; }
  .ring {
    overflow: hidden;
    padding: 2px;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  }
  .ring.breit { inset: -4px; padding: 12px; }
  .licht {
    position: absolute;
    left: 50%;
    top: 50%;
    width: calc(100% + 4rem);
    aspect-ratio: 1;
    translate: -50% -50%;
    background: var(--umlauf);
    animation: umlauf var(--umlauf-tempo, var(--umlauf-zeit)) linear infinite;
    animation-play-state: var(--umlauf-lauf, paused);
  }
  @keyframes umlauf { to { rotate: 1turn; } }
  @media (prefers-reduced-motion: reduce) { .umlauf { display: none; } }
</style>
