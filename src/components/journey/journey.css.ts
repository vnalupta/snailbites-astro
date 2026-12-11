import { style, globalStyle } from "@vanilla-extract/css";

/** The journey's <main>: the line's SVG is positioned against it. */
export const journey = style({
  position: "relative",
});

/** Space between the last slide and the footer, for the line's final drop into the sun. */
export const runway = style({
  height: "25vh",
});

// Locked at the top until Begin (the script removes this as soon as you start).
globalStyle("html[data-journey-locked]", {
  overflow: "hidden",
});
