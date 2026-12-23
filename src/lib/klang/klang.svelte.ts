import { gemerkt, merken } from "../speicher";
import { klaengeErzeugen, type Klangname } from "./erzeugen";

const WAHL = "ton";
const LAUTSTAERKE = 0.5;

/** Ton der Tasten: an, bis jemand ihn abschaltet. Hörbar wird er erst nach dem ersten Klick, das verlangt der Browser. */
class Klang {
  an = $state(true);
  #klaenge: Record<Klangname, AudioBuffer> | undefined;
  #kontext: AudioContext | undefined;
  #ausgang: GainNode | undefined;

  /** Einmal beim Start der Seite: Wahl lesen, Klänge vorrechnen, auf die erste Bedienung warten. */
  async vorbereiten(): Promise<void> {
    this.an = gemerkt(WAHL) !== "aus";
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
    merken(WAHL, this.an ? "an" : "aus");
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
