/** Rechnet auf rohen Bildpunkten (RGBA), damit es in jedem Browser gleich aussieht: Canvas-Filter kann nicht jeder. */

/** Drei Durchgänge mit einem Kasten sehen aus wie eine echte Gaußsche Unschärfe. */
const DURCHGAENGE = 3;
const KANAELE = 4;

/** Halbe Kastenbreite, mit der die Durchgänge zusammen auf die gewünschte Streuung kommen. */
const kasten = (streuung: number): number => Math.max(1, Math.round((Math.sqrt((12 * streuung ** 2) / DURCHGAENGE + 1) - 1) / 2));

/** Mittelt eine Zeile oder Spalte mit laufender Summe. Am Rand zählt der letzte Bildpunkt weiter. */
function mitteln(von: Uint8ClampedArray, nach: Uint8ClampedArray, start: number, schritt: number, anzahl: number, halb: number): void {
  const wert = (i: number) => von[start + Math.min(anzahl - 1, Math.max(0, i)) * schritt] ?? 0;
  let summe = 0;
  for (let i = -halb; i <= halb; i++) summe += wert(i);
  for (let i = 0; i < anzahl; i++) {
    nach[start + i * schritt] = summe / (2 * halb + 1);
    summe += wert(i + halb + 1) - wert(i - halb);
  }
}

export function weichzeichnen(punkte: Uint8ClampedArray, breite: number, hoehe: number, streuung: number): void {
  const halb = kasten(streuung);
  const zwischen = new Uint8ClampedArray(punkte.length);
  for (let n = 0; n < DURCHGAENGE; n++) {
    for (let k = 0; k < KANAELE; k++) {
      for (let y = 0; y < hoehe; y++) mitteln(punkte, zwischen, y * breite * KANAELE + k, KANAELE, breite, halb);
      for (let x = 0; x < breite; x++) mitteln(zwischen, punkte, x * KANAELE + k, breite * KANAELE, hoehe, halb);
    }
  }
}

/** Nimmt Farbe zurück wie der CSS-Filter saturate(), mit denselben Gewichten. */
export function entsaettigen(punkte: Uint8ClampedArray, anteil: number): void {
  for (let i = 0; i < punkte.length; i += KANAELE) {
    const [r = 0, g = 0, b = 0] = punkte.subarray(i, i + 3);
    const grau = (0.213 * r + 0.715 * g + 0.072 * b) * (1 - anteil);
    punkte[i] = grau + r * anteil;
    punkte[i + 1] = grau + g * anteil;
    punkte[i + 2] = grau + b * anteil;
  }
}
