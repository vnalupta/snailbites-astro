// @ts-check
import { defineConfig } from "astro/config";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://snailbit.es",
  // Fully static: every page is built to HTML at build time. No server code ships.
  output: "static",
  vite: {
    // Vanilla Extract (.css.ts files) compiles to plain CSS at build time.
    plugins: [vanillaExtractPlugin()],
  },
});
