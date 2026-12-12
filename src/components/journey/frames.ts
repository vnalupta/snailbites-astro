/*
 * The device drawings JourneyImage can show a picture in, from
 * src/assets/devices/. For each: the drawing's size and where the picture's
 * opening sits in it, in the drawing's own units, and which part of the
 * picture to keep when it doesn't fit the opening exactly. Keep these in
 * step with the SVGs.
 */
export const FRAMES = {
  // A laptop. Its screen is the shape of the site's screenshots (580 x 333).
  laptop: {
    drawing: { width: 1200, height: 655 },
    opening: { x: 158, y: 40, width: 884, height: 507.5 },
    keep: "top",
  },
  // A code editor window. Code fills its width and is shown from the top,
  // like a file that's open at line 1.
  editor: {
    drawing: { width: 1000, height: 752 },
    opening: { x: 96, y: 80, width: 820, height: 640 },
    keep: "top left",
  },
} as const;

export type Frame = keyof typeof FRAMES;
