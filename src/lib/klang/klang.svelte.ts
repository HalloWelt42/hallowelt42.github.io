import { klaengeErzeugen, type Klangname } from "./erzeugen";

/** Vorsilbe hw42, weil sich alle Seiten des Kontos denselben Browserspeicher teilen. */
const SCHLUESSEL = "hw42.ton";
const LAUTSTAERKE = 0.5;

/** Ton der Tasten: an, bis jemand ihn abschaltet. Hörbar wird er erst nach dem ersten Klick, das verlangt der Browser. */
class Klang {
  an = $state(true);
  #klaenge: Record<Klangname, AudioBuffer> | undefined;
  #kontext: AudioContext | undefined;
  #ausgang: GainNode | undefined;

  /** Einmal beim Start der Seite: Wahl lesen, Klänge vorrechnen, auf die erste Bedienung warten. */
  async vorbereiten(): Promise<void> {
    this.an = lesen() !== "aus";
    const wecken = () => this.#wecken();
    addEventListener("pointerdown", wecken, { capture: true });
    addEventListener("keydown", wecken, { capture: true });
    try {
      this.#klaenge = await klaengeErzeugen();
    } catch {
      // ohne Klangausgabe bleibt die Seite stumm und sonst unverändert
    }
  }

  umschalten(): void {
    this.an = !this.an;
    merken(this.an ? "an" : "aus");
  }

  spielen(name: Klangname): void {
    if (!this.an || !this.#klaenge || !this.#ausgang || this.#kontext?.state !== "running") return;
    const quelle = this.#kontext.createBufferSource();
    quelle.buffer = this.#klaenge[name];
    quelle.connect(this.#ausgang);
    quelle.start();
  }

  #wecken(): void {
    if (!this.an) return;
    if (!this.#kontext) {
      this.#kontext = new AudioContext({ latencyHint: "interactive" });
      this.#ausgang = this.#kontext.createGain();
      this.#ausgang.gain.value = LAUTSTAERKE;
      this.#ausgang.connect(this.#kontext.destination);
    }
    if (this.#kontext.state !== "running") void this.#kontext.resume().catch(() => undefined);
  }
}

export const klang = new Klang();

// Im privaten Fenster kann der Speicher gesperrt sein; dann gilt die Wahl nur bis zum Schließen
function lesen(): string | null {
  try {
    return localStorage.getItem(SCHLUESSEL);
  } catch {
    return null;
  }
}

function merken(wert: string): void {
  try {
    localStorage.setItem(SCHLUESSEL, wert);
  } catch {
    // siehe lesen()
  }
}
