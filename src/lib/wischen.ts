import type { Attachment } from "svelte/attachments";

const STRECKE = 48;

/** Meldet waagerechtes Wischen: 1 nach links (weiter), -1 nach rechts (zurück). Senkrecht rollt weiter die Seite. */
export function wischen(gewischt: (richtung: 1 | -1) => void): Attachment<HTMLElement> {
  return (element) => {
    let anfang: Touch | undefined;
    const beginn = (e: TouchEvent) => {
      anfang = e.touches.length === 1 ? e.touches[0] : undefined;
    };
    const ende = (e: TouchEvent) => {
      const jetzt = e.changedTouches[0];
      if (!anfang || !jetzt) return;
      const quer = jetzt.clientX - anfang.clientX;
      const laengs = jetzt.clientY - anfang.clientY;
      anfang = undefined;
      if (Math.abs(quer) > STRECKE && Math.abs(quer) > 1.5 * Math.abs(laengs)) gewischt(quer < 0 ? 1 : -1);
    };
    element.addEventListener("touchstart", beginn, { passive: true });
    element.addEventListener("touchend", ende, { passive: true });
    return () => {
      element.removeEventListener("touchstart", beginn);
      element.removeEventListener("touchend", ende);
    };
  };
}
