/** Die ersten Bilder nach dem Laden sind immer unruhig und zählen nicht. */
const ANLAUF = 40;
const PROBEN = 90;
/** Unter gut 40 Bildern je Sekunde wird es sichtbar zäh */
const ZU_LANGSAM = 0.024;
/** Längere Lücken sind Pausen, etwa ein Wechsel des Tabs */
const PAUSE = 0.25;

/**
 * Merkt, ob das Gerät mit der Bewegung mitkommt. Schafft es das nicht, bekommt das Glas die Fassung ohne Unschärfe,
 * und es fliegt nur noch die Hälfte. Das gilt bis zum nächsten Laden der Seite.
 */
class Leistung {
  sparsam = $state(false);
  #proben: number[] = [];
  #gesehen = 0;

  bild(vergangen: number): void {
    if (this.sparsam || vergangen > PAUSE || this.#gesehen++ < ANLAUF) return;
    this.#proben.push(vergangen);
    if (this.#proben.length < PROBEN) return;
    this.#proben.sort((a, b) => a - b);
    this.sparsam = (this.#proben[PROBEN / 2] ?? 0) > ZU_LANGSAM;
    this.#proben = [];
  }
}

export const leistung = new Leistung();
