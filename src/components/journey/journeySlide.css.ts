import { style, styleVariants, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";
import { PHONE_QUERY } from "@/scripts/journey/settings";

const RAIL_WIDTH = "64px";

const slideBase = style({
  boxSizing: "border-box",
  position: "relative",
  zIndex: 2,
  minHeight: "100svh",
  display: "flex",
  alignItems: "center",
  padding: `120px calc(${RAIL_WIDTH} + 4vw) 120px 6vw`,
  "@media": {
    [PHONE_QUERY]: {
      padding: "110px 48px 110px 60px",
    },
  },
});

/** The copy sits in one half; the line bends through the other. */
export const slide = styleVariants({
  left: [slideBase, { justifyContent: "flex-start" }],
  right: [
    slideBase,
    {
      justifyContent: "flex-end",
      "@media": { [PHONE_QUERY]: { justifyContent: "flex-start" } },
    },
  ],
});

export const copy = style({
  width: "min(38vw, 520px)",
  display: "grid",
  gap: "16px",
  willChange: "transform",
  "@media": {
    [PHONE_QUERY]: { width: "100%" },
  },
});

export const kicker = style({
  fontSize: "0.8rem",
  fontWeight: 400,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: COLOR.neon,
});

globalStyle(`${copy} > p`, {
  margin: 0,
  maxWidth: "42ch",
});

globalStyle(`${copy} > p:not(${kicker})`, {
  fontSize: "1.05rem",
});

globalStyle(`${copy} > h2`, {
  margin: 0,
});

/*
 * The copy rises in when its slide arrives, one line after another, and
 * stays (like the rest of the site's reveals). Only when scripts run and
 * motion is welcome; otherwise the copy is simply there.
 */
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const ANIMATED = "(scripting: enabled) and (prefers-reduced-motion: no-preference)";

globalStyle(`${copy} > *`, {
  "@media": {
    [ANIMATED]: {
      opacity: 0,
      transform: "translateY(48px)",
      transition: `opacity 0.9s ${EASE_OUT}, transform 0.9s ${EASE_OUT}`,
    },
  },
});

globalStyle(`${copy}[data-shown] > *`, {
  "@media": {
    [ANIMATED]: {
      opacity: 1,
      transform: "none",
    },
  },
});
