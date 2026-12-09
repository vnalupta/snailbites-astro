import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getSortedPosts } from "@/utils/posts";

export async function GET(context: APIContext) {
  const posts = await getSortedPosts();
  return rss({
    title: "Snailbites",
    description: "The blog of Vincent Nalupta",
    site: context.site ?? "https://snailbit.es",
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
  });
}
