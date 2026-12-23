import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter({ pages: "dist", assets: "dist", fallback: "404.html" }) })],
  test: { include: ["tests/**/*.test.ts"] },
});
