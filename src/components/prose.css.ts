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
 * - 18px text (16-20px is typical for long reads), 17px on phones
 * - regular weight (400): the site's light 300 is too thin at reading sizes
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

// "Poppins Text" is Poppins at 400 under its own name (globals/fonts.css).
globalStyle(`${prose} :where(p, li)`, {
  fontFamily: `"Poppins Text", "Poppins", "Poppins Fallback"`,
  fontSize: "1em",
  fontWeight: 400,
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
 * Code blocks: a dark panel like the code editor on the journey page,
 * in a monospace font, scrolling sideways rather than wrapping or widening
 * the page.
 */
const codeBlockRule: StyleRule = {
  margin: "0 0 1.5em",
  padding: "1em 1.25em",
  overflowX: "auto",
  background: COLOR.sesame,
  border: "1px solid rgb(216 216 216 / 0.15)",
  borderRadius: "8px",
  color: COLOR.eggshell,
  fontFamily: MONO,
  fontSize: "0.85em",
  lineHeight: 1.6,
  tabSize: 2,
};

export const codeBlock = style(codeBlockRule);

globalStyle(`${prose} pre`, codeBlockRule);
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
