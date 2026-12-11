import { style, keyframes } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

/** Covers the whole journey; the line never crosses the copy, so it can sit on top. */
export const svg = style({
  position: "absolute",
  inset: "0 0 auto 0",
  width: "100%",
  zIndex: 1,
  pointerEvents: "none",
  overflow: "visible",
});

export const path = style({
  fill: "none",
  stroke: COLOR.eggshell,
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  opacity: 0,
});

export const tip = style({
  opacity: 0,
  transition: "opacity 0.3s",
  selectors: {
    "&[data-on]": { opacity: 1 },
  },
});

const pulse = keyframes({
  "50%": { transform: "scale(1.35)", opacity: 0.08 },
});

export const tipRing = style({
  fill: COLOR.eggshell,
  opacity: 0.2,
  transformBox: "fill-box",
  transformOrigin: "center",
  animation: `${pulse} 1.8s ease-in-out infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": { animation: "none" },
  },
});

export const tipDot = style({
  fill: COLOR.eggshell,
  stroke: COLOR.sesame,
  strokeWidth: 2,
});
