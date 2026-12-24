import { faBolt, faMusic, faPuzzlePiece, faStar, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { Form } from "./modell";

/** Kantenlänge eines fertigen Stempels in Bildpunkten; groß genug für das größte Teilchen auf feinen Bildschirmen. */
const KANTE = 96;
type Stift = CanvasRenderingContext2D;
/** Zeichnet in ein Feld von -0,5 bis 0,5. */
type Zeichner = (cx: Stift, farbe: string) => void;

const PAPIER = "#f4ecd8";
const ZEILE = "rgba(70, 55, 40, 0.55)";

function flaeche(cx: Stift, farbe: string, x: number, y: number, b: number, h: number, rund = 0.03): void {
  cx.fillStyle = farbe;
  cx.beginPath();
  cx.roundRect(x, y, b, h, rund);
  cx.fill();
}

function zeilen(cx: Stift, farbe: string, x: number, breiten: readonly number[], y: number, schritt: number): void {
  breiten.forEach((b, i) => flaeche(cx, farbe, x, y + i * schritt, b, 0.028, 0.01));
}

const symbol =
  ({ icon: [breite, hoehe, , , pfad] }: IconDefinition): Zeichner =>
  (cx, farbe) => {
    const mass = 1 / Math.max(breite, hoehe);
    cx.fillStyle = farbe;
    cx.scale(mass, mass);
    cx.translate(-breite / 2, -hoehe / 2);
    cx.fill(new Path2D(String(pfad)));
  };

function weich(cx: Stift, farbe: string, x: number, y: number, r: number, kern: number): void {
  const verlauf = cx.createRadialGradient(x, y, 0, x, y, r);
  verlauf.addColorStop(0, farbe);
  verlauf.addColorStop(kern, farbe);
  // Dieselbe Farbe ohne Deckkraft; "transparent" wäre durchsichtiges Schwarz und machte den Rand trüb
  verlauf.addColorStop(1, `${farbe}00`);
  cx.fillStyle = verlauf;
  cx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

const ZEICHNER: Readonly<Record<Exclude<Form, "funke">, Zeichner>> = {
  puzzle: symbol(faPuzzlePiece),
  stern: symbol(faStar),
  blitz: symbol(faBolt),
  note: symbol(faMusic),
  achtel(cx, farbe) {
    cx.fillStyle = cx.strokeStyle = farbe;
    cx.beginPath();
    cx.ellipse(-0.1, 0.32, 0.18, 0.13, -0.35, 0, 7);
    cx.fill();
    cx.lineWidth = 0.07;
    cx.lineCap = "round";
    cx.beginPath();
    cx.moveTo(0.05, 0.28);
    cx.lineTo(0.05, -0.44);
    cx.quadraticCurveTo(0.12, -0.22, 0.32, -0.12);
    cx.stroke();
  },
  rotor(cx, farbe) {
    // Drei schlanke Blätter um die Nabe, wie bei einem Windrad
    cx.fillStyle = farbe;
    for (let i = 0; i < 3; i++) {
      cx.beginPath();
      cx.moveTo(-0.025, 0);
      cx.quadraticCurveTo(-0.075, -0.14, -0.012, -0.49);
      cx.lineTo(0.012, -0.49);
      cx.quadraticCurveTo(0.03, -0.2, 0.03, 0);
      cx.fill();
      cx.rotate((2 * Math.PI) / 3);
    }
    cx.beginPath();
    cx.arc(0, 0, 0.065, 0, 7);
    cx.fill();
  },
  punkt(cx, farbe) {
    cx.fillStyle = farbe;
    cx.beginPath();
    cx.arc(0, 0, 0.42, 0, 7);
    cx.fill();
  },
  schein: (cx, farbe) => weich(cx, farbe, 0, 0, 0.5, 0.08),
  wolke(cx, farbe) {
    for (const [x, y, r] of [[-0.24, 0.1, 0.24], [0.23, 0.1, 0.25], [-0.05, -0.08, 0.31], [0.02, 0.12, 0.3]] as const) weich(cx, farbe, x, y, r, 0.12);
  },
  tropfen(cx, farbe) {
    // Spitze zeigt nach links, der Tropfen fliegt nach rechts
    cx.fillStyle = farbe;
    cx.beginPath();
    cx.moveTo(-0.48, 0);
    cx.quadraticCurveTo(-0.05, -0.08, 0.14, -0.2);
    cx.arc(0.25, 0, 0.225, -2.1, 2.1);
    cx.quadraticCurveTo(-0.05, 0.08, -0.48, 0);
    cx.fill();
  },
  bluete(cx, farbe) {
    cx.fillStyle = farbe;
    cx.beginPath();
    cx.moveTo(0, 0.48);
    cx.bezierCurveTo(-0.44, 0.2, -0.36, -0.36, -0.1, -0.46);
    cx.lineTo(0, -0.34);
    cx.lineTo(0.1, -0.46);
    cx.bezierCurveTo(0.36, -0.36, 0.44, 0.2, 0, 0.48);
    cx.fill();
  },
  farbkarte(cx, farbe) {
    flaeche(cx, "#fbfaf6", -0.32, -0.48, 0.64, 0.96, 0.05);
    flaeche(cx, farbe, -0.32, -0.48, 0.64, 0.68, 0.05);
    zeilen(cx, "rgba(40, 40, 40, 0.5)", -0.24, [0.34, 0.2], 0.28, 0.08);
  },
  film(cx, farbe) {
    flaeche(cx, "#8d7f6a", -0.5, -0.35, 1, 0.7, 0.03);
    flaeche(cx, "#211b15", -0.485, -0.335, 0.97, 0.67, 0.02);
    for (let i = 0; i < 6; i++) {
      flaeche(cx, PAPIER, -0.43 + i * 0.157, -0.3, 0.075, 0.085, 0.02);
      flaeche(cx, PAPIER, -0.43 + i * 0.157, 0.215, 0.075, 0.085, 0.02);
    }
    flaeche(cx, farbe, -0.44, -0.17, 0.42, 0.34, 0.02);
    flaeche(cx, farbe, 0.02, -0.17, 0.42, 0.34, 0.02);
  },
  seite(cx, farbe) {
    flaeche(cx, farbe, -0.35, -0.48, 0.7, 0.96, 0.02);
    zeilen(cx, ZEILE, -0.26, [0.3, 0.52, 0.5, 0.52, 0.46, 0.52, 0.5, 0.24], -0.37, 0.1);
  },
  blatt(cx, farbe) {
    flaeche(cx, "#fafaf7", -0.35, -0.48, 0.7, 0.96, 0.02);
    zeilen(cx, "rgba(60, 60, 60, 0.4)", -0.26, [0.52, 0.44, 0.5], -0.34, 0.1);
    zeilen(cx, "rgba(60, 60, 60, 0.4)", -0.26, [0.52, 0.36], 0.2, 0.1);
    flaeche(cx, farbe, -0.42, 0.02, 0.84, 0.05, 0.02);
  },
  karteikarte(cx, farbe) {
    flaeche(cx, farbe, -0.42, -0.4, 0.3, 0.2, 0.04);
    flaeche(cx, PAPIER, -0.5, -0.3, 1, 0.66, 0.03);
    flaeche(cx, "#c9493d", -0.5, -0.14, 1, 0.025, 0);
    zeilen(cx, "rgba(60, 90, 140, 0.55)", -0.42, [0.8, 0.8, 0.55], -0.03, 0.12);
  },
  zettel(cx, farbe) {
    cx.fillStyle = farbe;
    cx.beginPath();
    cx.moveTo(-0.42, -0.42);
    cx.lineTo(0.42, -0.42);
    cx.lineTo(0.42, 0.2);
    cx.lineTo(0.2, 0.42);
    cx.lineTo(-0.42, 0.42);
    cx.fill();
    cx.fillStyle = "rgba(0, 0, 0, 0.22)";
    cx.beginPath();
    cx.moveTo(0.42, 0.2);
    cx.lineTo(0.2, 0.2);
    cx.lineTo(0.2, 0.42);
    cx.fill();
    zeilen(cx, "rgba(0, 0, 0, 0.38)", -0.3, [0.56, 0.46, 0.3], -0.16, 0.14);
    cx.fillStyle = "#d8402f";
    cx.beginPath();
    cx.arc(0, -0.33, 0.07, 0, 7);
    cx.fill();
  },
};

const fertig = new Map<string, HTMLCanvasElement>();

/** Fertiges Bild eines Teilchens. Es entsteht einmal je Form und Farbe, danach wird nur noch kopiert. */
export function stempel(form: Exclude<Form, "funke">, farbe: string): HTMLCanvasElement {
  const schluessel = form + farbe;
  const da = fertig.get(schluessel);
  if (da) return da;
  const neu = document.createElement("canvas");
  neu.width = neu.height = KANTE;
  const cx = neu.getContext("2d");
  if (cx) {
    cx.setTransform(KANTE, 0, 0, KANTE, KANTE / 2, KANTE / 2);
    ZEICHNER[form](cx, farbe);
  }
  fertig.set(schluessel, neu);
  return neu;
}
