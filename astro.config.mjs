// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://snailbit.es",
  // Fully static: every page is built to HTML at build time. No server code ships.
  output: "static",
  integrations: [mdx(), sitemap()],
  markdown: {
    // Match how the old site rendered Markdown (plain remark-html):
    // code blocks stay plain text, and quotes stay straight.
    syntaxHighlight: false,
    smartypants: false,
  },
  vite: {
    // Vanilla Extract (.css.ts files) compiles to plain CSS at build time.
    plugins: [vanillaExtractPlugin()],
  },
});
