# Implementation Plan: Initial Portfolio and Notebook

**Branch**: `001-build-portfolio` (setup-resolved feature identifier; no Git branch created)
**Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

Build My Notebook / by Varad as a statically exported Next.js portfolio using the frozen editorial
design. Home, Posts, About, and published post/project detail pages consume a single source-neutral
content adapter. Markdown and assets live under docs; only published and approved material enters
public output. GitHub Actions validates and builds before deploying successful main changes.
This plan completes Phase 0 research and Phase 1 design, not implementation or task generation.

## Technical Context

**Language/Version**: TypeScript 5 strict mode, Node.js 24 LTS, Next.js 16 App Router, compatible
React 19; supported patched versions pinned at implementation kickoff.

**Primary Dependencies**: Tailwind 4, @tailwindcss/postcss, PostCSS, @tailwindcss/typography;
yaml for frontmatter; react-markdown, remark-gfm, unified, remark-parse for rendering/reference
analysis. Development: TypeScript/types, ESLint + Next config, tsx, Playwright, axe integration.
Each dependency purpose is documented in [research.md](research.md).

**Storage**: Local Markdown/YAML frontmatter and assets in docs. No database, live CMS, or secrets
needed for local authoring. All source access and generated asset preparation live in content.ts.

**Testing**: Node test runner through tsx for adapter contracts; Playwright against a static HTTP
server for end-to-end behavior; axe plus manual keyboard/contrast/viewport checks.

**Target Platform**: GitHub Pages static files, domain root or configured project subpath; current
stable Chrome, Firefox, and Safari/WebKit. Check 320, 600, 1024, and 1440px, light/dark, and no JS.

**Project Type**: Single public publishing website with build-time content processing.

**Performance Goals**: Project budgets: local 100-entry/100-asset fixture build under 60 seconds on
the documented CI runner after dependencies are installed; representative reading page LCP <=2.5s
and CLS <=0.1 in documented mobile Lighthouse conditions. These are validation targets, not measured
claims. No third-party font requests; no client Markdown parser or post bodies in filter props.

**Constraints**: Static export only; zero source-specific UI behavior; no any; utility-only CSS;
no draft payloads or assets; exactly three primary nav links; reviewed personal content only.

**Scale/Scope**: One author, initially zero or a small collection of publications; validate with
100 entries for growth headroom. Five page types plus not-found, no project index or backend.

## Constitution Check

Gate evaluation before research and after Phase 1: PASS by design, implementation still to verify.
The ratified v1.0.0 constitution supersedes the historical placeholder notes in the spec/constraints.

| Gate | Design evidence | Before / After |
| --- | --- | --- |
| Minimal dependencies | Research records each parser/build/test purpose; no UI kit or state manager | PASS / PASS |
| Content separation | Sole source boundary content.ts; scripts call it; UI imports source-neutral results | PASS / PASS |
| Provider independence | Async contracts return Markdown, normalized metadata and logical asset map | PASS / PASS |
| Publication safety | Explicit true only, asset reachability, clean output, draft payload tests | PASS / PASS |
| Strict types/rendering | strict/noImplicitAny, ESLint no-explicit-any, server-first, filter-only client state | PASS / PASS |
| Styling | One Tailwind configuration entry; utilities/prose; no custom component CSS | PASS / PASS |
| Workflow | Short-lived branches when Git exists, required checks, main-only deployment | PASS / PASS |
| User safety/quality | Editorial launch gate, keyboard/axe/contrast, root/subpath tests | PASS / PASS |

No governance exception is requested. The canonical constitution remains
.specify/memory/constitution.md; do not create a competing root copy. If a root discoverability
file is later required, it must point to the canonical document, not duplicate its rules.

## Project Structure

### Documentation (this feature)

```text
specs/001-build-portfolio/
├── spec.md
├── implementation-constraints.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── contracts/
    ├── content-adapter.md
    └── public-site.md
```

A subsequent speckit-tasks invocation creates tasks.md; it is not part of this phase.

