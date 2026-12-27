<script lang="ts">
  import type { Snippet } from "svelte";

  /** Tafel über der Seite. Ein Klick daneben oder Escape schließt sie. */
  interface Props {
    name: string;
    /** für längeren Text */
    breit?: boolean;
    children: Snippet;
  }
  let { name, breit = false, children }: Props = $props();
  let tafel = $state<HTMLElement>();
  export const umschalten = (): void => void tafel?.togglePopover();
</script>

<div class={["tafel", { breit }]} popover="auto" bind:this={tafel} role="dialog" aria-label={name}>{@render children()}</div>

<style>
  .tafel {
    width: min(30rem, calc(100vw - 1.5rem));
    max-height: calc(100dvh - 1.5rem);
    margin: auto;
    padding: 1.25rem;
    overflow-y: auto;
    border: 0;
    border-radius: var(--rundung);
    background: var(--glas-glanz), var(--glas-ton-dicht), #0b0d0f;
    box-shadow: var(--glas-kante), var(--glas-schatten);
    color: var(--text);
  }
  .breit { width: min(50rem, calc(100vw - 1.5rem)); }
  .tafel::backdrop { background: rgb(0 0 0 / 0.6); }
  @media (max-width: 25rem) { .tafel { padding: 0.9rem; } }
</style>
