import { style, globalStyle } from "@vanilla-extract/css";
import { COLOR, FADE_TIMING } from "@/globals/tokens";

/*
 * The Featured Projects screenshots are shown on an iMac. It's 630px wide,
 * so below PHONE the section switches to the journey's phone, turned on its
 * side (src/assets/devices/phone-landscape.svg), scaled to the column, with
 * each screenshot shown whole on its screen and the caption below it.
 */
const PHONE = "screen and (max-width: 759px)";

// The phone drawing (953 x 472) and its screen, in the drawing's units.
// Keep in step with phone-landscape.svg.
const DRAWING = { width: 953, height: 472 };
const OPENING = { x: 20, y: 26, width: 913.13, height: 420, corner: 54 };
const across = (n: number) => `${(n / DRAWING.width) * 100}%`;
const down = (n: number) => `${(n / DRAWING.height) * 100}%`;

export const container = style({
  display: "flex",
  justifyContent: "center",
  margin: "0 auto",
  padding: "0 73px 200px",

  "@media": {
    "screen and (max-width: 540px)": {
      // Room at the bottom for the footer's moon, which rises 9vh into this section.
      padding: "0 25px calc(9vh + 64px)",
    },
  },
});

export const sidebarWrapper = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",

  "@media": {
    "screen and (min-width: 1100px)": {
      flexDirection: "row",
      alignItems: "initial",
    },
  },
});

export const sidebar = style({
  flex: "1 1 100%",
  textAlign: "center",

  "@media": {
    "screen and (min-width: 1100px)": {
      textAlign: "left",
      flex: "initial",
    },
  },
});

export const projectList = style({
  listStyleType: "none",

  "@media": {
    [PHONE]: {
      // The links wrap within the column and stay on screen.
      paddingLeft: 0,
      overflowWrap: "anywhere",
    },
  },
});

export const projectListItem = style({
  marginBottom: "0.75rem",

  "@media": {
    "screen and (max-width: 1100px)": {
      display: "inline",

      "::after": {
        content: "|",
      },
    },
  },
});

export const lastChild = style({
  "@media": {
    "screen and (max-width: 1100px)": {
      "::after": {
        content: "none",
      },
    },
  },
});

export const projectListLink = style({
  "@media": {
    "screen and (max-width: 1100px)": {
      margin: "0 8px",
    },
  },
});

export const projectWrapper = style({
  position: "relative",
  width: "630px",
  height: "490px",
  background: "var(--work-imac) no-repeat 0 0",

  marginBlockStart: "1em",
  marginBlockEnd: "1em",
  marginInlineStart: "40px",
  marginInlineEnd: "40px",

  flex: "none",

  "@media": {
    "screen and (min-width: 1100px)": {
      flex: "0 0 630px",
    },
    [PHONE]: {
      width: "min(100%, 560px)",
      height: "auto",
      margin: "1em auto 0",
      background: "none",
    },
  },
});

export const project = style({
  margin: 0,
  position: "absolute",
  top: "26px",
  left: "25px",
  width: "580px",
  height: "333px",
  overflow: "hidden",

  "@media": {
    [PHONE]: {
      position: "static",
      width: "100%",
      height: "auto",
      overflow: "visible",
    },
  },
});

/** The iMac's screen is the figure itself; on phones this is the phone, its screen inside. */
export const screen = style({
  "@media": {
    [PHONE]: {
      position: "relative",
      aspectRatio: `${DRAWING.width} / ${DRAWING.height}`,
      background: "var(--work-phone) no-repeat 0 0 / 100% 100%",
    },
  },
});

// The phone's camera island, on its left edge over the screen. Sized like a
// 6.3-inch iPhone's (126 x 37 points, 11 points in, on a 874 x 402 point
// screen), turned on its side.
globalStyle(`${screen}::after`, {
  "@media": {
    [PHONE]: {
      content: '""',
      position: "absolute",
      zIndex: 1,
      top: "50%",
      left: across(OPENING.x + (11 / 874) * OPENING.width),
      width: across((37 / 874) * OPENING.width),
      height: down((126 / 402) * OPENING.height),
      transform: "translateY(-50%)",
      borderRadius: "999px",
      background: "#000",
    },
  },
});

export const projectCaption = style({
  position: "absolute",
  margin: 0,
  padding: "10px",
  backgroundColor: COLOR.sesame,
  transition: `bottom ${FADE_TIMING}ms ease-out`,
  zIndex: 20,

  "@media": {
    // Below the phone instead of sliding up over its small screen.
    [PHONE]: {
      position: "static",
      marginTop: "14px",
      padding: 0,
      background: "none",
      textAlign: "center",
      transition: "none",
    },
  },
});

export const projectCaptionLink = style({
  textDecoration: "none",
});

export const screenshotWrapper = style({
  transition: `opacity ${FADE_TIMING}ms ease-out`,
  opacity: 1,

  "@media": {
    [PHONE]: {
      position: "absolute",
      left: across(OPENING.x),
      top: down(OPENING.y),
      width: across(OPENING.width),
      height: down(OPENING.height),
      overflow: "hidden",
      isolation: "isolate",
      borderRadius: `${(OPENING.corner / OPENING.width) * 100}% / ${(OPENING.corner / OPENING.height) * 100}%`,
      background: "#000",
    },
  },
});

export const screenshot = style({
  position: "absolute",
  top: 0,
  left: 0,

  "@media": {
    // The whole screenshot, letterboxed at the sides of the wider screen.
    [PHONE]: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
    },
  },
});
