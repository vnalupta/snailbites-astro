import { style, globalStyle, type StyleRule } from "@vanilla-extract/css";
import { COLOR } from "@/globals/tokens";

/*
 * Long-form text: blog posts, and any page that wants the same reading
 * experience. Put `prose` on the element that wraps the text; Markdown inside
 * it is styled for you (paragraphs, lists, blockquotes, code blocks and
 * inline code). The pieces are also exported on their own (quote, codeBlock,
 * term) for use outside Markdown, e.g. <blockquote class={quote}>.
 *
 * The reading sizes follow common guidance for body text:
 * - 18px text (16-20px is typical for long reads), 17px on phones, in the
 *   site's light Poppins (300)
 * - about 70 characters a line (45-75 is comfortable; WCAG 1.4.8 says no
 *   more than 80)
 * - 1.7 line height (WCAG 1.4.12 asks that text work at 1.5 or more)
 * - more space between paragraphs than between lines, and headings closer
 *   to the text they introduce than to the text before them
 */

const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;

export const prose = style({
  maxWidth: "36em",
  fontSize: "1.125rem",
  lineHeight: 1.7,

  "@media": {
    "screen and (max-width: 540px)": {
      fontSize: "1.0625rem",
    },
  },
});

globalStyle(`${prose} :where(p, li)`, {
  fontSize: "1em",
});

globalStyle(`${prose} :where(p, ul, ol)`, {
  margin: "0 0 1.25em",
});

globalStyle(`${prose} :where(li + li)`, {
  marginTop: "0.4em",
});

globalStyle(`${prose} :where(h2, h3, h4)`, {
  margin: "1.75em 0 0.6em",
});

// A picture floated beside a code block (as in Design APIs): text after the
// block starts below the picture, and on phones the picture sits above the
// block instead of squeezing it. The float is set inline in the post, so it
// takes !important to undo.
globalStyle(`${prose} pre + *`, {
  clear: "both",
});

globalStyle(`${prose} img[style*="float"]`, {
  "@media": {
    "screen and (max-width: 540px)": {
      float: "none !important" as "none",
      display: "block",
      marginBottom: "1em",
    },
  },
});

/*
 * Block quotes: a card with layers stacked behind it, like the art behind
 * the photo in the homepage bio: a plum-to-indigo circle, and a rounded
 * neon-to-teal panel offset down and to the right.
 *
 * The layers sit behind the card with z-index -1, so the element the quote
 * sits in needs its own stacking context (prose has one). Elsewhere, give
 * the parent `isolation: isolate`.
 */
const quoteRule: StyleRule = {
  position: "relative",
  margin: "2.75em 1em 3em 1.25em",
  padding: "1.25em 1.5em",
  background: COLOR.sesame,
  border: `2px solid ${COLOR.eggshell}`,
  borderRadius: "6px",
  fontStyle: "italic",
};

const quoteCircle: StyleRule = {
  content: '""',
  position: "absolute",
  zIndex: -1,
  top: "-1.75em",
  left: "-1.25em",
  width: "6em",
  height: "6em",
  borderRadius: "50%",
  background: "linear-gradient(200deg, #4F1C48 0%, #3C4186 100%)",
};

const quotePanel: StyleRule = {
  content: '""',
  position: "absolute",
  zIndex: -1,
  inset: 0,
  transform: "translate(12px, 12px)",
  borderRadius: "6px",
  background: "linear-gradient(165deg, #D6E307 0%, #125458 85%)",
};

// On phones the quote keeps a little more of its width for text.
const quotePhone: StyleRule = {
  "@media": {
    "screen and (max-width: 540px)": {
      margin: "2.5em 0.75em 2.75em 0.75em",
      padding: "1em 1.15em",
    },
  },
};

const quoteText: StyleRule = {
  margin: 0,
  fontWeight: 300,
};

export const quote = style({
  ...quoteRule,
  ...quotePhone,
  "::before": quoteCircle,
  "::after": quotePanel,
});

globalStyle(`${prose}`, { isolation: "isolate" });
globalStyle(`${prose} blockquote`, { ...quoteRule, ...quotePhone });
globalStyle(`${prose} blockquote::before`, quoteCircle);
globalStyle(`${prose} blockquote::after`, quotePanel);
globalStyle(`${quote} p, ${prose} blockquote p`, quoteText);
globalStyle(`${quote} p + p, ${prose} blockquote p + p`, { marginTop: "0.75em" });

/*
 * Code blocks: a small editor window, like the code editor on the journey
 * page: a darker panel under a title bar with window dots and the code's
 * language (from the fence, ```html). Set apart from quotes, which are a
 * lighter card with a bright border and colour behind it. Long lines scroll
 * sideways rather than wrapping or widening the page.
 */
