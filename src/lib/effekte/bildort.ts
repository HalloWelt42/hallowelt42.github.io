import { groesste, type Szenenbild } from "../bilder/modell";
import type { Rechteck } from "./modell";
import type { Ort } from "./welt";

/** Rechnet eine Stelle im Motiv (Anteile 0 bis 1) in Bildpunkte um, so wie das Bild seine Fläche füllt. */
export function bildort(szene: Szenenbild, hochformat: boolean, { breite, hoehe }: Pick<Rechteck, "breite" | "hoehe">): (u: number, v: number) => Ort {
  const quer = groesste(szene.motiv);
  const bild = hochformat ? groesste(szene.hoch) : quer;
  // Das Hochformat ist ein Streifen aus dem Motiv, siehe werkzeug/bilder.py
  const streifen = hochformat ? bild.breite / bild.hoehe / (quer.breite / quer.hoehe) : 1;
  const links = Math.min(Math.max(szene.mitte - streifen / 2, 0), 1 - streifen);
  const mass = Math.max(breite / bild.breite, hoehe / bild.hoehe);
  const [b, h] = [bild.breite * mass, bild.hoehe * mass];
  return (u, v) => [(breite - b) / 2 + ((u - (hochformat ? links : 0)) / streifen) * b, (hoehe - h) / 2 + v * h];
}
