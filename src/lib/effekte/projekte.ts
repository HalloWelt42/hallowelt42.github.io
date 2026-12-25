import type { Art, Effekt, Quelle } from "./modell";

/** Bewegung und Klickeffekt je großem Projekt. Nur hier stehen Farben, Mengen und die Stellen im Motiv. */

const UEBERALL: Quelle = { x: [0, 1], y: [0, 1] };

/** Staub im Lampenlicht: schwebt kaum merklich und glimmt auf. */
const staub = (farben: Art["farben"], anzahl: number, tempo: Art["tempo"] = [3, 14]): Art => ({
  form: "schein", farben, anzahl, groesse: [3, 9], dauer: [5, 11], tempo, pendeln: [2, 9], flimmern: true, deckkraft: 0.75,
});

/** Papier, das hochfliegt, sich dreht und wieder sinkt. */
const papier = (form: Art["form"], farben: Art["farben"], groesse: Art["groesse"]): Art => ({
  form, farben, groesse, anzahl: 13, dauer: [1.3, 1.9], richtung: [-125, -55], tempo: [230, 400], schwere: 430, bremse: 0.7,
  lage: [-40, 40], drehen: [-150, 150], flattern: 0.55, pendeln: [-30, 30],
});

const rakete = (farbe: string): Art => ({ form: "funke", farben: [farbe, farbe, farbe, "#ffffff"], anzahl: 34, groesse: [1, 1], dauer: [0.7, 1.1], tempo: [60, 150], schwere: 90, bremse: 0.9 });
const fern = (farbe: string): Art => ({ ...rakete(farbe), farben: [farbe, farbe, "#fff6dd"], anzahl: 48, groesse: [0.8, 1.2], dauer: [1.3, 2.1], tempo: [45, 130], schwere: 32 });

/** Rote Lämpchen am Gerät, im Motiv gemessen */
const LAEMPCHEN = [[0.337, 0.577], [0.3, 0.741], [0.328, 0.746], [0.355, 0.75], [0.383, 0.756], [0.412, 0.763], [0.443, 0.767], [0.505, 0.776], [0.536, 0.782], [0.566, 0.787], [0.628, 0.795], [0.658, 0.798]] as const;

