/** Rechnet Text in eine Zahlenfolge um und zurück. Vorn steht der Startwert, mit jedem Bau ein anderer. */
export function alsFolge(text: string, start: number): number[] {
  return [start, ...mischen([...text].map((z) => z.charCodeAt(0)), start)];
}

export function ausFolge([start = 0, ...werte]: readonly number[]): string {
  return String.fromCharCode(...mischen(werte, start));
}

function mischen(werte: readonly number[], start: number): number[] {
  let s = start;
  return werte.map((w) => w ^ ((s = (Math.imul(s, 48271) + 11) >>> 0) >>> 24));
}
