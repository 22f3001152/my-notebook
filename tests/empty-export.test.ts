import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { promises as fs } from "node:fs";
import { fixture, entry } from "./fixtures/content";

test(
  "static export accepts all four empty/populated collection combinations",
  { skip: process.env.RUN_EXPORT_MATRIX !== "1" },
  async () => {
    for (const [posts, projects] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const root = await fixture("empty-export");
      if (posts) await entry(root, "sample-post");
      if (projects)
        await entry(root, "sample-project", {}, undefined, "projects");
      execFileSync("npm", ["run", "build"], {
        stdio: "inherit",
        env: {
          ...process.env,
          PORTFOLIO_TEST_MODE: "1",
          PORTFOLIO_TEST_CONTENT: root,
          NEXT_TELEMETRY_DISABLED: "1",
        },
      });
      for (const [collection, count, slug] of [
        ["posts", posts, "sample-post"],
        ["projects", projects, "sample-project"],
      ] as const) {
        await assert.rejects(
          fs.access(`out/${collection}/__empty__/index.html`),
        );
        if (count) await fs.access(`out/${collection}/${slug}/index.html`);
      }
      await fs.access("out/.fixture-build");
      console.log(
        `PASS export combination posts=${posts}, projects=${projects}`,
      );
    }
  },
);
