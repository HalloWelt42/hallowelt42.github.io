import type { Art, Form, Rechteck, Salve, Spanne, Wurf } from "./modell";

export type Ort = readonly [x: number, y: number];

export interface Teilchen {
  form: Form;
  farbe: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  groesse: number;
  winkel: number;
  dreh: number;
  /** Alter und Lebensdauer in Sekunden; vor "verzug" ist es noch nicht zu sehen */
  alter: number;
  dauer: number;
  verzug: number;
  phase: number;
  pendel: number;
  readonly art: Art;
  readonly faden: Salve["faden"];
  readonly strom: Strom | undefined;
}

interface Strom {
  readonly art: Art;
  readonly ort: () => Ort;
  alter: number;
  offen: boolean;
}

const BOGEN = Math.PI / 180;
/** So lange blendet ein Strom ein und beim Loslassen aus. */
const BLENDE = 0.6;
/** Rund um die Taste starten die Teilchen nacheinander, der Kreis schließt sich in dieser Zeit. */
const KREIS = 0.3;

/** Rechnet die Teilchen, ohne etwas zu zeichnen. Kennt keine Projekte und keine Seite. */
export class Welt {
  readonly teilchen: Teilchen[] = [];
  readonly #stroeme: Strom[] = [];

  constructor(
    readonly hoechstens: number,
    readonly zufall: () => number = Math.random,
  ) {}

  /** Klickeffekt an einer Taste. */
  werfen(wurf: Wurf, taste: Rechteck): void {
    for (const { ab, verzug = 0, art, faden } of wurf) {
      const punkt: Ort | undefined = typeof ab === "object" ? [taste.x + taste.breite * ab.x, taste.y - this.#aus(ab.hoch)] : undefined;
      for (let i = 0; i < art.anzahl; i++) {
        const anteil = i / art.anzahl;
        if (ab === "umriss") {
          const w = anteil * 2 * Math.PI - Math.PI / 2;
          const ort: Ort = [taste.x + taste.breite * (0.5 + 0.54 * Math.cos(w)), taste.y + taste.hoehe * (0.5 + 0.75 * Math.sin(w))];
          this.#dazu(art, ort, { winkel: w / BOGEN + 65, verzug: verzug + anteil * KREIS, faden });
        } else {
          const ort = punkt ?? [taste.x + 10 + this.zufall() * (taste.breite - 20), taste.y + 8];
          this.#dazu(art, ort, { ...(punkt ? { winkel: anteil * 360 } : {}), verzug, faden });
        }
      }
    }
  }

  /** Ein Ausbruch an einer Stelle, etwa ein fernes Feuerwerk. */
  zuenden(art: Art, ort: Ort): void {
    for (let i = 0; i < art.anzahl; i++) this.#dazu(art, ort, { winkel: (i / art.anzahl) * 360, verzug: 0, faden: undefined });
  }

  /** Teilchen, die ständig da sind: Vergeht eins, beginnt es an einer neuen Stelle von vorn. */
  stroemen(art: Art, ort: () => Ort, anteil = 1): void {
    const strom: Strom = { art, ort, alter: 0, offen: true };
    this.#stroeme.push(strom);
    for (let i = 0; i < Math.round(art.anzahl * anteil); i++) {
      const t = this.#dazu(art, ort(), { verzug: 0, faden: undefined, strom });
      if (t) t.alter = this.zufall() * t.dauer;
    }
  }

  /** Lässt alle Ströme ausklingen. */
  loslassen(): void {
    for (const s of this.#stroeme) s.offen = false;
    this.#stroeme.length = 0;
    for (const t of this.teilchen) {
      if (t.strom) t.dauer = Math.min(t.dauer, t.alter + BLENDE);
    }
  }

  schritt(dt: number): void {
    for (const s of this.#stroeme) s.alter += dt;
    let bleibt = 0;
    for (const t of this.teilchen) {
      if (t.verzug > 0) t.verzug -= dt;
      else this.#bewegen(t, dt);
      if (t.alter >= t.dauer && t.strom?.offen) this.#neu(t, t.strom);
      if (t.alter < t.dauer) this.teilchen[bleibt++] = t;
    }
    this.teilchen.length = bleibt;
  }

  #bewegen(t: Teilchen, dt: number): void {
    const halt = Math.max(0, 1 - (t.art.bremse ?? 0) * dt);
    t.alter += dt;
    t.vy += (t.art.schwere ?? 0) * dt;
    t.vx *= halt;
    t.vy *= halt;
    t.x += (t.vx + t.pendel * Math.cos(t.phase + t.alter * 2.2)) * dt;
    t.y += t.vy * dt;
    t.winkel += t.dreh * dt;
  }

  #dazu(art: Art, ort: Ort, start: { winkel?: number; verzug: number; faden: Salve["faden"]; strom?: Strom }): Teilchen | undefined {
    if (this.teilchen.length >= this.hoechstens) return undefined;
    const farbe = art.farben[Math.floor(this.zufall() * art.farben.length)] ?? art.farben[0];
    const t: Teilchen = { form: art.form, farbe, art, faden: start.faden, strom: start.strom, verzug: start.verzug, ...this.#flug(art, ort, start.winkel) };
    this.teilchen.push(t);
    return t;
  }

  #neu(t: Teilchen, strom: Strom): void {
    Object.assign(t, this.#flug(strom.art, strom.ort(), undefined));
  }

  #flug(art: Art, [x, y]: Ort, winkel: number | undefined) {
    const richtung = (winkel ?? this.#aus(art.richtung ?? [-180, 180])) * BOGEN;
    const tempo = this.#aus(art.tempo ?? [0, 0]);
    return {
      x,
      y,
      vx: Math.cos(richtung) * tempo,
      vy: Math.sin(richtung) * tempo,
      groesse: this.#aus(art.groesse),
      winkel: this.#aus(art.lage ?? [0, 0]) * BOGEN,
      dreh: this.#aus(art.drehen ?? [0, 0]) * BOGEN,
      alter: 0,
      dauer: this.#aus(art.dauer),
      phase: this.zufall() * 2 * Math.PI,
      pendel: this.#aus(art.pendeln ?? [0, 0]),
    };
  }

  #aus([von, bis]: Spanne): number {
    return von + this.zufall() * (bis - von);
  }
}

/** Deckkraft eines Teilchens: Ströme kommen und gehen weich, ein Wurf ist sofort da und verlischt. */
export function deckkraft(t: Teilchen): number {
  if (t.verzug > 0) return 0;
  const rest = Math.max(0, 1 - t.alter / t.dauer);
  const verlauf = t.strom ? Math.min(1, 4 * rest, (4 * t.alter) / t.dauer) * Math.min(1, t.strom.alter / BLENDE) : rest ** 0.7;
  const flimmern = t.art.flimmern ? 0.55 + 0.45 * Math.sin(t.phase + t.alter * 3.4) : 1;
  return verlauf * flimmern * (t.art.deckkraft ?? 1);
}
