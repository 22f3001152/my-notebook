import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createContentAdapter } from "../src/lib/content";
import { fixture, entry } from "./fixtures/content";

const invalids: [string, Record<string, unknown>, string?][] = [
  ["bad-date", { date: "2026-02-30" }],
  ["missing-flag", { published: undefined }],
  ["string-flag", { published: "false" }],
  ["unknown-field", { typo: true }],
  ["bad-tags", { tags: "Architecture" }],
  ["missing-title", { title: "" }],
  ["bad-updated", { updatedAt: "2025-01-01" }],
  ["missing-alt", { image: "/assets/site/favicon.svg" }],
  ["bad-url", {}, "[Click](javascript:alert%281%29)"],
  ["missing-asset", {}, "![Missing](/assets/site/missing.png)"],
  ["escaping-asset", {}, "![Escape](/assets/../../outside.png)"],
  ["remote-figure", {}, "![Remote](https://example.com/figure.png)"],
  ["draft-link", {}, "[Private](private.md)"],
];
for (const [slug, metadata, body] of invalids)
  test(`reject ${slug} with actionable source`, async () => {
    const root = await fixture();
    await entry(root, "private", { published: false });
    await entry(root, slug, metadata, body);
    const result = await createContentAdapter(root).validateContent();
    assert.ok(result.diagnostics.length);
    assert.ok(result.diagnostics[0].source.includes(slug));
  });
test("invalid slug, duplicate YAML field, draft validation, symlinks and unsafe SVG fail", async () => {
  const root = await fixture();
  const a = createContentAdapter(root);
  await entry(root, "Bad_Name");
  assert.ok((await a.validateContent()).diagnostics.length);
  await fs.unlink(path.join(root, "blog/Bad_Name.md"));
  await entry(root, "private", { published: false, date: "bad" });
  assert.ok((await a.validateContent()).diagnostics.length);
  await fs.unlink(path.join(root, "blog/private.md"));
  await fs.writeFile(
    path.join(root, "blog/duplicate.md"),
    "---\ntitle: one\ntitle: two\n---\nBody",
  );
  assert.match((await a.validateContent()).diagnostics[0].message, /unique/i);
  await fs.unlink(path.join(root, "blog/duplicate.md"));
  await fs.symlink(
    path.join(root, "assets/site/favicon.svg"),
    path.join(root, "assets/site/link.svg"),
  );
  await entry(root, "linked", {}, "![Mark](/assets/site/link.svg)");
  assert.match((await a.validateContent()).diagnostics[0].message, /symlink/);
  await fs.unlink(path.join(root, "blog/linked.md"));
  await fs.writeFile(
    path.join(root, "assets/site/unsafe.svg"),
    "<svg><script>alert(1)</script></svg>",
  );
  await entry(root, "unsafe", {}, "![Mark](/assets/site/unsafe.svg)");
  assert.match(
    (await a.validateContent()).diagnostics[0].message,
    /unsafe SVG/,
  );
});
test("asset export removes exclusive draft assets and retains shared assets", async () => {
  const root = await fixture();
  const generated = path.join(root, "generated");
  const a = createContentAdapter(root, generated);
  await fs.writeFile(
    path.join(root, "assets/site/exclusive.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>',
  );
  await entry(
    root,
    "first",
    {},
    "![Exclusive](/assets/site/exclusive.svg)\n\n![Shared](/assets/site/favicon.svg)",
  );
  await entry(root, "second", {}, "![Shared](/assets/site/favicon.svg)");
  await a.prepareContent();
  await fs.access(path.join(generated, "assets/site/exclusive.svg"));
  await entry(
    root,
    "first",
    { published: false },
    "![Exclusive](/assets/site/exclusive.svg)",
  );
  await a.prepareContent();
  await assert.rejects(
    fs.access(path.join(generated, "assets/site/exclusive.svg")),
  );
  await fs.access(path.join(generated, "assets/site/favicon.svg"));
});
test("release gate blocks unreviewed biography and fixture roots while allowing a text-only page", async () => {
  const result = await createContentAdapter(await fixture()).validateContent({
    release: true,
  });
  assert.ok(result.diagnostics.some((d) => d.field === "reviewed"));
  assert.ok(!result.diagnostics.some((d) => d.field === "portrait"));
  assert.ok(result.diagnostics.some((d) => d.field === "fixture"));
});
test("unreviewed site assertions and unauthorized portrait assets remain private", async () => {
  const root = await fixture();
  const site = await fs.readFile(path.join(root, "site.md"), "utf8");
  await fs.writeFile(
    path.join(root, "site.md"),
    site
      .replace("reviewed: true", "reviewed: false")
      .replace("heroSummary:", "heroSummary: PRIVATE-SITE-CLAIM "),
  );
  const a = createContentAdapter(root, path.join(root, "generated"));
  assert.doesNotMatch(
    JSON.stringify(await a.getSiteContent()),
    /PRIVATE-SITE-CLAIM/,
  );
  const b = await fs.readFile(path.join(root, "about.md"), "utf8");
  await fs.writeFile(
    path.join(root, "about.md"),
    b
      .replace("reviewed: false", "reviewed: true")
      .replace(
        "title:",
        "portrait: /assets/site/unapproved.svg\nportraitAlt: Unapproved\nportraitAuthorized: false\ntitle:",
      ),
  );
  await fs.writeFile(
    path.join(root, "assets/site/unapproved.svg"),
    '<svg xmlns="http://www.w3.org/2000/svg"/>',
  );
  const prepared = await a.prepareContent();
  assert.ok(!prepared.assets.some((x) => x.endsWith("unapproved.svg")));
  const release = await a.validateContent({ release: true });
  assert.ok(release.diagnostics.some((d) => d.field === "portrait"));
});
