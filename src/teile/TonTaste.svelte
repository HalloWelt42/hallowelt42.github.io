<script lang="ts">
  import { klang } from "../lib/klang/klang.svelte";
  import Taste from "./Taste.svelte";

  /** Schaltet die Tastenklänge ab und wieder an. */
  let { textAn, textAus }: { textAn: string; textAus: string } = $props();
</script>

<Taste nurSymbol symbol={klang.an ? "ton" : "stumm"} text={klang.an ? textAus : textAn} klick={() => klang.umschalten()} />
