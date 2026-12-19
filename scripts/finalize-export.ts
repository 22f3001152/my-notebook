import { promises as fs } from "node:fs";
import path from "node:path";
import { prepareContent } from "../src/lib/content";
const prepared = await prepareContent();
for (const collection of ["posts", "projects"]) {
  await fs.rm(path.join("out", collection, "__empty__"), {
    recursive: true,
    force: true,
  });
  for (const suffix of [".html", ".txt", ".rsc"])
    await fs.rm(path.join("out", collection, `__empty__${suffix}`), {
      force: true,
    });
}
const allowed = new Set(prepared.assets.map((a) => a.slice(1)));
async function files(dir: string): Promise<string[]> {
  const items = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  return (
    await Promise.all(
      items.map((e) =>
        e.isDirectory()
          ? files(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      ),
    )
  ).flat();
}
for (const file of await files("out/content")) {
  const rel = path.relative("out", file).split(path.sep).join("/");
  if (!allowed.has(rel)) throw new Error(`Ineligible asset in export: ${rel}`);
}
for (const route of prepared.routes)
  await fs.access(path.join("out", route, "index.html"));
await fs.writeFile("out/.nojekyll", "");
if (prepared.fixture)
  await fs.writeFile("out/.fixture-build", "NON-DEPLOYABLE TEST ARTIFACT\n");
else await fs.rm("out/.fixture-build", { force: true });
console.log(
  `Verified export: ${prepared.routes.length} published routes; ${prepared.assets.length} eligible assets.`,
);
