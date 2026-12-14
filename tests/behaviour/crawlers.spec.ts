import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { postUrls } from "./posts";

/**
 * Search engines and AI agents can read the site's pages, but not the files
 * behind them. Two layers, both checked here against everything the pages
 * actually use:
 *
 * - robots.txt asks crawlers not to fetch images or the talk PDF at all.
 *   Styles, scripts and fonts stay fetchable so a search engine sees each
 *   page as people do.
 * - _headers (applied by Cloudflare, not by `astro preview`) marks every
 *   asset and the PDF X-Robots-Tag: noindex, for crawlers that fetch them
 *   anyway, and leaves the pages alone.
 *
 * Neither depends on screen size, so this runs once, at desktop size.
 */
const PAGES = ["/", "/blog", "/about", "/journey", ...postUrls()];

/** What the site's pages link to and load, split into pages and files. */
async function siteUrls(page: import("@playwright/test").Page) {
  const pages = new Set<string>(PAGES);
  const images = new Set<string>();
  const pdfs = new Set<string>();
  const code = new Set<string>(); // styles, scripts, fonts
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.origin !== "http://localhost:4321") return;
    const type = request.resourceType();
    if (type === "image") images.add(url.pathname);
    if (["stylesheet", "script", "font"].includes(type)) code.add(url.pathname);
  });
  for (const path of PAGES) {
    await page.goto(path);
    // Load lazy pictures and everything a scroll brings in.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
        scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    });
    await page.waitForLoadState("networkidle");
    const links = await page.$$eval("a[href]", (as) =>
      as.map((a) => (a as HTMLAnchorElement).href),
    );
    const sources = await page.$$eval("img", (imgs) =>
      imgs.flatMap((img) => [img.currentSrc, img.src].filter(Boolean)),
    );
    for (const href of [...links, ...sources]) {
      const url = new URL(href);
      if (url.origin !== new URL(page.url()).origin) continue;
      if (/\.pdf$/i.test(url.pathname)) pdfs.add(url.pathname);
      else if (/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(url.pathname)) images.add(url.pathname);
      else if (!/\.(xml|txt)$/.test(url.pathname)) pages.add(url.pathname);
    }
  }
  return { pages, images, pdfs, code };
}

// --- robots.txt, read the way RFC 9309 says: the longest matching rule
// wins, Allow wins a tie, `*` is any characters and `$` ends the path.
type Rule = { allow: boolean; pattern: string };
function robotsRules(text: string): Rule[] {
  const rules: Rule[] = [];
  let forEveryone = false;
  for (const line of text.split("\n").map((l) => l.replace(/#.*/, "").trim())) {
    const [key, ...rest] = line.split(":");
    const value = rest.join(":").trim();
    if (/^user-agent$/i.test(key)) forEveryone = value === "*";
    else if (forEveryone && /^(allow|disallow)$/i.test(key) && value)
      rules.push({ allow: /^allow$/i.test(key), pattern: value });
  }
  return rules;
}
function robotsAllow(rules: Rule[], path: string): boolean {
  const toRegExp = (pattern: string) =>
    new RegExp(
      "^" +
        pattern
          .replace(/[.+?^{}()|[\]\\]/g, "\\$&")
          .replace(/\*/g, ".*")
          .replace(/\\?\$$/, "$"),
    );
  const matches = rules.filter((rule) => toRegExp(rule.pattern).test(path));
  if (!matches.length) return true;
  matches.sort((a, b) => b.pattern.length - a.pattern.length || Number(b.allow) - Number(a.allow));
  return matches[0].allow;
}

// --- _headers, read the way Cloudflare does: a URL pattern (one `*`
// matching anything) and the headers below it.
function robotsTagFor(path: string): string {
  const text = readFileSync(join(process.cwd(), "dist/_headers"), "utf8");
  const tags: string[] = [];
  let applies = false;
  for (const raw of text.split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      const pattern = raw
        .trim()
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*");
      applies = new RegExp(`^${pattern}$`).test(path);
    } else if (applies && /^\s*x-robots-tag:/i.test(raw)) {
      tags.push(raw.split(":").slice(1).join(":").trim());
    }
  }
  return tags.join(", ");
}

test("search engines and agents can read every page, but not the files behind them", async ({
  page,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the rules are the same at every size");
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const robots = await response.text();
  expect(robots).toMatch(/^Sitemap: https:\/\/snailbit\.es\/sitemap-index\.xml$/m);
  const rules = robotsRules(robots);
  const { pages, images, pdfs, code } = await siteUrls(page);

  // Make sure the crawl found the kinds of files it should.
  expect(images.size, "pictures found").toBeGreaterThan(20);
  expect([...pdfs], "the talk PDF is linked").toContain("/CSSDevConf.pdf");
  expect(code.size, "styles, scripts and fonts found").toBeGreaterThan(5);

  const wrong: string[] = [];
  for (const path of [...pages, "/rss.xml", "/sitemap-index.xml"]) {
    if (!robotsAllow(rules, path)) wrong.push(`${path}: a page, but robots.txt blocks it`);
    if (robotsTagFor(path))
      wrong.push(`${path}: a page, but _headers marks it ${robotsTagFor(path)}`);
  }
  for (const path of [...images, ...pdfs]) {
    if (path === "/crown.png") continue; // the site icon search results show
    if (robotsAllow(rules, path)) wrong.push(`${path}: robots.txt lets crawlers fetch it`);
  }
  for (const path of [...images, ...pdfs, ...code]) {
    if (path === "/crown.png") continue;
    if (!/\bnoindex\b/.test(robotsTagFor(path)))
      wrong.push(`${path}: _headers doesn't mark it noindex`);
  }
  for (const path of code) {
    // Blocking these would make search engines see unstyled pages.
    if (!robotsAllow(rules, path)) wrong.push(`${path}: robots.txt blocks a style, script or font`);
  }
  expect(robotsAllow(rules, "/crown.png"), "the site icon stays fetchable").toBe(true);
  expect(wrong).toEqual([]);
});
