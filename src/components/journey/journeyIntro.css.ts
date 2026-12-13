import { style, keyframes, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

const PAD_TOP = "96px";
const PAD_SIDE = "24px";

/** The opening screen: dark at the top, fading into the slides' blue. */
export const intro = style({
  boxSizing: "border-box",
  position: "relative",
  // below the line (z-index 1), so the line's first straight stretch shows over the background
  zIndex: 0,
  minHeight: "90svh",
  display: "grid",
  // The words sit in the middle row, centred as before; the stars fill the
  // rows from the top down to the bottom of the words (see sky).
  gridTemplateRows: "1fr auto 1fr",
  placeItems: "center",
  textAlign: "center",
  padding: `${PAD_TOP} ${PAD_SIDE} 18vh`,
  background: `linear-gradient(to bottom, ${COLOR.sesame} 0%, ${COLOR.sesame} 70%, ${COLOR.ocean} 100%)`,
  cursor: "pointer",
});

export const copy = style({
  // above the stars (JourneyStars) behind it
  position: "relative",
  gridRow: 2,
  gridColumn: 1,
  display: "grid",
  justifyItems: "center",
  gap: "22px",
  willChange: "opacity, transform",
});

/**
 * Where the stars are drawn: from the top of the screen down to the bottom of
 * the words, which end with the scroll cue line, so no star shows below the
 * cue. It spans the top two grid rows and reaches past the screen's padding
 * to its top and side edges.
 */
export const sky = style({
  position: "relative",
  gridRow: "1 / 3",
  gridColumn: 1,
  alignSelf: "stretch",
  justifySelf: "stretch",
  margin: `-${PAD_TOP} -${PAD_SIDE} 0`,
});

export const title = style({
  margin: 0,
  maxWidth: "15ch",
});

globalStyle(`${title} em`, {
  color: COLOR.neon,
});

export const kicker = style({
  margin: 0,
  fontSize: "0.8rem",
  fontWeight: 400,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: COLOR.neon,
});

const grow = keyframes({
  "0%": { transform: "scaleY(0)" },
  "50%": { transform: "scaleY(1)" },
  "100%": { transform: "scaleY(1)", opacity: 0 },
});

/** The short line under Begin. The journey line starts at its top and replaces it. */
export const cue = style({
  width: "2.5px",
  height: "56px",
  marginTop: "4px",
});

export const cueLine = style({
  display: "block",
  width: "100%",
  height: "100%",
  borderRadius: "2px",
  background: `linear-gradient(${COLOR.eggshell}, transparent)`,
  transformOrigin: "top",
  animation: `${grow} 1.8s ease-in-out infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": { animation: "none" },
  },
});

// Once the journey has started the cue holds still; the script fades it out as the line draws in.
globalStyle(`html[data-journey-started] ${cueLine}`, {
  animation: "none",
});
