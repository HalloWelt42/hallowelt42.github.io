import { prefersReducedMotion } from "svelte/motion";
import { Leinwand } from "./leinwand";
import type { Wurf } from "./modell";
import { Welt } from "./welt";

const HOECHSTENS = 260;
/** So lange bleibt die Seite nach dem Klick noch stehen, damit man den Effekt sieht. */
const WARTEN_MS = 350;

let vorn: Leinwand | undefined;

/** Fläche über der ganzen Seite. Sie entsteht beim ersten Klick, überlebt den Seitenwechsel und ist ohne Teilchen weggeblendet. */
function flaeche(): Leinwand {
  if (vorn) return vorn;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9";
  document.body.append(canvas);
  vorn = new Leinwand(canvas, new Welt(HOECHSTENS), { fertig: () => (canvas.hidden = true) });
  return vorn;
}

function werfen(wurf: Wurf, taste: Element): void {
  const { x, y, width: breite, height: hoehe } = taste.getBoundingClientRect();
  const leinwand = flaeche();
  leinwand.element.hidden = false;
  leinwand.groesse(innerWidth, innerHeight);
  leinwand.welt.werfen(wurf, { x, y, breite, hoehe });
  leinwand.starten();
}

/** Klick auf eine Taste mit Effekt. Führt sie auf eine fremde Seite, öffnet die sich einen Augenblick später. */
export function wurfBeimKlick(wurf: Wurf, ereignis: MouseEvent): void {
  const taste = ereignis.currentTarget;
  if (!(taste instanceof HTMLElement) || prefersReducedMotion.current) return;
  werfen(wurf, taste);
  const andersOeffnen = ereignis.button !== 0 || ereignis.metaKey || ereignis.ctrlKey || ereignis.shiftKey || ereignis.altKey;
  if (!(taste instanceof HTMLAnchorElement) || taste.rel !== "external" || andersOeffnen) return;
  ereignis.preventDefault();
  setTimeout(() => location.assign(taste.href), WARTEN_MS);
}
