import { style } from "@vanilla-extract/css";

/*
 * The laptop drawing (src/assets/devices/laptop.svg) and where its screen
 * opening sits in it, in the drawing's own units. Keep these in step with
 * the SVG.
 */
const DRAWING = { width: 1200, height: 655 };
const SCREEN = { x: 158, y: 40, width: 884, height: 507.5 };

const across = (n: number) => `${(n / DRAWING.width) * 100}%`;
const down = (n: number) => `${(n / DRAWING.height) * 100}%`;

/*
 * As wide as the slide's paragraphs: they stop at 42ch of 1.05rem, weight
 * 300 text (journeySlide.css.ts, globals/styles.scss), so the laptop takes
 * the same font size and weight to measure its ch the same way.
 */
export const laptop = style({
  position: "relative",
  width: "100%",
  maxWidth: "42ch",
  aspectRatio: `${DRAWING.width} / ${DRAWING.height}`,
  fontSize: "1.05rem",
  fontWeight: 300,
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 100%",
});

export const screen = style({
  position: "absolute",
  left: across(SCREEN.x),
  top: down(SCREEN.y),
  width: across(SCREEN.width),
  height: down(SCREEN.height),
  overflow: "hidden",
  borderRadius: "2px",
  // A faint reflection across the glass.
  "::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: "linear-gradient(115deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0) 45%)",
    pointerEvents: "none",
  },
});

export const image = style({
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "top",
});
