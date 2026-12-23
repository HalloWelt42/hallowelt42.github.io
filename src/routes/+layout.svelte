<script lang="ts">
  import "../lib/stil/grund.css";
  import { onMount, type Snippet } from "svelte";
  import { klang } from "../lib/klang/klang.svelte";

  let { children }: { children: Snippet } = $props();

  onMount(() => void klang.vorbereiten());
</script>

{@render children()}
