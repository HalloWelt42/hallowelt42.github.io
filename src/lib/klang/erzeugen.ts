/** Die Tastenklänge der Seite. Sie werden im Browser errechnet, es gibt keine Klangdateien. */
export type Klangname = "raste" | "tastendruck";

interface Bauplan {
  /** Länge in Sekunden */
  readonly dauer: number;
  /** Höchster Ausschlag nach dem Angleichen, 0 bis 1 */
  readonly pegel: number;
  readonly bauen: (c: BaseAudioContext) => void;
}

const BAUPLAENE: Record<Klangname, Bauplan> = {
  // Zeiger über einer Taste: so kurz, dass es bei schnellem Hin und Her nicht stört
  raste: {
    dauer: 0.08,
    pegel: 0.55,
    bauen(c) {
      rauschen(c, { ab: 0, dauer: 0.012, von: 4200, guete: 2, pegel: 1 });
      ton(c, { ab: 0, dauer: 0.014, von: 1500, bis: 900, pegel: 0.35, form: "triangle" });
    },
  },
  // Klick: Drücken und Loslassen einer mechanischen Taste
  tastendruck: {
    dauer: 0.24,
    pegel: 0.55,
    bauen(c) {
      rauschen(c, { ab: 0, dauer: 0.022, von: 1300, bis: 1100, guete: 1.2, pegel: 1 });
      ton(c, { ab: 0, dauer: 0.05, von: 180, bis: 110, pegel: 0.8, form: "sine" });
      rauschen(c, { ab: 0.095, dauer: 0.014, von: 2300, guete: 1.6, pegel: 0.4 });
    },
  },
};

const RATE = 44100;
const ANSTIEG = 0.001;
const STILLE = 0.0001;

/** Rechnet alle Klänge vorab fertig, damit beim Drücken nichts mehr zu laden ist. */
export async function klaengeErzeugen(): Promise<Record<Klangname, AudioBuffer>> {
  const namen = Object.keys(BAUPLAENE) as Klangname[];
  const paare = await Promise.all(namen.map(async (name) => [name, await erzeugen(BAUPLAENE[name])] as const));
  return Object.fromEntries(paare) as Record<Klangname, AudioBuffer>;
}

async function erzeugen({ dauer, pegel, bauen }: Bauplan): Promise<AudioBuffer> {
  const c = new OfflineAudioContext(1, Math.ceil(RATE * dauer), RATE);
  bauen(c);
  const klang = await c.startRendering();
  angleichen(klang.getChannelData(0), pegel);
  return klang;
}

export function angleichen(werte: Float32Array, pegel: number): void {
  const spitze = werte.reduce((hoechster, w) => Math.max(hoechster, Math.abs(w)), 0);
  if (spitze === 0) return;
  for (let i = 0; i < werte.length; i++) werte[i]! *= pegel / spitze;
}

interface Verlauf {
  ab: number;
  dauer: number;
  von: number;
  bis?: number;
  pegel: number;
}

function huelle(c: BaseAudioContext, { ab, dauer, pegel }: Verlauf): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(STILLE, ab);
  g.gain.linearRampToValueAtTime(pegel, ab + ANSTIEG);
  g.gain.exponentialRampToValueAtTime(STILLE, ab + ANSTIEG + dauer);
  g.connect(c.destination);
  return g;
}

function gleiten(frequenz: AudioParam, { ab, dauer, von, bis = von }: Verlauf): void {
  frequenz.setValueAtTime(von, ab);
  frequenz.exponentialRampToValueAtTime(bis, ab + dauer);
}

function ton(c: BaseAudioContext, v: Verlauf & { form: OscillatorType }): void {
  const quelle = c.createOscillator();
  quelle.type = v.form;
  gleiten(quelle.frequency, v);
  quelle.connect(huelle(c, v));
  quelle.start(v.ab);
  quelle.stop(v.ab + v.dauer + 0.02);
}

function rauschen(c: BaseAudioContext, v: Verlauf & { guete: number }): void {
  const quelle = c.createBufferSource();
  const filter = c.createBiquadFilter();
  quelle.buffer = c.createBuffer(1, Math.ceil(c.sampleRate * (v.dauer + 0.02)), c.sampleRate);
  const werte = quelle.buffer.getChannelData(0);
  for (let i = 0; i < werte.length; i++) werte[i] = Math.random() * 2 - 1;
  filter.type = "bandpass";
  filter.Q.value = v.guete;
  gleiten(filter.frequency, v);
  quelle.connect(filter).connect(huelle(c, v));
  quelle.start(v.ab);
}
