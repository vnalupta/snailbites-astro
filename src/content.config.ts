import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Blog posts: one Markdown (or MDX) file each in src/content/blog/.
 * File names start with the date (2019-10-04-redesign.md); the URL comes from
 * the `path` field, so /blog/redesign stays the same as on the old site.
 * Run `npm run new:post "My title"` to start a new one.
 */
const blog = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/blog",
    generateId: ({ data }) => String(data.path),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    /** "old" for posts carried over from earlier versions of the site */
    meta: z.string().optional(),
    /** The URL slug: /blog/<path> */
    path: z.string().regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes"),
    /** Set to true to keep a post out of the build while you work on it */
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
