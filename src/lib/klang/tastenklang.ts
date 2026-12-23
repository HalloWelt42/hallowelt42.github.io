import type { Attachment } from "svelte/attachments";
import { klang } from "./klang.svelte";

/** Klang für alles, was man drückt: Raste beim Drüberfahren, Tastendruck beim Klick. */
export const tastenklang: Attachment<HTMLElement> = (element) => {
  // Beim Tippen meldet der Finger ebenfalls "darüber"; den Klang dafür gibt es nur mit der Maus
  const darueber = (e: PointerEvent) => {
    if (e.pointerType === "mouse") klang.spielen("raste");
  };
  const gedrueckt = () => klang.spielen("tastendruck");
  element.addEventListener("pointerenter", darueber);
  element.addEventListener("click", gedrueckt);
  return () => {
    element.removeEventListener("pointerenter", darueber);
    element.removeEventListener("click", gedrueckt);
  };
};
