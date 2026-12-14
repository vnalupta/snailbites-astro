import { test, expect } from "@playwright/test";

/**
 * The homepage's Featured Projects section (Work.astro). From 760px wide the
 * screenshots sit on an iMac (630px); below that, on a phone turned on its
 * side that scales to the column, with the caption below it. Either way the
 * section fits the screen and every project link stays visible.
 */

const PHONE = 760;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // the moon sits in its place
  await page.goto("/", { waitUntil: "networkidle" });
});

test("Featured Projects fits the screen with every link visible", async ({ page }) => {
  await page.locator("#work").scrollIntoViewIfNeeded();
  const layout = await page.evaluate(() => {
    const work = document.querySelector("#work")!;
    const off = [...work.querySelectorAll<HTMLElement>("*")]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && (box.left < -1 || box.right > window.innerWidth + 1);
      })
      .map((el) => el.outerHTML.slice(0, 60));
    const links = [...document.querySelectorAll<HTMLElement>("[data-project]")].map((a) => {
      const box = a.getBoundingClientRect();
      return { name: a.textContent!.trim(), left: box.left, right: box.right };
    });
    return { pageWidth: document.documentElement.scrollWidth, off, links };
  });
  const width = page.viewportSize()!.width;

  expect(layout.pageWidth, "the page scrolls sideways").toBeLessThanOrEqual(width);
  expect(layout.off, "these stick out past the screen").toEqual([]);
  for (const link of layout.links) {
    expect(link.left, link.name).toBeGreaterThanOrEqual(0);
    expect(link.right, link.name).toBeLessThanOrEqual(width);
  }
});

test("screenshots sit on an iMac, or a phone on small screens", async ({ page }) => {
  const figure = page.locator("[data-work-figure]");
  await figure.scrollIntoViewIfNeeded();
  await expect(page.locator("[data-work-screenshots]")).toHaveCSS("opacity", "1");
  const view = await page.evaluate(() => {
    const frame = document.querySelector<HTMLElement>("[data-work-figure]")!;
    const shots = document.querySelector<HTMLElement>("[data-work-screenshots]")!;
    const shot = document.querySelector<HTMLImageElement>("[data-screenshot]")!;
    const caption = document.querySelector<HTMLElement>("[data-work-caption]")!;
    const screen = shots.parentElement!;
    const box = (el: Element) => el.getBoundingClientRect();
    return {
      frame: { width: box(frame).width, height: box(frame).height },
      frameBackground: getComputedStyle(frame).backgroundImage,
      screenBackground: getComputedStyle(screen).backgroundImage,
      screen: box(shots).toJSON() as DOMRect,
      shot: box(shot).toJSON() as DOMRect,
      fit: getComputedStyle(shot).objectFit,
      captionTop: box(caption).top,
      captionPosition: getComputedStyle(caption).position,
    };
  });

  if (page.viewportSize()!.width < PHONE) {
    expect(view.screenBackground, "the phone frame").toContain("data:image/svg+xml");
    expect(view.frameBackground).toBe("none");
    // The whole screenshot, inside the phone's screen.
    expect(view.fit).toBe("contain");
    expect(view.shot.left).toBeGreaterThanOrEqual(view.screen.left - 1);
    expect(view.shot.right).toBeLessThanOrEqual(view.screen.right + 1);
    expect(view.shot.top).toBeGreaterThanOrEqual(view.screen.top - 1);
    expect(view.shot.bottom).toBeLessThanOrEqual(view.screen.bottom + 1);
    // The caption sits below the phone, not over its screen.
    expect(view.captionPosition).toBe("static");
    expect(view.captionTop).toBeGreaterThanOrEqual(view.screen.bottom);
  } else {
    expect(view.frameBackground, "the iMac").toContain("work-imac");
    expect(view.frame.width).toBe(630);
    expect(view.frame.height).toBe(490);
    expect(view.shot.width).toBe(580);
    expect(view.shot.height).toBe(333);
  }
});

test("the section ends clear of the footer's moon", async ({ page }) => {
  await page.locator("[data-rise]").scrollIntoViewIfNeeded();
  const gap = await page.evaluate(() => {
    const work = document.querySelector("#work")!;
    const lastText = [...work.querySelectorAll("[data-work-caption], [data-project]")]
      .map((el) => el.getBoundingClientRect().bottom)
      .reduce((a, b) => Math.max(a, b));
    const moon = document
      .querySelector("[data-rise] svg[viewBox='0 0 100 100']")!
      .getBoundingClientRect();
    return moon.top - lastText;
  });
  expect(gap, "space between the caption and the moon").toBeGreaterThanOrEqual(24);
});

test("the bio's button leads to the journey", async ({ page }) => {
  const button = page.locator("[data-bio-profile] > a").last();
  await expect(button).toHaveText("About Me");
  await expect(button).toHaveAttribute("href", "/journey");
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeVisible();
  // The bio ends on the talks paragraph, with room before the button.
  const last = page.locator("[data-bio-profile] > p").last();
  await expect(last).toContainText("fun talks");
  const gap = await button.evaluate(
    (a) => a.getBoundingClientRect().top - a.previousElementSibling!.getBoundingClientRect().bottom,
  );
  expect(gap).toBeGreaterThanOrEqual(30);
});
