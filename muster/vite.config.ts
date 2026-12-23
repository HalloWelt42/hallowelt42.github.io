import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

const hier = fileURLToPath(new URL(".", import.meta.url));

/** Musterseite der Bausteine: eigener Aufruf (npm run muster), gehört nie zur Auslieferung. */
export default defineConfig({
  root: hier,
  plugins: [svelte({ configFile: false })],
  server: { port: 22980, strictPort: true, fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] } },
  build: { outDir: "../.svelte-kit/muster", emptyOutDir: true },
});
