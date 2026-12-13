import { style, keyframes, globalStyle } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

/*
 * The stars behind the journey's opening screen (JourneyStars.astro).
 *
 * Each layer twinkles at its own pace. Within a layer, stars are put out of
 * step by their position in the list (nth-child), so no star needs its own
 * timing in the markup. Twinkling is opacity only (and a slight swell for the
 * near stars), which is cheap to animate. Without motion they hold still.
 */

/**
 * Fills the element it's placed in: on the opening screen, from the top down
 * to the bottom of the words (the scroll cue). The words take up the lower
 * part of it, so the area around them fades out and the title stays clear.
 */
export const sky = style({
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  pointerEvents: "none",
  color: COLOR.eggshell,
  maskImage: "radial-gradient(ellipse 48% 52% at 50% 70%, transparent 55%, #000 100%)",
});

const twinkle = keyframes({
  "0%, 100%": { opacity: 1 },
  "50%": { opacity: 0.3 },
});

const shimmer = keyframes({
  "0%, 100%": { opacity: 1, transform: "scale(1)" },
  "50%": { opacity: 0.45, transform: "scale(0.8)" },
});

const animated = (name: string, duration: string) => ({
  "@media": {
    "(prefers-reduced-motion: no-preference)": {
      animation: `${name} ${duration} ease-in-out infinite`,
    },
  },
});

export const far = style({ opacity: 0.5 });
export const middle = style({ opacity: 0.75 });
export const near = style({ opacity: 0.9 });

globalStyle(`${far} circle`, animated(twinkle, "5.2s"));
globalStyle(`${middle} circle`, animated(twinkle, "3.7s"));
globalStyle(`${near} circle`, {
  transformBox: "fill-box",
  transformOrigin: "center",
  ...animated(shimmer, "4.4s"),
});

// Seven offsets, spread through each layer by position, so neighbours rarely
// twinkle together.
for (let i = 1; i <= 7; i++) {
  globalStyle(`${sky} circle:nth-child(7n + ${i})`, {
    animationDelay: `-${(i * 0.73).toFixed(2)}s`,
  });
}
