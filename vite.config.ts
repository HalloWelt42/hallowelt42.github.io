import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import { DOMAIN } from "./src/lib/domain.ts";

export default defineConfig({
  plugins: [sveltekit({
      adapter: adapter({ pages: "dist", assets: "dist", fallback: "404.html" }),
      paths: { origin: DOMAIN },
      // Text und Aussehen kommen in einem Stück an, die Seite steht mit der ersten Antwort
      inlineStyleThreshold: 40_000,
    }),
  ],
  test: { include: ["tests/**/*.test.ts"] },
});
