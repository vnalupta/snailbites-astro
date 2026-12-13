import { style, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

export const container = style({
  position: "relative",
  background: "linear-gradient(180deg,rgba(48, 74, 129, 1) 0%, rgba(79, 28, 72, 1) 100%)",
});

/*
 * The clouds are placed in the drawing's own units (its viewBox is 1440 x 380),
 * so they stay put against the mountains as the drawing scales with the page.
 * They used to be placed in vw and vh, but inside an SVG a CSS length counts
 * as that many of the drawing's units, so the offsets were scaled a second
 * time: right only in a window 1440px wide and 900px tall, and the right
 * cloud ran off the edge of wider screens. These are the positions they had
 * at 1440 x 900 (e.g. 74vw = 1065.6, 23vh = 207). The drifting cloud's
 * keyframes (moveHorizontal, globals/styles.scss) use the same units.
 */
export const cloud1 = style({
  transform: "translate(504px, 144px)",
  opacity: 0.1,
});

export const cloud2 = style({
  opacity: 0.25,
  transform: "translate(14.4px, 180px)",
});

export const cloud3 = style({
  transform: "translate(1065.6px, 207px)",
  opacity: 0.1,
});

export const sun = style({
  width: "18vh",
  position: "absolute",
  right: "12vh",
  top: "-9vh",
  opacity: 0.85,
});

/*
 * The drawn sun (Gradient drawn): an outline traces itself clockwise from the
 * top, then the sun fills in. A script adds data-lit to the sun to play it.
 *
 * The stroke width is in the sun's own units (its viewBox is 100 wide), so it
 * scales with the sun: 1.5 is about the journey line's 2.5px at common screen
 * heights. Don't use vector-effect: non-scaling-stroke here; browsers then lay
 * the dash out in screen pixels instead of pathLength units, and the outline
 * stops partway round.
 */
export const sunOutline = style({
  fill: "none",
  stroke: COLOR.eggshell,
  strokeWidth: 1.5,
  strokeDasharray: 1,
  strokeDashoffset: 1,
  transformBox: "fill-box",
  transformOrigin: "center",
  transform: "rotate(-90deg)",
  transition: "stroke-dashoffset 1.1s cubic-bezier(0.65, 0, 0.35, 1)",
});

export const sunFill = style({
  opacity: 0,
  transition: "opacity 0.6s",
});

globalStyle(`[data-sun][data-lit] ${sunOutline}`, {
  strokeDashoffset: 0,
});

globalStyle(`[data-sun][data-lit] ${sunFill}`, {
  opacity: 1,
  transitionDelay: "0.85s",
});
