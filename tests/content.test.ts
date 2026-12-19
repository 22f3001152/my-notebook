import test from "node:test";
import assert from "node:assert/strict";
import { createContentAdapter } from "../src/lib/content";
import { fixture, entry } from "./fixtures/content";

test("published raw Markdown, deterministic dates, Home selection and safe summary projection", async () => {
  const root = await fixture("reading");
  await entry(
    root,
    "zeta",
    {
      date: "2026-01-02",
      tags: [" Architecture ", "architecture", "", "Learning"],
    },
    "## A heading\n\nOriginal **Markdown**.",
  );
  await entry(root, "alpha", { date: "2026-01-02", featured: true });
  await entry(root, "future", { date: "2099-01-01" });
  await entry(
    root,
    "private",
    { published: false, tags: ["SECRET-TOPIC"] },
    "SECRET-BODY",
  );
  const a = createContentAdapter(root);
  assert.deepEqual(
    (await a.getPosts()).map((p) => p.slug),
    ["future", "alpha", "zeta"],
  );
  assert.equal(
    (await a.getPost("zeta"))?.body,
    "## A heading\n\nOriginal **Markdown**.",
  );
  assert.equal(await a.getPost("private"), null);
  assert.equal(await a.getPost("../private"), null);
  const home = await a.getHomeContent();
  assert.equal(home.featured?.slug, "alpha");
  assert.deepEqual(
    home.recent.map((p) => p.slug),
    ["future", "zeta"],
  );
  assert.deepEqual(await a.getPostTags(), [
    { key: "architecture", label: "Architecture" },
    { key: "learning", label: "Learning" },
  ]);
  const projection = await a.getPostSummaries();
  assert.ok(projection.every((p) => !("body" in p) && !("links" in p)));
});
test("empty collection and pending biography return explicit empty states", async () => {
  const a = createContentAdapter(await fixture());
  assert.deepEqual(await a.getPosts(), []);
  assert.deepEqual(await a.getPostTags(), []);
  assert.deepEqual(await a.getHomeContent(), {
    featured: undefined,
    recent: [],
  });
  assert.equal(await a.getBiography(), null);
});
test("reference definitions resolve while fenced code is not an asset dependency", async () => {
  const root = await fixture();
  await entry(
    root,
    "reference",
    {},
    "![A mark][mark]\n\n[mark]: /assets/site/varad-monogram.svg\n\n```md\n![not an image](missing.png)\n```",
  );
  const post = await createContentAdapter(root).getPost("reference");
  assert.equal(
    post?.links["/assets/site/varad-monogram.svg"],
    "/content/assets/site/varad-monogram.svg",
  );
});
test("same slug remains isolated by collection and project metadata does not affect post tags", async () => {
  const root = await fixture();
  await entry(root, "shared");
  await entry(
    root,
    "shared",
    { tags: ["Projects"] },
    "Project body",
    "projects",
  );
  const a = createContentAdapter(root);
  assert.equal((await a.getPost("shared"))?.kind, "post");
  assert.equal((await a.getProject("shared"))?.kind, "project");
  assert.deepEqual(await a.getPostTags(), []);
});
