import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MarkdownBody from "../src/components/markdown-body";
async function files(dir: string): Promise<string[]> {
  return (
    await Promise.all(
      (await fs.readdir(dir, { withFileTypes: true })).map((e) =>
        e.isDirectory()
          ? files(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      ),
    )
  ).flat();
}
test("UI consumes provider-neutral Markdown and logical assets unchanged", () => {
  const html = renderToStaticMarkup(
    React.createElement(MarkdownBody, {
      body: "## Provider neutral\n\n![Diagram](doc-image)",
      links: { "doc-image": "/content/assets/site/diagram.svg" },
    }),
  );
  assert.match(html, /Provider neutral/);
  assert.match(html, /content\/assets\/site\/diagram.svg/);
  assert.doesNotMatch(html, /doc-image/);
  const unsafe = renderToStaticMarkup(
    React.createElement(MarkdownBody, {
      body: "<script>alert(1)</script>\n\n[bad](javascript:alert%281%29)",
      links: {},
    }),
  );
  assert.doesNotMatch(unsafe, /<script|javascript:/);
});
test("UI has no direct source operations", async () => {
  for (const file of [
    ...(await files("src/app")),
    ...(await files("src/components")),
  ].filter((f) => /\.tsx?$/.test(f))) {
    const source = await fs.readFile(file, "utf8");
    assert.doesNotMatch(source, /from ['"](?:node:)?fs|\bfetch\s*\(/, file);
  }
});
test(
  "full generated artifact contains no draft data, source paths or sentinel pages",
  { skip: process.env.CHECK_EXPORT !== "1" },
  async () => {
    for (const file of await files("out")) {
      assert.doesNotMatch(file, /__empty__|private\.svg|\.md$/);
      if (/\.(html|txt|json|js|rsc|svg)$/.test(file))
        assert.doesNotMatch(
          await fs.readFile(file, "utf8"),
          /SECRET-BODY|SECRET-SUMMARY|SECRET-TOPIC|SECRET-ASSET|developer-placeholder|\.test-content\//,
          file,
        );
    }
  },
);
