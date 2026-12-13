import { style, keyframes, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

/** The opening screen: dark at the top, fading into the slides' blue. */
export const intro = style({
  boxSizing: "border-box",
  position: "relative",
  // below the line (z-index 1), so the line's first straight stretch shows over the background
  zIndex: 0,
  minHeight: "100svh",
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  padding: "96px 24px 18vh",
  background: `linear-gradient(to bottom, ${COLOR.sesame} 0%, ${COLOR.sesame} 70%, ${COLOR.ocean} 100%)`,
  cursor: "pointer",
});

export const copy = style({
  // above the stars (JourneyStars), which fill the screen behind it
  position: "relative",
  display: "grid",
  justifyItems: "center",
  gap: "22px",
  willChange: "opacity, transform",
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
