// Build-only test fixture generator. Never writes authored docs or enables release validation.
import { promises as fs } from "node:fs";
import path from "node:path";
import { stringify } from "yaml";
import { fixture, entry } from "../tests/fixtures/content";
const root = await fixture("browser");
await fs.writeFile(
  path.join(root, "assets/site/example.pdf"),
  "%PDF-1.4\n% Isolated synthetic test attachment\n%%EOF",
);
await fs.writeFile(
  path.join(root, "assets/site/private.svg"),
  '<svg xmlns="http://www.w3.org/2000/svg"><title>SECRET-ASSET</title></svg>',
);
const tags = [
  [" Architecture ", "architecture", "Engineering"],
  ["Architecture"],
  ["Architecture", "Learning"],
  ["Learning"],
  ["Engineering"],
  [],
];
const names = ["one", "two", "three", "four", "five", "six"];
for (let i = 0; i < 6; i++)
  await entry(
    root,
    `fixture-${names[i]}`,
    {
      date: `2026-01-0${6 - i}`,
      tags: tags[i],
      ...(i === 0
        ? {
            featured: true,
            attachment: "/assets/site/example.pdf",
            attachmentLabel: "Download fixture PDF",
          }
        : {}),
    },
    'A published fixture body.\n\n## Reading section\n\n![Notebook mark](/assets/site/varad-monogram.svg)\n\n```ts\nconst message = "readable code";\n```\n\n[Project](/projects/fixture-one/)',
  );
await entry(
  root,
  "private",
  { published: false, tags: ["SECRET-TOPIC"], summary: "SECRET-SUMMARY" },
  "SECRET-BODY\n\n![Secret](/assets/site/private.svg)",
);
await entry(
  root,
  "fixture-one",
  { title: "Fixture project" },
  "A project case study.",
  "projects",
);
await fs.writeFile(
  path.join(root, "about.md"),
  `---\n${stringify({ reviewed: true, title: "Fixture biography", intro: "Synthetic test content, never deployable.", portrait: "/assets/site/countryside-hero.jpg", portraitAlt: "Authorized fixture image", portraitAuthorized: true, sidebar: [{ title: "Context", items: ["Fixture author"] }] })}---\n## A fixture narrative\n\nReviewed fixture biography.\n`,
);
console.log(root);
