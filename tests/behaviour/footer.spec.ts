import { test, expect, type Page } from "@playwright/test";

/**
 * The footer's clouds (src/components/Gradient.astro) are placed in the
 * drawing's own units, so they keep their place against the mountains as the
 * drawing scales with the window. They used to be placed in vw/vh, which
 * inside an SVG got scaled twice: right only at 1440 x 900, off the edge of
 * wider screens. These tests compare where they sit at other window sizes
 * with where they sit at 1440 x 900.
 */

const PAGES = ["/", "/blog/design-apis", "/journey"];

/** Window sizes on top of the project's own: a 16-inch MacBook, a 1080p monitor, a tall tablet. */
const MORE_SIZES = [
  { width: 1728, height: 1117 },
  { width: 1920, height: 1080 },
  { width: 1024, height: 1366 },
];

type Cloud = { left: number; top: number; width: number; right: number };

/** Each cloud's box as fractions of the drawing's box. */
async function clouds(page: Page): Promise<{ clouds: Cloud[]; drawingRight: number }> {
  return page.evaluate(() => {
    const drawing = document.querySelector("ellipse")!.ownerSVGElement!.getBoundingClientRect();
    return {
      drawingRight: drawing.right,
      clouds: [...document.querySelectorAll("ellipse")].map((cloud) => {
        const box = cloud.getBoundingClientRect();
        return {
          left: (box.left - drawing.left) / drawing.width,
          top: (box.top - drawing.top) / drawing.height,
          width: box.width / drawing.width,
          right: box.right,
        };
      }),
    };
  });
}

async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  // Stop the middle cloud drifting, so it sits at its resting place.
  await page.addStyleTag({ content: "ellipse { animation: none !important; }" });
}

for (const url of PAGES) {
  test(`${url}: footer clouds keep their place at every window size`, async ({ page }) => {
    const ownSize = page.viewportSize()!;

    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, url);
    const reference = await clouds(page);
    expect(reference.clouds).toHaveLength(3);

    for (const size of [ownSize, ...MORE_SIZES]) {
      await page.setViewportSize(size);
      await open(page, url);
      const now = await clouds(page);
      const where = `at ${size.width} x ${size.height}`;

      now.clouds.forEach((cloud, i) => {
        const expected = reference.clouds[i]!;
        expect(cloud.left, `cloud ${i + 1} across, ${where}`).toBeCloseTo(expected.left, 2);
        expect(cloud.top, `cloud ${i + 1} down, ${where}`).toBeCloseTo(expected.top, 2);
        expect(cloud.width, `cloud ${i + 1} size, ${where}`).toBeCloseTo(expected.width, 2);
        expect(cloud.right, `cloud ${i + 1} stays on screen, ${where}`).toBeLessThanOrEqual(
          now.drawingRight + 1,
        );
      });
    }
  });
}
