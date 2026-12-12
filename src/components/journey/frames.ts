/*
 * The device drawings JourneyImage can show a picture in, from
 * src/assets/devices/. For each, in the drawing's own units:
 *
 * - drawing: the drawing's size
 * - opening: where the picture sits in it
 * - corners: the opening's corner radius, or [top left, top right,
 *   bottom right, bottom left]
 *
 * and also:
 *
 * - keep: which part of the picture to keep when it doesn't fit the opening
 *   exactly
 * - width: the device's widest, in ch of the slide's text (its paragraphs
 *   stop at 42ch)
 *
 * Keep these in step with the SVGs.
 */
export const FRAMES = {
  // A laptop. Its screen is the shape of the site's screenshots (580 x 333).
  laptop: {
    drawing: { width: 1200, height: 655 },
    opening: { x: 158, y: 40, width: 884, height: 507.5 },
    corners: 4,
    keep: "top",
    width: 42,
  },
  // A code editor window. Code fills its width and is shown from the top,
  // like a file that's open at line 1.
  editor: {
    drawing: { width: 1000, height: 752 },
    opening: { x: 96, y: 80, width: 820, height: 640 },
    corners: 0,
    keep: "top left",
    width: 42,
  },
  // A web browser window. The page is the shape of the site's screenshots
  // (580 x 333) and shown from the top.
  browser: {
    drawing: { width: 1000, height: 627 },
    opening: { x: 1, y: 53, width: 998, height: 573 },
    corners: [0, 0, 9, 9],
    keep: "top",
    width: 42,
  },
  // A phone. Its screen is the shape of a 6.3-inch iPhone's screenshots
  // (1206 x 2622). Narrower than the text, so it isn't taller than a screen.
  phone: {
    drawing: { width: 472, height: 953 },
    opening: { x: 26, y: 20, width: 420, height: 913.13 },
    corners: 54,
    keep: "top",
    width: 18,
  },
} as const;

export type Frame = keyof typeof FRAMES;
