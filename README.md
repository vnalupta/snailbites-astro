# snailbites-astro

The Astro home for [snailbit.es](https://snailbit.es), the digital home of Vincent Nalupta. It replaces the Next.js site in [snailbites-nextjs-v2](https://github.com/vnalupta/snailbites-nextjs-v2) and is built to look exactly the same; a visual test checks that on every PR.

## Stack

|                 |                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| Framework       | [Astro](https://astro.build) 7, fully static output                                                                 |
| Styles          | [Vanilla Extract](https://vanilla-extract.style) (`.css.ts`) and Sass, carried over unchanged from the Next.js site |
| Content         | Markdown/MDX blog posts in a typed content collection; Markdown pages                                               |
| Font            | Poppins via [Fontsource](https://fontsource.org/fonts/poppins), served from the site itself                         |
| Images          | Astro's `<Image />`: resized and converted to WebP at build time                                                    |
| Types           | TypeScript (strict), checked with `astro check`                                                                     |
| Lint and format | ESLint 10 with the Astro and accessibility plugins, Prettier with the Astro plugin                                  |
| Visual tests    | Playwright, comparing every page against the live site at phone, tablet and desktop widths                          |
| Hosting         | Cloudflare Workers static assets, built and deployed by Workers Builds                                              |
| CI              | GitHub Actions on every PR and push to `main`                                                                       |
| Updates         | Dependabot, weekly                                                                                                  |

## Run it

Needs Node 22.23.4 or later (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321
```

| Command                    | What it does                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run new:post "Title"` | Starts a new blog post (see below)                                                                   |
| `npm run build`            | Builds the static site into `dist/`                                                                  |
| `npm run preview`          | Serves `dist/` locally                                                                               |
| `npm run check`            | Type-checks `.astro` and `.ts` files                                                                 |
| `npm run lint`             | ESLint                                                                                               |
| `npm run format`           | Prettier, writing fixes                                                                              |
| `npm test`                 | Checks the shared styles behave: blog post reading styles, footer clouds (run `npm run build` first) |
| `npm run test:visual`      | Compares the build against the live site (run `npm run build` first)                                 |
| `npm run deploy`           | Builds and deploys to Cloudflare from your machine (normally Workers Builds does this)               |

## Writing

### A blog post

```bash
npm run new:post "My post title"
```

This creates `src/content/blog/YYYY-MM-DD-my-post-title.md` with the front matter filled in and `draft: true`. Drafts show up in `npm run dev` but not on the live site. Write the post, fill in `description`, delete `draft: true`, and open a PR. The post appears at `/blog/<path>`, in the "Read more" list and the footer, and in the RSS feed at `/rss.xml`.

Front matter is checked when the site builds (see `src/content.config.ts`), so a missing title or a malformed date fails the build instead of breaking the page. Use `.mdx` instead of `.md` to include components in a post.

Prettier leaves `src/content/blog/` alone, so posts stay exactly as written.

Posts are set for reading (`src/components/prose.css.ts`): 18px text in the site's light Poppins, about 70 characters a line, 1.7 line height. Plain Markdown gets the house styles:

| Write                 | You get                                                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `> A quote`           | A dark card with a plum circle and a neon-to-teal panel stacked behind it, like the art in the bio                                                        |
| ` ```html ` … ` ``` ` | A small editor window: a dark panel under a title bar with window dots and the language (HTML, CSS, JS…), scrolling sideways instead of widening the page |
| `` `buttons.scss` ``  | An inline technical term (file names, class names, commands) in monospace on a faint dark chip                                                            |

Images in posts are lifted off the page by a soft shadow that follows their shape. Logos floated beside a heading (`<img … style="float: left; …">`, as in Styleguide Driven Development) are left plain. To put a diagram with a transparent background on a white card, wrap it in a figure, with blank lines around the image so Markdown still reads it:

```md
<figure class="framed">

![What the diagram shows](/assets/blogs/diagram.png)

</figure>
```

To use them outside Markdown, import `quote`, `codeBlock` or `term` from `prose.css.ts`, or put `prose` on an element to style everything inside it. A quote's stacked layers need the element around it to have `isolation: isolate` (`prose` has it).

### A page

Create `src/pages/<name>.md`:

```md
---
layout: "@/layouts/PageLayout.astro"
title: About
description: One sentence for search engines and link previews.
---

Your content in Markdown.
```

It's served at `/<name>` with the site's navigation, mountains and footer. `src/pages/about.md` is the example. For a page that needs its own layout, use a `.astro` file instead.

### The journey page

`/journey` is a scroll story: an intro with a Begin button, then slides down the page, with one line that draws itself as you scroll, bends around each slide's text and ends by tracing and filling the footer's sun. Dots on the right jump to each slide.

It's one hand-written page, `src/pages/journey.astro`. Each slide is a `<JourneySlide>`:

```astro
<JourneySlide side="left" kicker="2016" title="Wrangling CSS">
  <p>Anything: text, images, components.</p>
  <JourneyImage src={tgoodman} alt="The Tim Goodman portfolio site" />
  <p>
    <a href="/blog/wrangling-your-css">Read the post &rarr;</a>
  </p>
</JourneySlide>
```

- `side` is the half the text sits in; the line bends through the other half.
- `title` is the slide's heading and its label on the dots. It also gives the slide an id, so `/journey#wrangling-css` links straight to it (pass `id` to choose your own).
- `<JourneyImage>` adds a picture above the slide's link, shown in a device: a laptop screen (the default) or, with `frame`, a code `"editor"` window, a web `"browser"` window or a `"phone"`. The device is as wide as the text; the phone is narrower. `src` is an image imported from `src/assets/` (`import dls from "@/assets/screenshots/dls.png";`), which is resized to fit, or the path of one in `public/`, such as a blog post's image (`src="/assets/blogs/standard-after.png"`), which is served as is. Give it `alt` text. The laptop's screen and the browser's page fit the screenshots in `src/assets/screenshots/` (580 × 333) exactly, and the phone's screen fits an iPhone screenshot (1206 × 2622); the editor shows code from the top, as wide as the window; other shapes are trimmed to fill. The drawings are in `src/assets/devices/`, and `src/components/journey/frames.ts` says where each one's opening is.
- Add, remove or reorder slides and the line and dots follow; nothing else to update.

The pieces: `src/components/journey/` (intro, slide, image, line, dots, each with its `.css.ts`), `src/scripts/journey/geometry.ts` (the line's shape), `src/scripts/journey/story.ts` (scrolling, Begin, dots, drawing), and `src/scripts/journey/settings.ts` (speeds and distances to tweak). Smooth scrolling comes from [Lenis](https://lenis.darkroom.engineering), loaded only on this page.

## Where things are

| Path                   | What's there                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src/pages/`           | One file per URL: `index.astro` (home), `blog/`, `about.md`, `404.astro`, `rss.xml.ts`                          |
| `src/layouts/`         | `BaseLayout` (head, fonts, global styles), `BlogLayout` (nav, mountains, footer), `PageLayout` (Markdown pages) |
| `src/components/`      | One `.astro` file per section, next to its `.css.ts` styles                                                     |
| `src/globals/`         | Colors (`tokens.ts`, `color.module.scss`), global styles, fonts                                                 |
| `src/data/projects.ts` | The Featured Projects list                                                                                      |
| `src/assets/`          | Images that Astro optimizes (profile photo, project screenshots)                                                |
| `public/`              | Files served as-is (`crown.png`, images used in blog posts)                                                     |

## Deploys

Cloudflare Workers Builds is connected to this repo:

- **Push to `main`:** builds and deploys to production.
- **Any other branch:** builds a preview. The preview URL is posted as a comment on the PR.

`wrangler.jsonc` tells Cloudflare to serve `dist/` as static files and to use `404.html` for unknown URLs. There is no Worker code.

## The behaviour tests

`tests/behaviour/` checks the styles shared across pages, rule by rule, against this build at 390, 768 and 1280 px wide. CI runs them on every PR as "Shared styles behave".

- **`prose.spec.ts`**, on every published post (read from `src/content/blog/`, so new posts are covered without adding them anywhere):
  - **Fits the screen:** the page doesn't scroll sideways, and nothing sticks out of the post's column.
  - **Reading type:**
    - 18 px text (17 px on phones) in the light Poppins;
    - line height of at least 1.5;
    - 45–80 characters a line (at least 28 on phones).
  - **Quotes** are dark cards, and their circle and panel can be seen behind them.
  - **Code blocks:**
    - they have the title bar;
    - their label matches the fence's language;
    - they scroll sideways;
    - they don't share the quote's colour.
  - **Inline terms** are monospace chips.
  - **Pictures:** every picture loads and has the shadow. Logos floated beside headings stay plain and beside their heading, and `framed` pictures sit on the white card.
- **`footer.spec.ts`:** on `/`, a post and `/journey`, the footer's clouds sit in the same place in the drawing at every window size as at 1440 × 900, including 1728 × 1117, 1920 × 1080 and 1024 × 1366, and stay on screen.

To find the post's text, the tests use `[data-prose]` on its container in `BlogBody.astro`, so they don't depend on generated class names.

## The visual test

`tests/visual.spec.ts` loads each page on the reference site (`REFERENCE_URL`, default https://snailbit.es) and on this build, scrolls through so every reveal animation has run, takes full-page screenshots at 390, 768 and 1280 px wide, and fails if more than 0.5% of pixels differ. The CI run uploads the screenshots and diff images as the `visual-report` artifact.

Until the domain moves to this site, the reference is the old Next.js site, so the test proves the port matches. After that, it compares each PR against what's live, so a dependency upgrade can't quietly change how the site looks. New pages need adding to `ROUTES` in the test once they're live.

**Changing how pages look on purpose?** Add the `visual-change` label to the PR. The comparison is then skipped instead of failing, because it would only show the change you meant to make. Adding or removing the label re-runs the checks. The behaviour tests still run, and the comparison always runs on `main`, so after the PR deploys it's comparing against the new look.
