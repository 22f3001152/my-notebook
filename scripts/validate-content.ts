import { validateContent } from "../src/lib/content";
const result = await validateContent({
  release: process.argv.includes("--release"),
});
for (const d of result.diagnostics)
  console.error(`${d.source}: ${d.field}: ${d.message}`);
if (result.diagnostics.length) process.exitCode = 1;
else console.log("Content validation passed.");
