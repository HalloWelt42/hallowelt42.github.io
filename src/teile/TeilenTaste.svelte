<script lang="ts">
  import Taste from "./Taste.svelte";

  /** Teilt genau die Seite, die gerade offen ist. Kann das Gerät nicht teilen, liegt der Link in der Zwischenablage. */
  interface Props {
    text: string;
    textKopiert: string;
    nurSymbol?: boolean;
  }
  let { text, textKopiert, nurSymbol = false }: Props = $props();

  const KOPIERT_MS = 2500;
  let kopiert = $state(false);

  async function teilen() {
    const url = location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (fehler) {
        if (fehler instanceof DOMException && fehler.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    kopiert = true;
    setTimeout(() => (kopiert = false), KOPIERT_MS);
  }
</script>

<Taste {nurSymbol} symbol={kopiert ? "haken" : "teilen"} text={kopiert ? textKopiert : text} klick={teilen} />
