# snailbites-astro

The Astro home for [snailbit.es](https://snailbit.es), the digital home of Vincent Nalupta. It replaces the Next.js site in [snailbites-nextjs-v2](https://github.com/vnalupta/snailbites-nextjs-v2) and is built to look exactly the same.

## Stack

|                 |                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| Framework       | [Astro](https://astro.build) 7, fully static output                                                                 |
| Styles          | [Vanilla Extract](https://vanilla-extract.style) (`.css.ts`) and Sass, carried over unchanged from the Next.js site |
| Font            | Poppins via [Fontsource](https://fontsource.org/fonts/poppins), served from the site itself                         |
| Types           | TypeScript (strict), checked with `astro check`                                                                     |
| Lint and format | ESLint 10 with the Astro and accessibility plugins, Prettier with the Astro plugin                                  |
| Hosting         | Cloudflare Workers static assets, built and deployed by Workers Builds                                              |
| CI              | GitHub Actions on every PR and push to `main`                                                                       |
| Updates         | Dependabot, weekly                                                                                                  |

## Run it

Needs Node 22.23.4 or later (see `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321
```

| Command           | What it does                                                                           |
| ----------------- | -------------------------------------------------------------------------------------- |
| `npm run build`   | Builds the static site into `dist/`                                                    |
| `npm run preview` | Serves `dist/` locally                                                                 |
| `npm run check`   | Type-checks `.astro` and `.ts` files                                                   |
| `npm run lint`    | ESLint                                                                                 |
| `npm run format`  | Prettier, writing fixes                                                                |
| `npm run deploy`  | Builds and deploys to Cloudflare from your machine (normally Workers Builds does this) |

## Deploys

Cloudflare Workers Builds is connected to this repo:

- **Push to `main`:** builds and deploys to production.
- **Any other branch:** builds a preview. The preview URL is posted as a comment on the PR.

`wrangler.jsonc` tells Cloudflare to serve `dist/` as static files and to use `404.html` for unknown URLs. There is no Worker code.
