import { expect, test } from "@playwright/test";
import { postUrls } from "./posts";

/**
 * Every link from one page of the site to another lands somewhere: the page
 * exists, and a #section it points at is on that page. Catches a link to a
 * post that is still a draft, a renamed post, or a section id that changed.
 *
 * Links don't depend on screen size, so this runs once, on the desktop size.
 */
const PAGES = ["/", "/blog", "/about", "/journey", ...postUrls()];

test("links between pages lead somewhere", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "links are the same at every size");

  // Where each internal link goes, and which pages link there.
  const targets = new Map<string, Set<string>>();
  for (const from of PAGES) {
    await page.goto(from);
    const hrefs = await page.$$eval("a[href]", (links) =>
      links.map((link) => (link as HTMLAnchorElement).href),
    );
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== new URL(page.url()).origin) continue;
      const target = url.pathname + url.hash;
      if (!targets.has(target)) targets.set(target, new Set());
      targets.get(target)!.add(from);
    }
  }
  expect(targets.size, "found the site's links").toBeGreaterThan(5);

  const broken: string[] = [];
  for (const [target, from] of targets) {
    const [path, id] = target.split("#");
    const response = await request.get(path);
    if (response.status() !== 200) {
      broken.push(`${target} → ${response.status()} (linked from ${[...from].join(", ")})`);
      continue;
    }
    if (!id) continue;
    await page.goto(path);
    if (!(await page.locator(`[id="${decodeURIComponent(id)}"]`).count())) {
      broken.push(`${target} → no #${id} on the page (linked from ${[...from].join(", ")})`);
    }
  }
  expect(broken, "links that lead nowhere").toEqual([]);
});
