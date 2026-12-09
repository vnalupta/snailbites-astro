import { style, globalStyle } from "@vanilla-extract/css";

/** Static pages (src/pages/*.md): one readable column, in the blog post's style. */
export const page = style({
  // Keeps the heading's top margin inside the page, so the blue background
  // meets the mountains with no dark strip between them.
  display: "flow-root",
  maxWidth: "800px",
  margin: "0 auto",
  padding: "0 73px 100px",

  "@media": {
    "screen and (max-width: 540px)": {
      padding: "0 25px 60px",
    },
  },
});

globalStyle(`${page} img`, {
  maxWidth: "100%",
  height: "auto",
});
