<script lang="ts">
  let { data } = $props();
</script>

<svelte:head><title>HalloWelt42</title></svelte:head>

<!-- Vorläufig: beweist den Weg von der projekte.toml bis zur fertigen Seite. Die Startseite entsteht in Etappe 4. -->
<main>
  <h1>HalloWelt42</h1>
  <ul>{#each data.grosse as projekt (projekt.kennung)}<li><a href={projekt.ziel}>{projekt.name}</a></li>{/each}</ul>
</main>