### Source Code (repository root)

```text
docs/
├── site.md                       # Reviewed site labels, hero copy, identity asset references
├── about.md                      # Biography frontmatter and narrative body
├── projects/*.md
├── blog/*.md
└── assets/{site,<entry-slug>}/
src/
├── app/
│   ├── globals.css               # Tailwind import/plugin/theme configuration only
│   ├── layout.tsx
│   ├── page.tsx
│   ├── not-found.tsx
│   ├── about/page.tsx
│   ├── posts/page.tsx
│   ├── posts/[slug]/page.tsx
│   └── projects/[slug]/page.tsx
├── components/
│   ├── site-header.tsx
│   ├── site-footer.tsx
│   ├── post-list.tsx
│   ├── posts-filter.tsx           # Only interactive client island
│   └── markdown-body.tsx
└── lib/
    ├── content.ts                # Types, validation, source reads, selection, asset export
    └── urls.ts                   # Hosting-prefix operations only; no source reads
scripts/
├── prepare-content.ts            # Thin adapter entrypoint
├── finalize-export.ts            # Generated sentinel cleanup/output invariants
└── serve-export.mjs              # Correct static paths and 404 status for local verification
tests/
├── content.test.ts
├── site.spec.ts
└── fixtures/                     # Synthetic entries/assets outside production docs
public/content/                   # Generated eligible assets; ignored by Git
out/                              # Generated Pages artifact; ignored by Git
.github/workflows/pages.yml
next.config.ts
postcss.config.mjs
eslint.config.mjs
playwright.config.ts
tsconfig.json
package.json
package-lock.json
.nvmrc
```

**Structure Decision**: One application, one adapter, no repository/service abstraction layers.
Tests contain synthetic data; build scripts may manage generated output but never independently
interpret docs. Site branding assets are adapter-provided too, including favicon metadata.

## Delivery Sequence and Design Details

### 1. Establish the reproducible static foundation

Create the minimal package/config files with exact supported patches and a lockfile. Set export,
trailingSlash, build-time basePath and unoptimized images; disable unsupported runtime features.
Use the webpack/PostCSS build integration to keep Tailwind setup explicit and stable. Define scripts
listed in quickstart, strict compiler options, ESLint rules, and generated-output ignores.
Before UI expansion, prove empty post/project exports with the reserved not-found parameter strategy
in research; test zero/zero, one/zero, zero/one, and one/one collections. Acceptance: all builds succeed,
no reserved entry appears in routes/payloads, unknown routes return a generic not-found state.

### 2. Implement the content boundary and asset preparation

Implement the types/functions in contracts/content-adapter.md. Parse frontmatter as unknown; validate
all records before selection, including drafts, so malformed files cannot hide until publication.
Normalize tags once; sort entries deterministically; derive reading time and featured selection.
Reject symlinks and out-of-root asset resolution after realpath checks. Parse Markdown AST for inline
and reference links/images, ignore fenced code, and resolve internal entry links against the published
route set. Return body and asset/link mapping without exposing paths.

Prepare assets before dev/build: clear only the owned generated public/content directory, collect
reachable eligible assets plus approved site assets, copy deterministic paths, and produce a build
manifest through the adapter. Repeated preparation must be idempotent. Draft-to-unpublished transitions
must remove stale assets. A shared asset remains only when another published/approved record uses it.
Do not write asset files as a side effect of individual page rendering.

### 3. Implement the static shell and authored copy

Move approved monogram, favicon and countryside source assets into docs/assets/site. Do not move the
fictional portrait into public assets. Define site/about content contracts and review status. Render
shared brand, three-link navigation, page titles and footer through server components, using explicit
page context for active navigation. Detail posts highlight Posts; project details have no invented
Projects nav item. Apply design tokens, system fonts, focus indicators and responsive wrapping.

### 4. Implement the independently useful reading journey

