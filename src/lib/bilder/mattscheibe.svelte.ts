import { entsaettigen, weichzeichnen } from "./unschaerfe";

/** Ein Bildpunkt der Mattscheibe steht für so viele Punkte im Fenster. Mehr sieht man in der Unschärfe nicht. */
const RASTER = 8;
/** Wie --glas-unschaerfe in marken.css */
const STREUUNG = 18;
const SAETTIGUNG = 0.85;

/**
 * Der ruhende Hintergrund einer Seite, einmal unscharf gerechnet. Die Glasflächen zeigen dieses fertige Bild. Als CSS-Filter
 * müsste die Grafikkarte die Unschärfe unter jeder Fläche bei jedem Bild neu rechnen, und langes Scrollen ruckelt.
 * Ohne Mattscheibe nimmt das Glas den Filter.
 */
class Mattscheibe {
  adresse = $state<string>();
  #lauf = 0;
  #szene: object | undefined;

  /** Rechnet das Motiv so, wie es gerade das Fenster füllt. Die Scheibe gehört danach dieser Szene. */
  async rechnen(szene: object, motiv: HTMLImageElement): Promise<void> {
    const lauf = ++this.#lauf;
    this.#szene = szene;
    const { innerWidth: fensterbreite, innerHeight: fensterhoehe } = window;
    const flaeche = Object.assign(document.createElement("canvas"), { width: Math.ceil(fensterbreite / RASTER), height: Math.ceil(fensterhoehe / RASTER) });
    const cx = flaeche.getContext("2d", { willReadFrequently: true });
    await motiv.decode().catch(() => undefined);
    if (!cx || !motiv.naturalWidth || lauf !== this.#lauf) return;
    // object-fit: cover
    const mass = Math.max(fensterbreite / motiv.naturalWidth, fensterhoehe / motiv.naturalHeight) / RASTER;
    const [breite, hoehe] = [motiv.naturalWidth * mass, motiv.naturalHeight * mass];
    cx.imageSmoothingQuality = "high";
    cx.drawImage(motiv, (fensterbreite / RASTER - breite) / 2, (fensterhoehe / RASTER - hoehe) / 2, breite, hoehe);
    const bild = cx.getImageData(0, 0, flaeche.width, flaeche.height);
    weichzeichnen(bild.data, bild.width, bild.height, STREUUNG / RASTER);
    entsaettigen(bild.data, SAETTIGUNG);
    cx.putImageData(bild, 0, 0);
    this.adresse = flaeche.toDataURL();
  }

  /** Beim Seitenwechsel kann die neue Szene schon da sein, bevor die alte geht. Dann bleibt ihre Scheibe stehen. */
  loesen(szene: object): void {
    if (this.#szene !== szene) return;
    this.#lauf++;
    this.adresse = undefined;
  }
}

export const mattscheibe = new Mattscheibe();
