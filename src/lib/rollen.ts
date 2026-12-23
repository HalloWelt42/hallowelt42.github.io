/** Rückt ein Element in einer waagerechten Bahn in die Mitte, ohne die Seite selbst zu bewegen. */
export function mittigRollen(bahn: HTMLElement, ziel: Element | null | undefined): void {
  if (!(ziel instanceof HTMLElement)) return;
  const links = bahn.scrollLeft + ziel.getBoundingClientRect().left - bahn.getBoundingClientRect().left;
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  bahn.scrollTo({ left: links - (bahn.clientWidth - ziel.offsetWidth) / 2, behavior: ruhig ? "instant" : "smooth" });
}
