import { style, styleVariants } from "@vanilla-extract/css";
import { FRAMES } from "@/components/journey/frames";

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/*
 * The whole device is as wide as the slide's paragraphs: they stop at 42ch
 * of 1.05rem, weight 300 text (journeySlide.css.ts, globals/styles.scss), so
 * the device takes the same font size and weight to measure its ch the same
 * way. The drawing is its background.
 */
const device = style({
  position: "relative",
  width: "100%",
  maxWidth: "42ch",
  fontSize: "1.05rem",
  fontWeight: 300,
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 100%",
});

const opening = style({
  position: "absolute",
  overflow: "hidden",
});

export const frame = styleVariants(FRAMES, ({ drawing }) => [
  device,
  { aspectRatio: `${drawing.width} / ${drawing.height}` },
]);

export const screen = styleVariants(FRAMES, ({ drawing, opening: o }) => [
  opening,
  {
    left: percent(o.x, drawing.width),
    top: percent(o.y, drawing.height),
    width: percent(o.width, drawing.width),
    height: percent(o.height, drawing.height),
  },
]);

// The laptop's screen is glass: round its corners a touch and add a faint
// reflection across it.
export const glass = style({
  borderRadius: "2px",
  "::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: "linear-gradient(115deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0) 45%)",
    pointerEvents: "none",
  },
});

// The editor is a window floating above the page.
export const window = style({
  filter: "drop-shadow(0 12px 24px rgb(0 0 0 / 0.35))",
});

const picture = style({
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

export const image = styleVariants(FRAMES, ({ keep }) => [picture, { objectPosition: keep }]);
