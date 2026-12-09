import { getCollection, type CollectionEntry } from "astro:content";

/** The post shown on /blog, as on the old site. */
export const FEATURE_POST = "redesign";

/** Published posts, newest first. Drafts are left out of production builds. */
export async function getSortedPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
