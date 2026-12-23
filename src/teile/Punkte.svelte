<script lang="ts">
  import type { Projektkarte } from "../lib/ansichten";

  /** Striche unter der Tafel am Telefon: zeigen, wo man ist, und lassen sich antippen. */
  interface Props {
    projekte: readonly Projektkarte[];
    stelle: number;
    waehlen: (stelle: number) => void;
    text: string;
  }
  let { projekte, stelle, waehlen, text }: Props = $props();
</script>

<div class="punkte" role="group" aria-label={text}>
  {#each projekte as projekt, i (projekt.kennung)}
    <button type="button" class={{ gewaehlt: i === stelle }} aria-label={projekt.name} aria-pressed={i === stelle} onclick={() => waehlen(i)}><span></span></button>
  {/each}
</div>

<style>
  .punkte { display: flex; justify-content: center; }
  button { flex: 0 1 1.1rem; display: grid; place-items: center; height: 2.25rem; margin: 0; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .gewaehlt { flex-basis: 1.7rem; }
  span { width: 6px; height: 4px; border-radius: 1px; background: rgba(255, 255, 255, 0.36); }
  .gewaehlt span { width: 18px; background: var(--licht); }
  button:focus-visible { outline: none; }
  button:focus-visible span { background: #fff; }
</style>
