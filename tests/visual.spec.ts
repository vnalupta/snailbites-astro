import { test, expect, type Page, type TestInfo } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

/**
 * Pixel comparison against the reference site (REFERENCE_URL, default the
 * live snailbit.es). Until the domain switches, that's the old Next.js site,
 * so this proves the port looks the same. After the switch it compares each
 * PR against what's live, so upgrades can't quietly change the look.
 */
const REFERENCE_URL = (process.env.REFERENCE_URL ?? "https://snailbit.es").replace(/\/$/, "");

/** Share of pixels allowed to differ (image re-encoding causes tiny differences). */
const MAX_DIFF_RATIO = Number(process.env.MAX_DIFF_RATIO ?? 0.005);

/** Pages that exist on both sites. Add new pages here once they're live. */
const ROUTES = [
  "/",
  "/blog",
  "/blog/redesign",
  "/blog/design-apis",
  "/blog/styleguide-driven-development",
  "/blog/css-standardization",
  "/blog/wrangling-your-css",
];

/** Load a page and get it into its settled state: fonts loaded, every scroll reveal triggered. */
async function settle(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight / 3);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_200); // longest reveal transition is 500ms, plus the work drawer's delays
}

async function capture(page: Page, url: string) {
  await settle(page, url);
  return page.screenshot({
    fullPage: true,
    animations: "disabled",
    caret: "hide",
    // The "made with" credit line changed from NextJS to Astro on purpose.
    mask: [page.locator("footer p.small").first()],
  });
}

async function attach(testInfo: TestInfo, name: string, body: Buffer) {
  await testInfo.attach(name, { body, contentType: "image/png" });
}

for (const route of ROUTES) {
  test(`looks the same as the reference: ${route}`, async ({ page, baseURL }, testInfo) => {
    const reference = PNG.sync.read(await capture(page, `${REFERENCE_URL}${route}`));
    const candidate = PNG.sync.read(await capture(page, `${baseURL}${route}`));

    await attach(testInfo, "reference", PNG.sync.write(reference));
    await attach(testInfo, "candidate", PNG.sync.write(candidate));

    expect(
      { width: candidate.width, height: candidate.height },
      "page size should match the reference",
    ).toEqual({ width: reference.width, height: reference.height });

    const { width, height } = reference;
    const diff = new PNG({ width, height });
    const changed = pixelmatch(reference.data, candidate.data, diff.data, width, height, {
      threshold: 0.1,
    });
    await attach(testInfo, "diff", PNG.sync.write(diff));

    const ratio = changed / (width * height);
    testInfo.annotations.push({
      type: "diff",
      description: `${changed} px (${(ratio * 100).toFixed(3)}%)`,
    });
    expect(
      ratio,
      `${changed} pixels (${(ratio * 100).toFixed(2)}%) differ; see the diff attachment`,
    ).toBeLessThanOrEqual(MAX_DIFF_RATIO);
  });
}
