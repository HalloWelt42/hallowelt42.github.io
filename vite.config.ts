import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import { randomInt } from "node:crypto";
import { DOMAIN } from "./src/lib/domain.ts";
import { alsFolge } from "./src/lib/laden/folge.ts";

export default defineConfig({
  plugins: [sveltekit({
      adapter: adapter({ pages: "dist", assets: "dist", fallback: "404.html" }),
      paths: { origin: DOMAIN },
      // Text und Aussehen kommen in einem Stück an, die Seite steht mit der ersten Antwort
      inlineStyleThreshold: 40_000,
    }),
  ],
  define: { __FOLGE__: JSON.stringify(process.env.AUSGABE ? alsFolge(process.env.AUSGABE, randomInt(1, 2 ** 32)) : []) },
  test: { include: ["tests/**/*.test.ts"] },
});
