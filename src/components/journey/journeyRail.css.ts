import { style, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";
import { PHONE_QUERY } from "@/scripts/journey/settings";

/** Fixed to the right edge; slides in once you're past the intro. */
export const rail = style({
  position: "fixed",
  right: "18px",
  top: "50%",
  zIndex: 20,
  transform: "translate(12px, -50%)",
  opacity: 0,
  pointerEvents: "none",
  transition: "opacity 0.4s, transform 0.4s",
  selectors: {
    "&[data-on]": {
      opacity: 1,
      transform: "translate(0, -50%)",
      pointerEvents: "auto",
    },
  },
  "@media": {
    [PHONE_QUERY]: { right: "6px" },
  },
});

export const list = style({
  listStyle: "none",
  margin: 0,
  padding: 0,
  display: "grid",
  gap: "4px",
});

export const link = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "10px",
  padding: "6px 4px",
  textDecoration: "none",
  // The global a:hover rule underlines links; the dots never should be.
  ":hover": { textDecoration: "none" },
  ":focus-visible": { outline: "none" },
});

export const dot = style({
  width: "8px",
  height: "8px",
  borderRadius: "999px",
  background: "rgb(216 216 216 / 0.35)",
  transition: "height 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), background 0.35s",
});

export const label = style({
  fontSize: "0.75rem",
  fontWeight: 400,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  color: COLOR.eggshell,
  background: "rgb(32 32 32 / 0.85)",
  backdropFilter: "blur(6px)",
  padding: "4px 10px",
  borderRadius: "6px",
  opacity: 0,
  transform: "translateX(8px)",
  transition: "opacity 0.25s, transform 0.25s",
  pointerEvents: "none",
  "@media": {
    [PHONE_QUERY]: { display: "none" },
  },
});

globalStyle(`${link}:hover ${dot}`, { background: COLOR.eggshell });
globalStyle(`${link}[aria-current] ${dot}`, { height: "26px", background: COLOR.neon });
globalStyle(`${link}:hover ${label}, ${link}:focus-visible ${label}`, {
  opacity: 1,
  transform: "none",
});
globalStyle(`${link}:focus-visible ${dot}`, {
  outline: `2px solid ${COLOR.neon}`,
  outlineOffset: "3px",
});
