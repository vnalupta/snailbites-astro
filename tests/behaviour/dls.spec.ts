import { expect, test } from "@playwright/test";

test("the DLS post ends with a link to the CSS Dev Conf talk", async ({ page, request }) => {
  await page.goto("/blog/design-language-system");
  const last = page.locator("[data-prose] > *").last();
  const link = last.locator("a");
  await expect(link).toHaveText("Learn more about my language research from my CSS Dev Conf talk");
  await expect(link).toHaveAttribute("href", "/CSSDevConf.pdf");
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();

  const pdf = await request.get("/CSSDevConf.pdf");
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});
