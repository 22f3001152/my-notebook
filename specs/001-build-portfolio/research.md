# Phase 0 Research

Research date: 2026-12-18. Decisions below resolve the technical unknowns; repository identity and
editorial approvals remain deployment inputs, not architecture questions.

## 1. Runtime and dependency baseline

**Decision:** Node.js 24 LTS, npm with a committed lockfile, Next.js 16 App Router and its compatible
React 19 peer release, TypeScript 5, Tailwind 4. Select supported patched releases within those
lines at implementation kickoff; record exact versions in package.json, package-lock.json, and
.nvmrc. Never use a canary. Verify compatibility and advisories before installing.

**Rationale:** Supported versions with strict types and a familiar static build require no server
operations. Node 24 remains an LTS line; this plan does not assume it is the newest LTS.

**Alternatives considered:** Older framework releases reduce useful support runway; switching
frameworks conflicts with the selected stack. Unbounded latest versions are not reproducible.

Sources: [Next installation](https://nextjs.org/docs/app/getting-started/installation),
[Node release schedule](https://github.com/nodejs/Release).

## 2. Static export and routing

**Decision:** Use output export, trailing slash directories, explicit build-time basePath, and
published-only generateStaticParams with dynamicParams false. Do not enable Cache Components,
ISR, request-time APIs, server actions, middleware/proxy, or default image optimization.
Use next build rather than a separate next export command.

**Rationale:** Export produces hostable files without a Node runtime. Next links handle route
prefixes; plain asset URLs must receive the prefix explicitly.

**Alternatives considered:** Runtime hosting introduces operations without a current need.
Client-only content fetching undermines portable static reading.

Sources: [Static exports](https://nextjs.org/docs/app/guides/static-exports),
[basePath](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath).

## 3. Empty detail collections

**Decision:** First implementation checkpoint tests zero posts and zero projects against the pinned
framework. For an empty collection supply one reserved parameter `__empty__`; the detail route
must call notFound before any content rendering. Never return a sample entry. Export cleanup
removes any emitted reserved route artifact from generated output only. Assert no reserved page,
draft page, or draft payload remains. Nonempty collections return only published slugs.

**Rationale:** Empty parameter handling differs between static export and runtime generation.
A reserved invalid author slug provides a bounded build strategy without fake published work.
The adapter rejects underscores, so this parameter cannot collide with authored entries.

**Alternatives considered:** Invented posts violate publication rules; enabling on-demand dynamic
routing is unavailable on Pages. If this spike fails, stop implementation and revise the routing
plan before UI work rather than claiming empty-site support.

Sources: [generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params),
[empty parameter caveat](https://nextjs.org/docs/messages/empty-generate-static-params).

## 4. Tailwind and appearance

**Decision:** Use Tailwind 4, @tailwindcss/postcss, PostCSS, and @tailwindcss/typography. The only
stylesheet is the global Tailwind entry with import, plugin, and theme configuration. Brand values
use theme tokens; all appearance uses utility classes. Default dark utilities follow system
preference. Use system sans-serif, Georgia serif, and system monospace without font services.

**Rationale:** Matches the frozen design and constitution without a component library or theme state.

**Alternatives considered:** Tailwind 3 directives are inappropriate for the selected version;
custom component styles and UI kits conflict with governance.

Sources: [Tailwind Next setup](https://tailwindcss.com/docs/installation/framework-guides/nextjs),
[Tailwind directives](https://tailwindcss.com/docs/functions-and-directives).

## 5. Parsing, validation, and rendering

**Decision:** Use yaml for frontmatter parsed as unknown and validated by explicit type guards;
react-markdown plus remark-gfm for safe server-side rendering. Declare unified and remark-parse
for Markdown AST traversal in the adapter, sharing remark-gfm syntax support. Declare @types/mdast
as a development type dependency. Disable raw HTML rendering and preserve the default safe URL
transform; reject unsafe protocols during content validation as well. No MDX, HTML injection,
syntax highlighter, executable diagrams, or schema-validation framework is required.

**Rationale:** Real YAML and Markdown parsers avoid fragile regex parsers, especially reference-style
images/links and code fences. Small explicit field guards suffice for two content schemas.

**Alternatives considered:** MDX executes authored code and adds unnecessary complexity. A Markdown
regex asset scanner misses definitions and incorrectly scans code examples. A second YAML wrapper
would duplicate capability.

Source: [react-markdown security and options](https://github.com/remarkjs/react-markdown).

## 6. Asset portability and privacy

**Decision:** Keep source reads, AST reference collection, eligibility selection, and asset copy
operations inside content.ts. Return original Markdown plus a serializable map of authored URLs
to logical public paths, never filesystem paths. A build script calls exported preparation functions;
it does not implement another content reader. Rebuild generated public content from a clean
owned directory each time, copying only assets reachable from published entries and approved site
content. Do not copy docs or design wholesale.

**Rationale:** Asset reachability prevents stale unpublished images from surviving a rebuild;
provider changes remain local to the adapter. Relative references remain portable.

**Alternatives considered:** A public symlink or broad directory copy exposes drafts. UI-specific
filesystem rewriting prevents a one-file provider migration.

## 7. Interaction and checks

**Decision:** Server-render pages and Markdown. A single PostsFilter client island receives only
published summary records. Use React local state for one selected tag; initial HTML includes all
posts. Use Node test runner with tsx for TypeScript adapter tests; Playwright for static-host/browser
checks and @axe-core/playwright for automated accessibility screening. Manual keyboard, contrast,
and editorial review remain necessary.

**Rationale:** These tools verify content privacy and static deployment behavior without maintaining
a server test framework, state manager, or duplicate unit tests of simple presentation.

**Alternatives considered:** Shipping full post bodies into filter props adds payload without value;
a client-only collection makes reading depend on scripting.

## 8. Delivery

**Decision:** GitHub Actions builds/tests pull requests and main; upload only successful out/ output,
then deploy main through github-pages with pages:write and id-token:write in the deployment job.
Use a concurrency group to prevent overlapping public deployments. Configure Pages for Actions,
not docs-folder hosting; docs is private-to-build source material.

**Rationale:** A failed validation cannot replace the current deployment. Deployment configuration
is distinct from authoring storage.

**Alternatives considered:** Serving docs directly publishes source/drafts and is not a Next build.

Source: [GitHub publishing workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
