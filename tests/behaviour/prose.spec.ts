import { test, expect, type Page } from "@playwright/test";
import { postUrls } from "./posts";

/**
 * The reading styles every blog post gets (src/components/prose.css.ts):
 * type and measure, quotes, code blocks, inline terms and pictures. Each test
 * runs on every post at each width in playwright.config.ts (phone, tablet,
 * desktop), so a new post, or a change to the shared styles, is checked
 * everywhere it shows up.
 */

const POSTS = postUrls();
const PHONE = 540; // prose.css.ts switches to phone sizes at this width

async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
}

test("every post is found", () => {
  expect(POSTS.length).toBeGreaterThan(0);
});

for (const url of POSTS) {
  test.describe(url, () => {
    test.beforeEach(async ({ page }) => {
      await open(page, url);
    });

    test("fits the screen: nothing in the post is wider than its column", async ({ page }) => {
      const result = await page.evaluate(() => {
        const prose = document.querySelector<HTMLElement>("[data-prose]")!;
        const column = prose.getBoundingClientRect();
        const wide = [...prose.querySelectorAll<HTMLElement>(":scope > *, img")]
          .filter((el) => el.getBoundingClientRect().right > column.right + 1)
          .map((el) => el.outerHTML.slice(0, 80));
        return {
          pageWidth: document.documentElement.scrollWidth,
          screenWidth: window.innerWidth,
          columnRight: column.right,
          wide,
        };
      });
      expect(result.pageWidth, "the page scrolls sideways").toBeLessThanOrEqual(result.screenWidth);
      expect(result.columnRight).toBeLessThanOrEqual(result.screenWidth);
      expect(result.wide, "these stick out past the column").toEqual([]);
    });

    test("reads comfortably: size, weight, line height and line length", async ({ page }) => {
      const text = await page.evaluate(() => {
        const paragraphs = [...document.querySelectorAll<HTMLElement>("[data-prose] > p")].filter(
          (p) => !p.querySelector("img") && p.textContent!.trim().length > 0,
        );
        // The longest paragraph gives the steadiest characters-a-line figure.
        const p = paragraphs.sort((a, b) => b.textContent!.length - a.textContent!.length)[0]!;
        const style = getComputedStyle(p);
        const lineHeight = parseFloat(style.lineHeight);
        const lines = Math.round(p.getBoundingClientRect().height / lineHeight);
        return {
          fontSize: parseFloat(style.fontSize),
          fontWeight: style.fontWeight,
          fontFamily: style.fontFamily,
          lineHeight,
          lines,
          charactersPerLine: p.textContent!.length / lines,
        };
      });
      const phone = page.viewportSize()!.width <= PHONE;

      expect(text.fontSize).toBe(phone ? 17 : 18);
      // The site's light Poppins, as everywhere else.
      expect(text.fontFamily).toMatch(/^"?Poppins"?,/);
      expect(text.fontWeight).toBe("300");
      // WCAG 1.4.12: text must work at 1.5 or more.
      expect(text.lineHeight / text.fontSize).toBeGreaterThanOrEqual(1.5);
      // 45-75 characters a line is comfortable; WCAG 1.4.8 says no more than 80.
      // Phones are narrower than that by nature; just keep them readable.
      if (text.lines > 2) {
        expect(text.charactersPerLine).toBeLessThanOrEqual(80);
        expect(text.charactersPerLine).toBeGreaterThanOrEqual(phone ? 28 : 45);
      }
    });

    test("quotes are cards with their layers showing behind them", async ({ page }) => {
      const quotes = page.locator("[data-prose] blockquote");
      for (const quote of await quotes.all()) {
        // Centre it, so the point below and to its right is on screen.
        await quote.evaluate((el) => el.scrollIntoView({ block: "center" }));
        const card = await quote.evaluate((el) => {
          const style = getComputedStyle(el);
          const circle = getComputedStyle(el, "::before");
          const panel = getComputedStyle(el, "::after");
          const box = el.getBoundingClientRect();
          // The panel sticks out 12px below and to the right of the card. If
          // the layers slipped behind the page's background (the post lost its
          // stacking context), this point would hit the page instead.
          const hit = document.elementFromPoint(box.right + 6, box.bottom + 6);
          return {
            background: style.backgroundColor,
            border: style.borderTopWidth,
            circle: circle.content !== "none" && circle.backgroundImage.includes("gradient"),
            circleRound: circle.borderRadius === "50%",
            panel: panel.content !== "none" && panel.backgroundImage.includes("gradient"),
            panelVisible: hit === el,
          };
        });
        expect(card.background).toBe("rgb(32, 32, 32)");
        expect(card.border).toBe("2px");
        expect(card.circle, "the circle behind the quote").toBe(true);
        expect(card.circleRound).toBe(true);
        expect(card.panel, "the panel behind the quote").toBe(true);
        expect(card.panelVisible, "the panel can be seen behind the card").toBe(true);
      }
    });

    test("code blocks are editor windows labelled with their language", async ({ page }) => {
      const blocks = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-prose] pre")].map((pre) => {
          const style = getComputedStyle(pre);
          const bar = getComputedStyle(pre, "::before");
          const label = getComputedStyle(pre, "::after");
          const quote = document.querySelector("[data-prose] blockquote");
          return {
            language: /language-(\w+)/.exec(pre.querySelector("code")?.className ?? "")?.[1],
            label: label.content,
            bar: bar.content !== "none" && bar.backgroundImage.includes("radial-gradient"),
            overflowX: style.overflowX,
            fontFamily: style.fontFamily,
            background: style.backgroundColor,
            quoteBackground: quote ? getComputedStyle(quote).backgroundColor : null,
          };
        }),
      );
      for (const block of blocks) {
        expect(block.bar, "the title bar with window dots").toBe(true);
        if (block.language) {
          const name = block.language === "sh" ? "SHELL" : block.language.toUpperCase();
          expect(block.label).toBe(`"${name}"`);
        }
        expect(block.overflowX, "long lines scroll inside the block").toBe("auto");
        expect(block.fontFamily).toMatch(/monospace/);
        // Code and quotes shouldn't look alike.
        if (block.quoteBackground) expect(block.background).not.toBe(block.quoteBackground);
      }
    });

    test("inline technical terms are monospace chips", async ({ page }) => {
      const terms = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-prose] :not(pre) > code")].map((code) => {
          const style = getComputedStyle(code);
          return {
            text: code.textContent,
            fontFamily: style.fontFamily,
            background: style.backgroundColor,
            radius: style.borderTopLeftRadius,
          };
        }),
      );
      for (const term of terms) {
        expect(term.fontFamily, term.text!).toMatch(/monospace/);
        expect(term.background, term.text!).not.toBe("rgba(0, 0, 0, 0)");
        expect(term.radius, term.text!).not.toBe("0px");
      }
    });

    test("pictures describe themselves; logos beside headings are decorative", async ({ page }) => {
      const pictures = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLImageElement>("[data-prose] img")].map((img) => ({
          src: img.getAttribute("src"),
          // Logos floated beside a heading that already names them.
          icon: (img.getAttribute("style") ?? "").includes("float"),
          alt: img.getAttribute("alt"),
        })),
      );
      const described = pictures.filter((picture) => !picture.icon);
      for (const picture of described) {
        expect(picture.alt?.trim(), `${picture.src} has alt text`).toBeTruthy();
      }
      // Two pictures with the same description usually means one was copied
      // and never updated.
      const alts = described.map((picture) => picture.alt);
      expect(alts.length, "each picture's alt text is its own").toBe(new Set(alts).size);
      for (const logo of pictures.filter((picture) => picture.icon)) {
        // alt="" tells screen readers to skip it; no alt at all reads out the
        // file name.
        expect(logo.alt, `${logo.src} is marked decorative (alt="")`).toBe("");
      }
    });

    test("pictures are lifted; logos beside headings stay plain", async ({ page }) => {
      await page.evaluate(async () => {
        // Make sure lazy pictures have loaded before checking them.
        for (const img of document.querySelectorAll("[data-prose] img")) {
          img.scrollIntoView();
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
      });
      await page.waitForLoadState("networkidle");
      const pictures = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLImageElement>("[data-prose] img")].map((img) => {
          const style = getComputedStyle(img);
          return {
            src: img.getAttribute("src"),
            // Logos beside headings are floated with an inline style; that's
            // what the styles key on too.
            icon: (img.getAttribute("style") ?? "").includes("float"),
            floated: style.float !== "none",
            loaded: img.complete && img.naturalWidth > 0,
            filter: style.filter,
            framed: !!img.closest("figure.framed"),
            background: style.backgroundColor,
            border: style.borderTopWidth,
          };
        }),
      );
      for (const picture of pictures) {
        expect(picture.loaded, `${picture.src} loads`).toBe(true);
        if (picture.icon) {
          expect(picture.filter, `${picture.src} is a logo and stays plain`).toBe("none");
          expect(picture.floated, `${picture.src} sits beside its heading`).toBe(true);
        } else {
          expect(picture.filter, `${picture.src} has the shadow`).toMatch(/drop-shadow/);
        }
        if (picture.framed) {
          expect(picture.background, `${picture.src} sits on a white card`).toBe(
            "rgb(255, 255, 255)",
          );
          expect(picture.border).toBe("2px");
        }
      }
    });
  });
}
