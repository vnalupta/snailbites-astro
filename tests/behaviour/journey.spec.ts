import { expect, test } from "@playwright/test";

const ANNOUNCEMENT = "https://www.facebook.com/reel/1360018879259716";

test.describe("the journey", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/journey");
  });

  test("the last slide links to PayPal's announcement, under its picture", async ({ page }) => {
    const slide = page.locator("[data-journey-slide]").last();
    await expect(slide).toHaveAttribute("data-title", "The PayPal Design Systems Team");

    const link = slide.locator(`a[href="${ANNOUNCEMENT}"]`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveText(/announcement/i);

    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport();
    // Nothing covers it, so it can be clicked. Checked at the middle of each
    // line: on a narrow phone the link can wrap, and the middle of its whole
    // box then falls between the lines.
    const covered = await link.evaluate((a: HTMLAnchorElement) =>
      [...a.getClientRects()]
        .filter(
          (line) =>
            document
              .elementFromPoint(line.x + line.width / 2, line.y + line.height / 2)
              ?.closest("a") !== a,
        )
        .map((line) => `${Math.round(line.x)},${Math.round(line.y)}`),
    );
    expect(covered, "lines of the link that something covers").toEqual([]);
    // The arrow stays with the last word rather than wrapping on its own.
    await expect(link).toHaveText(/announcement\u00a0→/);
    const box = (await link.boundingBox())!;

    // The picture comes first and the link sits below it, as on the other slides.
    const picture = (await slide.locator("img").last().boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(picture.y + picture.height);
  });

  test("each slide is dated by season, in order", async ({ page }) => {
    // Seasons start with the month a role or project started: Dec–Feb is
    // winter (Dec 2017 is Winter 2017), Mar–May spring, and so on.
    const SEASONS = ["Winter", "Spring", "Summer", "Fall"];
    const kickers = await page
      .locator("[data-journey-slide] [data-journey-copy] > p:first-child")
      .allTextContents();
    expect(kickers.length).toBeGreaterThan(3);
    const when = kickers.map((kicker) => {
      const match = /^(Winter|Spring|Summer|Fall) (\d{4})$/.exec(kicker.trim());
      expect(match, `"${kicker}" reads like "Spring 2015"`).not.toBeNull();
      return Number(match![2]) * 4 + SEASONS.indexOf(match![1]);
    });
    expect(when, "slides run oldest to newest").toEqual([...when].sort((a, b) => a - b));
  });

  test("the opening title and the Spotify slide's link", async ({ page }) => {
    const title = page.locator("main h1");
    await expect(title).toHaveText(/^\s*The twists and turns of[\s\u00a0]a\s+design engineer\s*$/);
    // The line break puts "design engineer" on a line of its own.
    await expect(title.locator("br")).toHaveCount(1);
    // No word ends up alone on a line of the title.
    const lonely = await title.evaluate((h1) => {
      const range = document.createRange();
      const lines = new Map<number, string>();
      const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const match of node.textContent!.matchAll(/\S+/g)) {
          range.setStart(node, match.index!);
          range.setEnd(node, match.index! + match[0].length);
          const top = Math.round(range.getBoundingClientRect().top);
          lines.set(top, `${lines.get(top) ?? ""} ${match[0]}`.trim());
        }
      }
      return [...lines.values()].filter((line) => !/\s/.test(line) && line.length < 4);
    });
    expect(lonely, "short words alone on a line").toEqual([]);
    // "design engineer" keeps the title's neon highlight.
    await expect(title.locator("em")).toHaveText("design engineer");

    const spotify = page.locator('[data-journey-slide][data-title="Spotify Infrastructure"]');
    const link = spotify.locator("a");
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", "https://backstage.spotify.com/");
    await expect(link).toHaveText(/^\s*Learn more about Backstage\u00a0→\s*$/);
    // Below the Backstage picture, like the other slides' links.
    await link.scrollIntoViewIfNeeded();
    const picture = (await spotify.locator("img").last().boundingBox())!;
    expect((await link.boundingBox())!.y).toBeGreaterThanOrEqual(picture.y + picture.height);
  });

  test("slide links that leave the site open in a new tab", async ({ page }) => {
    const external = await page.$$eval("[data-journey-slide] a[href^='http']", (links) =>
      links
        .filter((link) => new URL((link as HTMLAnchorElement).href).origin !== location.origin)
        .map((link) => ({
          href: link.getAttribute("href"),
          target: link.getAttribute("target"),
          rel: (link.getAttribute("rel") ?? "").split(/\s+/),
        })),
    );
    expect(external.map((link) => link.href)).toEqual(
      expect.arrayContaining([ANNOUNCEMENT, "https://backstage.spotify.com/"]),
    );
    for (const link of external) {
      expect(link.target, `${link.href} opens in a new tab`).toBe("_blank");
      // The new tab can't reach back into this one, or learn where it came from.
      expect(link.rel, `${link.href} rel`).toEqual(
        expect.arrayContaining(["noopener", "noreferrer"]),
      );
    }
  });
});