export const EFFEKTE: Readonly<Record<string, Effekt>> = {
  puzzta: {
    wurf: [{ ab: "kante", art: { form: "puzzle", farben: ["#ffb347", "#f29ec4", "#7fc4a4", "#6fb4ea", "#f3f1ec"], anzahl: 16, groesse: [16, 30], dauer: [1.1, 1.6], richtung: [-125, -55], tempo: [180, 350], schwere: 480, lage: [0, 360], drehen: [-170, 170] } }],
    spiel: { stroeme: [{ quelle: { x: [0, 1.1], y: [-0.05, 0.75] }, art: { form: "bluete", farben: ["#f7b9d3", "#f29ec4", "#ffd3e4"], anzahl: 30, groesse: [8, 17], dauer: [6, 10], richtung: [95, 130], tempo: [22, 52], lage: [0, 360], drehen: [-60, 60], flattern: 0.22, pendeln: [8, 26], deckkraft: 0.9 } }] },
  },
  countdown: {
    wurf: [
      { ab: { x: 0.2, hoch: [28, 58] }, art: rakete("#ffc766") },
      { ab: { x: 0.55, hoch: [28, 58] }, verzug: 0.16, art: rakete("#ff7a9a") },
      { ab: { x: 0.85, hoch: [28, 58] }, verzug: 0.32, art: rakete("#7fd0ff") },
    ],
    spiel: {
      stroeme: [{ quelle: UEBERALL, art: { form: "schein", farben: ["#ffe2a8", "#cfe4ff"], anzahl: 26, groesse: [4, 11], dauer: [2.5, 5], flimmern: true } }],
      ereignis: { alle: [1.1, 2.6], quelle: { x: [0.3, 0.92], y: [0.1, 0.5] }, arten: [fern("#ffc766"), fern("#7fb6ff"), fern("#ff9fb4")] },
    },
  },
  strombrise: {
    wurf: [
      // Kleine Windräder heben ab und treiben mit dem Wind davon
      { ab: "kante", art: { form: "rotor", farben: ["#ffffff", "#e6f0f7", "#cfe3f2"], anzahl: 11, groesse: [30, 58], dauer: [1.5, 2.3], richtung: [-105, -35], tempo: [120, 270], bremse: 0.6, lage: [0, 120], drehen: [240, 620], pendeln: [10, 60] } },
      { ab: "kante", art: { form: "blitz", farben: ["#d8ff5a", "#ffd45c", "#f4ffc9"], anzahl: 9, groesse: [16, 28], dauer: [0.7, 1.2], richtung: [-140, -40], tempo: [160, 330], schwere: 260, lage: [-18, 18] } },
    ],
    // Lichter der Stadt unten im Tal, darüber Pollen und Staub im Wind
    spiel: { stroeme: [
      { quelle: { x: [0.47, 0.98], y: [0.625, 0.7] }, art: { form: "schein", farben: ["#ffb14a", "#ffd79a", "#fff0cf"], anzahl: 34, groesse: [4, 10], dauer: [2, 5], flimmern: true } },
      { quelle: { x: [-0.05, 0.9], y: [0.15, 0.85] }, art: { form: "schein", farben: ["#ffe2b8", "#cfe4ff"], anzahl: 26, groesse: [3, 7], dauer: [4, 8], richtung: [-8, 4], tempo: [45, 120], pendeln: [4, 14], flimmern: true, deckkraft: 0.6 } },
    ] },
  },
  sternenwarte: {
    wurf: [
      // Sternschnuppen schießen schräg davon, dazu funkeln Sterne auf
      { ab: "kante", art: { form: "funke", farben: ["#ffffff", "#bcd4ff", "#ffd9a0"], anzahl: 18, groesse: [1, 1.5], dauer: [0.7, 1.2], richtung: [-60, -20], tempo: [260, 520], bremse: 0.5 } },
      { ab: "kante", art: { form: "stern", farben: ["#fff3d0", "#bcd4ff", "#e6a4ff", "#ff9fb4"], anzahl: 12, groesse: [10, 24], dauer: [1.1, 1.8], richtung: [-130, -50], tempo: [90, 230], schwere: 60, bremse: 0.7, lage: [0, 90], drehen: [-80, 80], flimmern: true } },
    ],
    // Sterne am Himmel über dem Teleskop
    spiel: { stroeme: [{ quelle: { x: [0.05, 1], y: [0, 0.55] }, art: { form: "schein", farben: ["#ffffff", "#cfe0ff", "#ffe6c0"], anzahl: 46, groesse: [3, 8], dauer: [2.5, 6], flimmern: true } }] },
  },
  radiohub: {
    wurf: [
      { ab: "kante", art: { form: "note", farben: ["#ffd08a", "#ffb347", "#f3f1ec"], anzahl: 7, groesse: [20, 32], dauer: [1.4, 2.1], richtung: [-115, -65], tempo: [90, 170], bremse: 0.35, lage: [-14, 14], pendeln: [-60, 60] } },
      { ab: "kante", art: { form: "achtel", farben: ["#ffd08a", "#ff9d1c", "#f3f1ec"], anzahl: 8, groesse: [20, 34], dauer: [1.3, 2], richtung: [-120, -60], tempo: [110, 200], bremse: 0.35, lage: [-14, 14], pendeln: [-60, 60] } },
    ],
    // Regen läuft an der Scheibe hinter dem Radio herunter
    spiel: { stroeme: [{ quelle: { x: [0.45, 0.99], y: [0, 0.2] }, art: { form: "tropfen", farben: ["#a9c6dc", "#d5e6f2"], anzahl: 26, groesse: [7, 15], dauer: [1.6, 3.4], richtung: [88, 92], tempo: [18, 60], schwere: 8, deckkraft: 0.6 } }] },
  },
  markdowncraft: {
    wurf: [{ ab: "kante", art: { form: "tropfen", farben: ["#4c7dff", "#2f5be0", "#86a8ff"], anzahl: 26, groesse: [9, 26], dauer: [0.7, 1.2], richtung: [-160, -20], tempo: [130, 380], schwere: 720, wachsen: 0.6 } }],
    spiel: { stroeme: [{ quelle: { x: [0.52, 0.92], y: [0.12, 0.62] }, art: staub(["#ffdf9f", "#ffeecb"], 34) }] },
  },
  "hifi-regler": {
    wurf: [
      { ab: "umriss", art: { form: "funke", farben: ["#fff2cf", "#ffc766", "#ff9d1c", "#ff6a13"], anzahl: 60, groesse: [0.8, 1.2], dauer: [0.45, 0.8], tempo: [90, 210], bremse: 1.6 } },
      { ab: "umriss", verzug: 0.1, art: { form: "schein", farben: ["#ffd08a"], anzahl: 24, groesse: [8, 16], dauer: [0.4, 0.7], tempo: [30, 70] } },
    ],
    spiel: { stroeme: [
      { quelle: { punkte: LAEMPCHEN }, art: { form: "schein", farben: ["#ff3a2a"], anzahl: 14, groesse: [20, 40], dauer: [0.5, 1.6], deckkraft: 0.85 } },
      { quelle: { x: [0.4, 1], y: [0.05, 0.6] }, art: staub(["#d9dde2"], 12) },
    ] },
  },
  designkatalog: {
    wurf: [{ ab: "kante", art: papier("farbkarte", ["#d9774b", "#e8b04a", "#5f9e8a", "#4a7fb5", "#8a5fa8", "#c7566b"], [26, 42]) }],
    spiel: { stroeme: [{ quelle: { x: [0.3, 1], y: [0.05, 0.8] }, art: staub(["#fff1dc", "#e9d3b4"], 30) }] },
  },
  strukturblick: {
    wurf: [{ ab: "kante", art: { form: "punkt", farben: ["#7fd0ff", "#2f9bff", "#ffffff"], anzahl: 18, groesse: [6, 12], dauer: [1.2, 1.8], richtung: [-165, -15], tempo: [90, 260], bremse: 1.4 }, faden: { farbe: "#7fd0ff", weite: 96 } }],
    spiel: { stroeme: [{ quelle: { x: [0, 1], y: [0.5, 0.75] }, art: { form: "schein", farben: ["#8fd8ff", "#4fb0ff"], anzahl: 46, groesse: [4, 11], dauer: [3, 6], richtung: [-95, -85], tempo: [14, 60], flimmern: true } }] },
  },
  tubevault: {
    wurf: [{ ab: "kante", art: { ...papier("film", ["#ffb347", "#ff8a5c", "#8fb7d9"], [40, 62]), anzahl: 10, flattern: 0.35 } }],
    // Staub im Lichtstrahl des Projektors
    spiel: { stroeme: [
      { quelle: { x: [0.59, 0.72], y: [0.43, 0.55] }, art: { ...staub(["#fff3d6", "#ffe2ae"], 34, [6, 26]), richtung: [-50, 5], dauer: [3, 6] } },
      { quelle: { x: [0.4, 1], y: [0.1, 0.8] }, art: staub(["#d8cdb8"], 14) },
    ] },
  },
  buecherfreunde: {
    wurf: [{ ab: "kante", art: { ...papier("seite", ["#f4ecd8", "#efe2c4"], [28, 44]), schwere: 210, tempo: [170, 330], dauer: [1.5, 2.2] } }],
    // Funken aus dem Kamin
    spiel: { stroeme: [
      { quelle: { x: [0.685, 0.755], y: [0.56, 0.63] }, art: { form: "schein", farben: ["#ffb14a", "#ff7a1c", "#ffd79a"], anzahl: 26, groesse: [3, 8], dauer: [1.6, 3.6], richtung: [-105, -75], tempo: [18, 60], pendeln: [6, 22], flimmern: true } },
      { quelle: { x: [0.4, 1], y: [0.1, 0.8] }, art: staub(["#ffcf8a"], 14) },
    ] },
  },
  nachschlag: {
    wurf: [{ ab: "kante", art: papier("karteikarte", ["#5fa06f", "#d99a3f", "#5b8fc0"], [34, 52]) }],
    spiel: { stroeme: [{ quelle: { x: [0.36, 0.72], y: [0.44, 0.78] }, art: staub(["#ffe9b0", "#fff6d8"], 34) }] },
  },
  pinnwand: {
    wurf: [{ ab: "kante", art: papier("zettel", ["#f2d25c", "#f28fa8", "#8fd19a", "#8fbde8", "#f5b56b"], [26, 42]) }],
    spiel: { stroeme: [{ quelle: { x: [0.44, 0.84], y: [0.2, 0.75] }, art: staub(["#ffe9bd", "#fff5dc"], 34) }] },
  },
  kellerwolke: {
    wurf: [{ ab: "kante", art: { form: "wolke", farben: ["#e9f4ff", "#bfe0ff", "#ffffff"], anzahl: 13, groesse: [34, 64], dauer: [1.4, 2.2], richtung: [-135, -45], tempo: [60, 170], bremse: 0.9, wachsen: 1.7, pendeln: [-16, 16], deckkraft: 0.85 } }],
    // Unter der Wolke rieselt Licht
    spiel: { stroeme: [{ quelle: { x: [0.38, 0.62], y: [0.5, 0.62] }, art: { form: "schein", farben: ["#9fd4ff", "#e2f3ff"], anzahl: 38, groesse: [3, 9], dauer: [2.5, 5], richtung: [80, 100], tempo: [12, 40], pendeln: [3, 12], flimmern: true } }] },
  },
  scanstation: {
    wurf: [{ ab: "kante", art: papier("blatt", ["#59d38a", "#4cc3e0"], [28, 46]) }],
    spiel: { stroeme: [{ quelle: { x: [0.3, 1], y: [0.02, 0.8] }, art: staub(["#fff3dd", "#ffe3b8"], 34) }] },
  },
  favmanager: {
    wurf: [
      { ab: "kante", art: { form: "stern", farben: ["#ffd45c", "#ffb347", "#fff2c4"], anzahl: 16, groesse: [14, 30], dauer: [1.1, 1.7], richtung: [-140, -40], tempo: [150, 330], schwere: 260, lage: [0, 72], drehen: [-140, 140] } },
      { ab: "kante", art: { form: "schein", farben: ["#fff6d8"], anzahl: 18, groesse: [5, 12], dauer: [0.8, 1.5], richtung: [-150, -30], tempo: [80, 260], schwere: 120, flimmern: true } },
    ],
    // Lichter der Städte und Sterne daneben
    spiel: { stroeme: [
      { quelle: { x: [0.45, 1], y: [0.2, 0.85] }, art: { form: "schein", farben: ["#ffae4a", "#ffd08a"], anzahl: 40, groesse: [4, 10], dauer: [1.5, 4], flimmern: true } },
      { quelle: { x: [0, 0.42], y: [0, 1] }, art: { form: "schein", farben: ["#ffffff", "#cfe0ff"], anzahl: 24, groesse: [3, 8], dauer: [2, 5], flimmern: true } },
    ] },
  },
};