const codeBlockRule: StyleRule = {
  position: "relative",
  margin: "0 0 1.5em",
  padding: "2.9em 1.25em 1.1em",
  overflowX: "auto",
  background: "#16171b",
  border: "1px solid rgb(255 255 255 / 0.08)",
  borderRadius: "10px",
  color: COLOR.eggshell,
  fontFamily: MONO,
  fontSize: "0.85em",
  lineHeight: 1.6,
  tabSize: 2,
};

// The title bar, with three window dots at its left.
const codeBlockBar: StyleRule = {
  content: '""',
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  height: "2em",
  background: [
    "radial-gradient(circle at 1.1em 50%, #ff5f57 0.28em, transparent 0.31em)",
    "radial-gradient(circle at 2em 50%, #febc2e 0.28em, transparent 0.31em)",
    "radial-gradient(circle at 2.9em 50%, #28c840 0.28em, transparent 0.31em)",
    "#25262c",
  ].join(", "),
  borderBottom: "1px solid rgb(255 255 255 / 0.06)",
};

// The language, at the title bar's right.
const codeBlockLanguage: StyleRule = {
  position: "absolute",
  top: 0,
  right: "1.1em",
  lineHeight: "2.35em",
  fontSize: "0.85em",
  letterSpacing: "0.08em",
  color: "#9d9d9d",
};

const LANGUAGES: Record<string, string> = {
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  js: "JS",
  ts: "TS",
  jsx: "JSX",
  tsx: "TSX",
  json: "JSON",
  bash: "BASH",
  sh: "SHELL",
};

export const codeBlock = style({ ...codeBlockRule, "::before": codeBlockBar });

globalStyle(`${prose} pre`, codeBlockRule);
globalStyle(`${prose} pre::before`, codeBlockBar);
for (const [fence, label] of Object.entries(LANGUAGES)) {
  globalStyle(`${prose} pre:has(> code.language-${fence})::after`, {
    ...codeBlockLanguage,
    content: `"${label}"`,
  });
}
globalStyle(`${codeBlock} code, ${prose} pre code`, {
  padding: 0,
  background: "none",
  border: 0,
  fontSize: "1em",
});

/*
 * Inline technical terms (file names, class names, commands): monospace,
 * on a faint dark chip. In Markdown, wrap them in backticks: `buttons.scss`.
 */
const termRule: StyleRule = {
  padding: "0.1em 0.4em",
  background: "rgb(32 32 32 / 0.55)",
  border: "1px solid rgb(216 216 216 / 0.15)",
  borderRadius: "4px",
  fontFamily: MONO,
  fontSize: "0.85em",
  overflowWrap: "break-word",
};

export const term = style(termRule);

globalStyle(`${prose} :not(pre) > code`, termRule);

/*
 * Pictures in posts are lifted off the page by a soft shadow, as in a
 * lightbox. The shadow is a drop-shadow filter, so it follows a picture's
 * visible shape: a rectangle for a photo or screenshot, the photos
 * themselves in a collage with transparent gaps.
 *
 * Icons are left plain: pictures floated beside a heading with an inline
 * style, like the logos in Styleguide Driven Development:
 *
 *   <img src="/assets/blogs/styleguide-gulp-logo.svg" style="float: left; height: 65px; …">
 *
 * Diagrams with a transparent background can sit on a white card: wrap
 * them in a figure with the framed class (blank lines around the image so
 * Markdown still reads it):
 *
 *   <figure class="framed">
 *
 *   ![How the system fits together](/assets/blogs/design-api-flow.png)
 *
 *   </figure>
 *
 * (`raised` is still accepted on a figure; it's what every picture gets.)
 */
const PICTURE = `${prose} img:not([style*="float"])`;

globalStyle(PICTURE, {
  maxWidth: "100%",
  height: "auto",
  border: 0,
  borderRadius: "6px",
  filter: "drop-shadow(0 2px 2px rgb(0 0 0 / 0.2)) drop-shadow(0 14px 18px rgb(0 0 0 / 0.4))",
});

globalStyle(`${prose} figure:is(.raised, .framed)`, {
  margin: "2em 0 2.25em",
});

globalStyle(`${prose} figure:is(.raised, .framed) > p`, {
  margin: 0,
});

globalStyle(`${prose} figure:is(.raised, .framed) img`, {
  display: "block",
  boxSizing: "border-box",
  margin: 0,
});

globalStyle(`${prose} figure.framed img`, {
  padding: "1em",
  background: "#ffffff",
  border: `2px solid ${COLOR.eggshell}`,
});
