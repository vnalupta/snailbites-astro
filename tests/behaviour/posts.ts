import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Every published blog post's URL, read from the posts themselves, so a new
 * post is covered by the tests without adding it here. Drafts aren't built,
 * so they're left out.
 */
export function postUrls(): string[] {
  const dir = join(process.cwd(), "src/content/blog");
  return readdirSync(dir)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => readFileSync(join(dir, file), "utf8"))
    .filter((source) => !/^draft:\s*true\s*$/m.test(frontMatter(source)))
    .map((source) => {
      const path = /^path:\s*["']?([a-z0-9-]+)["']?\s*$/m.exec(frontMatter(source))?.[1];
      if (!path) throw new Error("A post has no `path` in its front matter");
      return `/blog/${path}`;
    })
    .sort();
}

function frontMatter(source: string): string {
  return /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? "";
}
