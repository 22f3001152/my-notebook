import { promises as fs } from "node:fs";
import path from "node:path";
import { fixture, entry } from "../tests/fixtures/content";
const root = await fixture("benchmark");
for (let i = 0; i < 100; i++) {
  const slug = `benchmark-${String(i).padStart(3, "0")}`;
  await fs.mkdir(path.join(root, "assets", slug), { recursive: true });
  await fs.copyFile(
    path.join(root, "assets/site/varad-monogram.svg"),
    path.join(root, "assets", slug, "figure.svg"),
  );
  await entry(
    root,
    slug,
    { tags: ["Architecture"] },
    `A benchmark entry.\n\n![Benchmark diagram](/assets/${slug}/figure.svg)`,
  );
}
console.log(root);
