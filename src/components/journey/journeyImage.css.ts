import { style, styleVariants } from "@vanilla-extract/css";
import { FRAMES, type Frame } from "@/components/journey/frames";

const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/*
 * The whole device is at most as wide as the slide's paragraphs: they stop
 * at 42ch of 1.05rem, weight 300 text (journeySlide.css.ts,
 * globals/styles.scss), so the device takes the same font size and weight
 * to measure its ch the same way. The drawing is its background.
 */
const device = style({
  position: "relative",
  width: "100%",
  fontSize: "1.05rem",
  fontWeight: 300,
  backgroundRepeat: "no-repeat",
  backgroundSize: "100% 100%",
});

const opening = style({
  position: "absolute",
  overflow: "hidden",
});

export const frame = styleVariants(FRAMES, ({ drawing, width }) => [
  device,
  { maxWidth: `${width}ch`, aspectRatio: `${drawing.width} / ${drawing.height}` },
]);

// Corner radii in the drawing's units, as percentages of the opening's
// width and height so they scale with it.
const corners = (radii: number | readonly number[], o: { width: number; height: number }) => {
  const r = typeof radii === "number" ? [radii, radii, radii, radii] : radii;
  const across = r.map((n) => percent(n, o.width)).join(" ");
  const down = r.map((n) => percent(n, o.height)).join(" ");
  return `${across} / ${down}`;
};

export const screen = styleVariants(FRAMES, ({ drawing, opening: o, corners: radii }) => [
  opening,
  {
    left: percent(o.x, drawing.width),
    top: percent(o.y, drawing.height),
    width: percent(o.width, drawing.width),
    height: percent(o.height, drawing.height),
    borderRadius: corners(radii, o),
  },
]);

// A device floating above the page casts a soft shadow. The laptop has its
// own shadow on the table, in its drawing.
const floating = style({
  filter: "drop-shadow(0 12px 24px rgb(0 0 0 / 0.35))",
});

// Glass over the laptop's screen: a faint reflection across it.
const glass = style({
  "::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    background: "linear-gradient(115deg, rgb(255 255 255 / 0.1) 0%, rgb(255 255 255 / 0) 45%)",
    pointerEvents: "none",
  },
});

// The phone's camera island sits over the top of the screen, where
// screenshots leave a gap in the status bar. Sized like a 6.3-inch iPhone's:
// 126 x 37 points, 11 points down, on a screen 402 x 874 points.
const island = style({
  "::after": {
    content: '""',
    position: "absolute",
    top: percent(11, 874),
    left: "50%",
    width: percent(126, 402),
    height: percent(37, 874),
    transform: "translateX(-50%)",
    borderRadius: "999px",
    background: "#000",
    pointerEvents: "none",
  },
});

export const frameExtras: Record<Frame, string | undefined> = {
  laptop: undefined,
  editor: floating,
  browser: floating,
  phone: floating,
};

export const screenExtras: Record<Frame, string | undefined> = {
  laptop: glass,
  editor: undefined,
  browser: undefined,
  phone: island,
};

const picture = style({
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

export const image = styleVariants(FRAMES, ({ keep }) => [picture, { objectPosition: keep }]);
