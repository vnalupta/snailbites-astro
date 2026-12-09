#!/usr/bin/env node
/**
 * Starts a new blog post.
 *
 *   npm run new:post "My post title"
 *
 * Creates src/content/blog/YYYY-MM-DD-my-post-title.md with the front matter
 * filled in and `draft: true`, so it shows in `npm run dev` but not on the
 * live site until you remove that line.
 */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const title = process.argv.slice(2).join(" ").trim();
if (!title) {
  console.error('Usage: npm run new:post "My post title"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize("NFKD")
  .replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

if (!slug) {
  console.error("The title needs at least one letter or number.");
  process.exit(1);
}

const now = new Date();
const day = now.toISOString().slice(0, 10);
const file = join("src", "content", "blog", `${day}-${slug}.md`);

if (existsSync(file)) {
  console.error(`${file} already exists.`);
  process.exit(1);
}

const frontmatter = [
  "---",
  `title: ${JSON.stringify(title)}`,
  `date: "${now.toISOString()}"`,
  'description: ""',
  "meta: new",
  `path: ${slug}`,
  "draft: true",
  "---",
  "",
  "Start writing here.",
  "",
].join("\n");

writeFileSync(file, frontmatter);
console.log(`Created ${file}`);
console.log(`Preview it at http://localhost:4321/blog/${slug} with npm run dev.`);
console.log("Fill in the description, and delete `draft: true` when it's ready to publish.");