Build Home selection/recent logic and Posts All listing, then detail routes from published params.
Render Markdown on the server with prose utilities and custom URL/image handling using returned maps.
Support tables and fenced code through GFM, figures with alt text, and labeled PDF links. Use static
image dimensions when known and bounded utility classes; use next/image unoptimized for site images
and ordinary responsive Markdown figures without runtime optimization. No arbitrary HTML/MDX.
Provide back links, titles/metadata and a generic not-found page. Verify deep links without hydration.

### 5. Add content-derived filtering

Pass only serializable published summaries and tag descriptors to PostsFilter. SSR output shows All
and every post. One local selected key drives native buttons with aria-pressed, matching rows once,
and a polite count. New or vanished tags recalculate from props and reset invalid selection to All.
Tags normalize trim + lowercase, not a hard-coded vocabulary. Navigation/reading work without JS;
interactive filtering requires JS and may be hidden until hydrated to avoid inert advertised controls.
No search, URL persistence or multiselect.

### 6. Implement About and project reading

Render approved narrative/intro/sidebar fields from the biography model and project body from its
own namespace. Development permits a text-only About fallback with a clear local review notice;
release validation requires approved biography and reviewed site assertions. For the owner-requested
text-only release, a portrait is optional; any supplied portrait must be authorized.
Omit an absent LinkedIn link. Do not fabricate personal facts, contact details or sample publications.
Projects are discoverable through authored links or shared addresses, not a new primary nav item.

### 7. Verify and prepare delivery

Run adapter and privacy tests; build/export and browser-test root and /portfolio-test configurations.
Inspect HTML, RSC payloads, metadata, and public assets for draft markers. Run automated accessibility
checks and manual keyboard, contrast, heading/landmark and visual comparisons to frozen previews.
Run a documented five-reviewer find-and-read exercise for SC-006; this human check is not silently
replaced by automated results. Record results and known editorial blockers.

Configure CI for PR/main with npm ci, lint, type-check, test:content, validate:content, build and
static browser checks. Upload the verified artifact only after all gates pass. Main deployment uses
a separate dependent job, github-pages environment and minimal Pages/OIDC permissions; PRs never
deploy. Branch protections require checks when repository administration is available. Failed checks
leave existing deployment untouched. Configure actual owner/repo/base path and Pages source before
launch, and confirm live deep links after first deployment. This planning phase does not publish.

## Validation and Requirement Traceability

| Requirement group | Verification and completion evidence |
| --- | --- |
| FR-001–004 | Preview comparison, brand/favicon checks, Home selection fixture and empty sections |
| FR-005–006 | Six-post normalization/filter fixture, stable sorting, count and reset tests |
| FR-007–008 | Direct post/project reads, Markdown/attachment fixture, approved biography/portrait |
| FR-009 | Same UI contract exercised with a source-neutral in-memory fixture; no source operations outside adapter |
| FR-010, FR-015 | Invalid fixtures block release; draft markers/assets absent from full export; editorial review |
| FR-011–012 | Keyboard and axe checks, contrast review, four widths and both appearances |
| FR-013 | Root/subpath builds, direct HTTP refreshes, assets and actual 404 status |
| FR-014 | CI dependency graph, PR no-deploy, deliberately failed validation prevents artifact deployment |
| SC-004, SC-006 | Content-only authoring rehearsal and timed five-person review recorded before launch |

## Risks and Release Inputs

- Empty-route export behavior is an early stop/go checkpoint, not deferred to launch.
- A static release needs a rebuild for each content change; Google Docs later still uses this static
  publication cadence unless a separate architecture amendment is approved.
- Owner/repository/domain/base path and Pages permissions remain operational configuration inputs.
- Biography assertions, portrait authorization and final public links need owner review. Empty writing
  is acceptable; invented writing is not. Do not claim the initial content is launch-approved.
- The constitution Sync Impact Report is temporary review material to remove before a future commit;
  this plan does not edit governance files.

## Complexity Tracking

No constitutional violations or exception mechanisms are needed. The reserved empty parameter and
asset reachability preparation address explicit empty-content and privacy requirements. No additional
provider framework, database, CMS or runtime service is introduced.
