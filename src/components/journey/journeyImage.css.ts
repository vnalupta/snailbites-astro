import { style } from "@vanilla-extract/css";

/*
 * As wide as the slide's paragraphs: they stop at 42ch of 1.05rem, weight
 * 300 text (journeySlide.css.ts, globals/styles.scss), so the image takes the
 * same font size and weight to measure its ch the same way.
 * The height follows from the image's own proportions.
 */
export const image = style({
  display: "block",
  width: "100%",
  maxWidth: "42ch",
  height: "auto",
  fontSize: "1.05rem",
  fontWeight: 300,
  borderRadius: "6px",
  boxShadow: "0 12px 32px rgb(0 0 0 / 0.35)",
});
