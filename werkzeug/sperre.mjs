// Letzte Prüfung der fertigen Seite vor der Auslieferung:  node werkzeug/sperre.mjs dist
//
// Bricht ab, wenn etwas Privates in der Seite steht (Adressen im Heimnetz, Heimpfade, E-Mail-Adressen, nicht öffentliche
// Repos), wenn ein Link ins Leere führt oder wenn ein Ordner einer anderen Seite des Kontos die Adresse wegnimmt.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const KONTO = "HalloWelt42";
const SEITE = "https://hallowelt42.github.io";
const TEXTDATEIEN = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg", ".webmanifest", ".txt", ".xml"]);

/** @type {Readonly<Record<string, RegExp>>} */
const PRIVAT = {
  "Adresse im Heimnetz": /\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/g,
  "Name im Heimnetz": /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:lan|local|home|fritz\.box)\b(?![\w(])/g,
  Heimpfad: /\/(?:Users|home)\/[\w.-]+/g,
  "E-Mail-Adresse": /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi,
};

const [ordner] = process.argv.slice(2);
if (!ordner || !existsSync(join(ordner, "index.html"))) throw new Error("Aufruf: node werkzeug/sperre.mjs <Ordner der fertigen Seite>");

const GEHEIM = process.env.AUSGABE ? new URL(process.env.AUSGABE).hostname : "";
const dateien = readdirSync(ordner, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
/** @type {Set<string>} */
const befunde = new Set();
/** @type {Map<string, string>} */
const ziele = new Map();

for (const datei of dateien) {
  const name = relative(ordner, datei);
  if (extname(datei) === ".pdf" && readFileSync(datei).subarray(0, 5).toString() !== "%PDF-") befunde.add(`${name}: kein PDF`);
  if (extname(datei) === ".epub" && readFileSync(datei).subarray(30, 58).toString() !== "mimetypeapplication/epub+zip") befunde.add(`${name}: kein EPUB`);
  if (!TEXTDATEIEN.has(extname(datei))) continue;
  const text = readFileSync(datei, "utf8");
  for (const [art, muster] of Object.entries(PRIVAT)) for (const [fund] of text.matchAll(muster)) befunde.add(`${name}: ${art} ${fund}`);
  if (GEHEIM && text.includes(GEHEIM)) befunde.add(`${name}: enthält einen Wert, der nicht im Klartext stehen darf`);
  if (extname(datei) !== ".html") continue;
  for (const [, wert] of text.matchAll(/\s(?:href|src|content)="((?:\/|https:\/\/)[^"]+)"/g)) ziele.set(wert.replaceAll("&amp;", "&"), name);
  for (const [, werte] of text.matchAll(/\ssrcset="([^"]+)"/g)) for (const w of werte.replace(/data:\S+/g, "").split(",").filter((w) => /^\s*(?:\/|https:)/.test(w))) ziele.set(w.trim().split(" ")[0], name);
}

/** Liegt hinter einer eigenen Adresse eine Datei? @param {string} pfad */
function vorhanden(pfad) {
  const datei = join(ordner, decodeURIComponent(pfad));
  return existsSync(datei) && (statSync(datei).isFile() || existsSync(join(datei, "index.html")));
}

/** Antwortet die Adresse ohne Anmeldung? @param {string} adresse */
async function antwortet(adresse) {
  for (let versuch = 0; versuch < 3; versuch++) {
    const antwort = await fetch(adresse, { method: "HEAD", redirect: "follow" }).catch(() => undefined);
    if (antwort && antwort.status < 500 && antwort.status !== 429) return antwort.ok;
    await new Promise((weiter) => setTimeout(weiter, 2000 * (versuch + 1)));
  }
  return false;
}

/** Repos mit eigener Seite; ihr Name geht einem gleichnamigen Ordner dieser Seite vor. */
async function seitenNebenan() {
  const kopf = process.env.GH_TOKEN ? { authorization: `Bearer ${process.env.GH_TOKEN}` } : {};
  const namen = [];
  for (let blatt = 1; ; blatt++) {
    const antwort = await fetch(`https://api.github.com/users/${KONTO}/repos?per_page=100&page=${blatt}`, { headers: kopf });
    if (!antwort.ok) throw new Error(`Liste der Repos: ${antwort.status}`);
    const repos = /** @type {{ name: string, has_pages: boolean }[]} */ (await antwort.json());
    namen.push(...repos.filter((r) => r.has_pages).map((r) => r.name.toLowerCase()));
    if (repos.length < 100) return new Set(namen);
  }
}

const nebenan = await seitenNebenan();
for (const name of readdirSync(ordner)) if (nebenan.has(name.toLowerCase())) befunde.add(`${name}: so heißt schon eine andere Seite des Kontos`);

const draussen = [];
for (const [ziel, datei] of ziele) {
  const { origin, pathname } = new URL(ziel, SEITE);
  const oben = pathname.split("/")[1]?.toLowerCase() ?? "";
  if (origin === SEITE && !nebenan.has(oben)) {
    if (!vorhanden(pathname)) befunde.add(`${datei}: ${ziel} gibt es nicht`);
  } else if (origin === SEITE || ziel.startsWith(`https://github.com/${KONTO}`)) draussen.push({ ziel, datei });
}
await Promise.all(draussen.map(async ({ ziel, datei }) => {
  if (!(await antwortet(ziel))) befunde.add(`${datei}: ${ziel} ist nicht öffentlich erreichbar`);
}));

console.log(`${dateien.length} Dateien, ${ziele.size} Ziele, davon ${draussen.length} auf anderen Seiten des Kontos geprüft`);
if (befunde.size) {
  console.error(`Gesperrt, ${befunde.size} Befunde:\n  ${[...befunde].join("\n  ")}`);
  process.exit(1);
}
