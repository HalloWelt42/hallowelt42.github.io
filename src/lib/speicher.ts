/** Browserspeicher der Seite. Vorsilbe hw42, weil sich alle Seiten des Kontos denselben Speicher teilen. */
const VORSILBE = "hw42.";

// Im privaten Fenster kann der Speicher gesperrt sein; dann gilt eine Wahl nur bis zum Schließen
export function gemerkt(name: string): string | null {
  try {
    return localStorage.getItem(VORSILBE + name);
  } catch {
    return null;
  }
}

export function merken(name: string, wert: string): void {
  try {
    localStorage.setItem(VORSILBE + name, wert);
  } catch {
    // siehe gemerkt()
  }
}
