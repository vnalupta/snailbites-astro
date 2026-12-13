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
 * Rising (Gradient rising, on the homepage). While data-rise="waiting" the
 * moon and two clouds sit at their starting places; the script sets "risen"
 * when this part of the page comes into view, and they move to their own.
 *
 * - The moon starts at right 1vw, top -4vh: further right by 12vh - 1vw and
 *   lower by 5vh. It moves across at a steady pace while rising quickly at
 *   first and then easing off, so its path is a small arc. The across part
 *   moves the sun's box; the up part moves the drawing inside it.
 * - The top cloud eases in from 100px to the left, the bottom one from 50px
 *   to the right, fading in as they come (100px in the drawing's units, so
 *   100px at 1440 wide).
 *
 * The transitions only apply on the way to "risen", so moving them to their
 * starting places is instant. With reduced motion they're never held back:
 * they just sit in place.
 */
const RISE = "2.8s";
const DRIFT_IN = "1.8s";

globalStyle(`[data-rise="risen"] ${sun}`, {
  transition: `transform ${RISE} linear`,
});
globalStyle(`[data-rise="risen"] ${sun} > svg`, {
  transition: `transform ${RISE} cubic-bezier(0.2, 0.7, 0.3, 1)`,
});
globalStyle(`[data-rise="risen"] :is(${cloud1}, ${cloud3})`, {
  transition: `transform ${DRIFT_IN} ease-out, opacity ${DRIFT_IN} ease-out`,
});

const waiting = (rule: Parameters<typeof globalStyle>[1]) => ({
  "@media": { "(prefers-reduced-motion: no-preference)": rule },
});

globalStyle(`[data-rise="waiting"] ${sun}`, waiting({ transform: "translateX(calc(12vh - 1vw))" }));
globalStyle(`[data-rise="waiting"] ${sun} > svg`, waiting({ transform: "translateY(5vh)" }));
globalStyle(
  `[data-rise="waiting"] ${cloud1}`,
  waiting({ transform: "translate(404px, 144px)", opacity: 0 }),
);
globalStyle(
  `[data-rise="waiting"] ${cloud3}`,
  waiting({ transform: "translate(1115.6px, 207px)", opacity: 0 }),
);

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
