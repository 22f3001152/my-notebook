import { promises as fs } from "node:fs";
import path from "node:path";
import { stringify } from "yaml";
export async function fixture(name = "unit") {
  await fs.mkdir(".test-content", { recursive: true });
  const root = await fs.mkdtemp(path.resolve(".test-content", `${name}-`));
  await fs.cp("docs", root, { recursive: true });
  // Synthetic tests start with empty collections regardless of real publications.
  for (const collection of ["blog", "projects"]) {
    await fs.rm(path.join(root, collection), { recursive: true, force: true });
    await fs.mkdir(path.join(root, collection), { recursive: true });
  }
  // Keep privacy fixtures independent of the authored biography's publication state.
  const biography = path.join(root, "about.md");
  await fs.writeFile(
    biography,
    (await fs.readFile(biography, "utf8")).replace(
      "reviewed: true",
      "reviewed: false",
    ),
  );
  return root;
}
export async function entry(
  root: string,
  slug: string,
  overrides: Record<string, unknown> = {},
  body = "A thoughtful note about software.",
  collection: "blog" | "projects" = "blog",
) {
  await fs.mkdir(path.join(root, collection), { recursive: true });
  await fs.writeFile(
    path.join(root, collection, `${slug}.md`),
    `---\n${stringify({ title: slug, date: "2026-01-01", summary: `Summary of ${slug}`, tags: [], published: true, ...overrides })}---\n${body}\n`,
  );
}
