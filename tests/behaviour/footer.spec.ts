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
  // With reduced motion the homepage's moon and clouds don't wait to rise in;
  // they sit at their resting places, which is what these tests compare.
  await page.emulateMedia({ reducedMotion: "reduce" });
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

/**
 * The homepage's moon and clouds (Gradient rising): when the footer comes
 * into view, the moon rises in a small arc from right 1vw, top -4vh to its
 * place (right 12vh, top -9vh), the top cloud eases in from 100px to the
 * left and the bottom cloud from 50px to the right.
 */
test.describe("the homepage's rising moon", () => {
  type Pose = {
    state: string | undefined;
    moonRightGap: number;
    moonTop: number;
    vw: number;
    vh: number;
    scale: number;
    clouds: { left: number; opacity: number }[];
  };

  const pose = (page: Page) =>
    page.evaluate((): Pose => {
      const sky = document.querySelector<HTMLElement>("[data-rise]")!;
      const drawing = sky.querySelector("svg")!.getBoundingClientRect();
      const moon = sky.querySelector("svg[viewBox='0 0 100 100']")!.getBoundingClientRect();
      return {
        state: sky.dataset.rise,
        moonRightGap: window.innerWidth - moon.right,
        moonTop: moon.top - sky.getBoundingClientRect().top,
        vw: window.innerWidth / 100,
        vh: window.innerHeight / 100,
        scale: drawing.width / 1440,
        clouds: [...sky.querySelectorAll("ellipse")].map((cloud) => ({
          left: cloud.getBoundingClientRect().left - drawing.left,
          opacity: Number(getComputedStyle(cloud).opacity),
        })),
      };
    });

  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.addStyleTag({ content: "ellipse { animation: none !important; }" });
  });

  test("waits below and to the right, then rises in an arc to its place", async ({ page }) => {
    const start = await pose(page);
    expect(start.state).toBe("waiting");
    expect(start.moonRightGap).toBeCloseTo(start.vw, 0); // right: 1vw
    expect(start.moonTop).toBeCloseTo(-4 * start.vh, 0); // top: -4vh
    expect(start.clouds[0]!.opacity, "top cloud hidden").toBe(0);
    expect(start.clouds[2]!.opacity, "bottom cloud hidden").toBe(0);

    await page.locator("[data-rise]").scrollIntoViewIfNeeded();
    // Sample the moon on its way up.
    const path: { x: number; y: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const now = await pose(page);
      path.push({ x: now.moonRightGap, y: now.moonTop });
      await page.waitForTimeout(80);
    }
    await expect.poll(async () => (await pose(page)).state).toBe("risen");
    await page.waitForTimeout(1_800); // the rise takes 1.5s

    const end = await pose(page);
    expect(end.moonRightGap).toBeCloseTo(12 * end.vh, 0); // right: 12vh
    expect(end.moonTop).toBeCloseTo(-9 * end.vh, 0); // top: -9vh

    // An arc, not a straight line: partway, the moon is well above the line
    // from its start to its end (it rises faster than it moves across).
    const a = { x: start.moonRightGap, y: start.moonTop };
    const b = { x: end.moonRightGap, y: end.moonTop };
    const aboveTheLine = path.map((p) => {
      const t = (p.x - a.x) / (b.x - a.x);
      return a.y + t * (b.y - a.y) - p.y;
    });
    expect(Math.max(...aboveTheLine)).toBeGreaterThan(5);

    // The clouds eased in: the top one from 100px to the left, the bottom
    // one from 50px to the right (in the drawing's units), and faded in.
    expect(end.clouds[0]!.left - start.clouds[0]!.left).toBeCloseTo(100 * end.scale, 0);
    expect(start.clouds[2]!.left - end.clouds[2]!.left).toBeCloseTo(50 * end.scale, 0);
    expect(end.clouds[0]!.opacity).toBeCloseTo(0.1, 2);
    expect(end.clouds[2]!.opacity).toBeCloseTo(0.1, 2);
  });

  test("only on the homepage", async ({ page }) => {
    for (const url of ["/blog/design-apis", "/journey", "/about"]) {
      await page.goto(url, { waitUntil: "networkidle" });
      expect(await page.locator("[data-rise]").count(), url).toBe(0);
    }
  });
});

test("every link in the footer opens in a new tab", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "links are the same at every size");
  for (const url of [...PAGES, "/blog", "/about"]) {
    await page.goto(url);
    const links = await page.$$eval("footer a", (as) =>
      as.map((a) => ({
        href: a.getAttribute("href"),
        target: a.getAttribute("target"),
        rel: (a.getAttribute("rel") ?? "").split(/\s+/),
      })),
    );
    expect(links.length, `${url} has footer links`).toBeGreaterThan(5);
    for (const link of links) {
      expect(link.target, `${url}: ${link.href} opens in a new tab`).toBe("_blank");
      // The new tab can't reach back into this one.
      expect(link.rel, `${url}: ${link.href} rel`).toEqual(
        expect.arrayContaining(["noopener", "noreferrer"]),
      );
    }
  }
});

test("a post's own Read more list opens posts in the same tab", async ({ page }) => {
  await page.goto("/blog/design-language-system");
  const sideLinks = page.locator("a[href^='/blog/']:not(footer a)");
  expect(await sideLinks.count()).toBeGreaterThan(3);
  for (const target of await sideLinks.evaluateAll((as) => as.map((a) => a.getAttribute("target"))))
    expect(target).toBeNull();
});
