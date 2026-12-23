import { stempel } from "./stempel";
import { deckkraft, type Teilchen, type Welt } from "./welt";

/** Längster Zeitschritt; nach einer Pause springt dadurch nichts. */
const SCHRITT_MAX = 0.04;
/** Mehr Bildpunkte je Punkt sieht bei bewegten Teilchen niemand, kosten aber Zeit. */
const FEINHEIT_MAX = 2;
const FUNKENBREITE = 2.2;
/** Länge des Schweifs in Sekunden Flug */
const SCHWEIF = 0.03;

interface Einstellung {
  /** Teilchen laufen auf dieser Breite vor dem Rand der Fläche aus */
  readonly rand?: number;
  /** Vor jedem Bild, mit der Zeit seit dem letzten in Sekunden */
  readonly vorBild?: (vergangen: number) => void;
  /** Nichts mehr zu zeichnen, die Uhr steht */
  readonly fertig?: () => void;
}

/** Zeichnet eine Welt auf ein Canvas, solange es etwas zu sehen gibt. In verborgenen Tabs ruht der Browser die Uhr von selbst. */
export class Leinwand {
  readonly #cx: CanvasRenderingContext2D | null;
  #uhr = 0;
  #zuletzt = 0;
  #breite = 0;
  #hoehe = 0;

  constructor(
    readonly element: HTMLCanvasElement,
    readonly welt: Welt,
    readonly einstellung: Einstellung = {},
  ) {
    this.#cx = element.getContext("2d");
  }

  groesse(breite: number, hoehe: number): void {
    const fein = Math.min(FEINHEIT_MAX, devicePixelRatio || 1);
    this.#breite = breite;
    this.#hoehe = hoehe;
    this.element.width = Math.round(breite * fein);
    this.element.height = Math.round(hoehe * fein);
    this.#cx?.setTransform(fein, 0, 0, fein, 0, 0);
  }

  starten(): void {
    if (this.#uhr) return;
    this.#zuletzt = performance.now();
    this.#uhr = requestAnimationFrame(this.#bild);
  }

  anhalten(): void {
    cancelAnimationFrame(this.#uhr);
    this.#uhr = 0;
    this.#cx?.clearRect(0, 0, this.#breite, this.#hoehe);
  }

  readonly #bild = (jetzt: number): void => {
    const vergangen = (jetzt - this.#zuletzt) / 1000;
    this.#zuletzt = jetzt;
    this.einstellung.vorBild?.(vergangen);
    this.welt.schritt(Math.min(SCHRITT_MAX, vergangen));
    this.#malen();
    if (this.einstellung.fertig && !this.welt.teilchen.length) {
      this.#uhr = 0;
      this.einstellung.fertig();
    } else this.#uhr = requestAnimationFrame(this.#bild);
  };

  #malen(): void {
    const cx = this.#cx;
    if (!cx) return;
    cx.clearRect(0, 0, this.#breite, this.#hoehe);
    faeden(cx, this.welt.teilchen);
    for (const t of this.welt.teilchen) {
      const sicht = deckkraft(t) * this.#randnaehe(t);
      if (sicht <= 0.01) continue;
      cx.globalAlpha = sicht;
      if (t.form === "funke") funke(cx, t);
      else stempeln(cx, t, t.form);
    }
    cx.globalAlpha = 1;
  }

  #randnaehe({ x, y }: Teilchen): number {
    const { rand } = this.einstellung;
    if (!rand) return 1;
    return Math.max(0, Math.min(1, Math.min(x, y, this.#breite - x, this.#hoehe - y) / rand));
  }
}

function funke(cx: CanvasRenderingContext2D, t: Teilchen): void {
  cx.strokeStyle = t.farbe;
  cx.lineWidth = FUNKENBREITE * t.groesse;
  cx.lineCap = "round";
  cx.beginPath();
  cx.moveTo(t.x - t.vx * SCHWEIF, t.y - t.vy * SCHWEIF);
  cx.lineTo(t.x, t.y);
  cx.stroke();
}

function stempeln(cx: CanvasRenderingContext2D, t: Teilchen, form: Exclude<Teilchen["form"], "funke">): void {
  const groesse = t.groesse * (1 + ((t.art.wachsen ?? 1) - 1) * (t.alter / t.dauer));
  // Ein Tropfen zeigt immer in seine Flugrichtung
  const winkel = form === "tropfen" ? Math.atan2(t.vy, t.vx) : t.winkel;
  const kippen = t.art.flattern ? Math.cos(t.phase + t.alter * t.art.flattern * 2 * Math.PI) : 1;
  cx.save();
  cx.translate(t.x, t.y);
  cx.rotate(winkel);
  cx.scale(kippen, 1);
  cx.drawImage(stempel(form, t.farbe), -groesse / 2, -groesse / 2, groesse, groesse);
  cx.restore();
}

function faeden(cx: CanvasRenderingContext2D, alle: readonly Teilchen[]): void {
  const knoten = alle.filter((t) => t.faden && t.verzug <= 0);
  knoten.forEach((a, i) => {
    for (const b of knoten.slice(i + 1)) {
      if (!a.faden || a.faden !== b.faden) continue;
      const naehe = 1 - Math.hypot(a.x - b.x, a.y - b.y) / a.faden.weite;
      if (naehe <= 0) continue;
      cx.globalAlpha = naehe * Math.min(deckkraft(a), deckkraft(b));
      cx.strokeStyle = a.faden.farbe;
      cx.lineWidth = 1.4;
      cx.beginPath();
      cx.moveTo(a.x, a.y);
      cx.lineTo(b.x, b.y);
      cx.stroke();
    }
  });
}
