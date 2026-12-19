# My Notebook / by Varad

[![Pages checks and deployment](https://github.com/22f3001152/my-notebook/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/22f3001152/my-notebook/actions/workflows/pages.yml)

Repository: [22f3001152/my-notebook](https://github.com/22f3001152/my-notebook).

A lean Next.js App Router portfolio and notebook, statically exported for GitHub Pages.
Content lives in `docs/`; `src/lib/content.ts` is the only content-source adapter.

## Run locally

Use the exact Node 24 version in `.nvmrc` (for example `nvm install && nvm use`).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Restart dev after editing content so copied assets and metadata refresh
together. No database or service credentials are needed. The first Architecture post covers dual writes;
the About page now presents the narrative from the design handoff. No fictional portrait is used.

## Author content

Create `docs/blog/my-post.md` or `docs/projects/my-project.md`:

```md
---
title: My title
date: '2026-12-18'
summary: A short, accurate summary.
tags: [Architecture, Engineering]
published: false
---

## The idea

Write standard Markdown here.
```

Use kebab-case filenames. Dates are quoted `YYYY-MM-DD` calendar dates. Set `published: true` only
when ready for public output. An empty tag list is valid; new tags appear automatically after a
successful build. Posts sort newest-first. Optional `featured: true` selects a Home post.

Place assets in `docs/assets/my-post/`, then reference `../assets/my-post/figure.png` or
`/assets/my-post/figure.png`. Provide meaningful image alt text. A PDF attachment uses paired
`attachment` and `attachmentLabel` fields; a lead figure uses `image` and `imageAlt`.
Images, PDFs and reviewed static SVGs are allowed; scripts/raw HTML/MDX are not rendered. Only
reachable public assets are copied; drafts, source docs and design references are never deployed.

Edit shared copy in `docs/site.md` and biography in `docs/about.md`. Leave `reviewed: false` until
owner review. A portrait is optional; if supplied, it requires alt text and
`portraitAuthorized: true`. LinkedIn is optional; never invent a profile or private contact details.

See the canonical [data model](specs/001-build-portfolio/data-model.md) and
[adapter contract](specs/001-build-portfolio/contracts/content-adapter.md) for full field rules.

## Verify

```sh
npm run lint
npm run type-check
npm run test:content
npm run validate:content
npm run test:exports
npm run build
npx playwright install --with-deps
npm run test:e2e
```

Playwright starts a static server on port 4173 automatically. Use `npm run serve:export` to browse
the export yourself. A project-subpath build needs the same environment at build/test/serve time:

```sh
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run build
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run test:e2e
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run serve:export
```

`npm run test:exports` verifies all empty/populated route combinations with isolated generated
fixtures, leaving a non-deployable fixture export. Always run `npm run build` again for authored output.
For populated browser scenarios, run `node --import tsx scripts/seed-fixtures.ts` and use its printed
path as PORTFOLIO_TEST_CONTENT with PORTFOLIO_TEST_MODE=1 for build/tests. These variables are build-only,
restricted to `.test-content/`, and rejected by release validation. Never upload a fixture export.

## Delivery

The workflow checks PRs and `main`, tests authored and synthetic content at root/subpath URLs, and
only uploads a fresh authored build after all checks and `validate:release` pass. Deployment uses a
separate dependent main-only job. A failed check cannot replace the last successful deployment.

Before launch, configure GitHub Pages to use **GitHub Actions**, set repository variable
`PAGES_BASE_PATH` to an empty value for root hosting or `/repository-name` for project hosting,
and protect the `github-pages` environment for `main`. Require the workflow checks on pull requests.
Use `develop` for ongoing work and merge reviewed changes into `main` to publish.
The configured project path defaults to `/my-notebook`. The expected site URL is
https://22f3001152.github.io/my-notebook/.

The [launch review](specs/001-build-portfolio/launch-review.md) records editorial/hosting blockers;
[validation evidence](specs/001-build-portfolio/validation.md) distinguishes completed checks from
pending human reviews. The authoritative [constitution](.specify/memory/constitution.md) governs this
repository; the design baseline lives in `design/version-1/`.

## Maintenance choices

No UI library, state manager, font service or live CMS is required. Markdown parsing/rendering and
YAML are the only content dependencies; Tailwind Typography supplies prose styling. The filter is
the only authored client island. Future Google Docs source conversion, stable slug mapping and
asset retrieval belong inside `content.ts`, preserving raw Markdown interfaces and UI.

Exact package versions and the lockfile are committed artifacts. A patched CSS-selector parser is
overridden to resolve the Typography dependency advisory. ESLint 9 currently matches Next's plugin
peer ranges but is deprecated upstream; upgrade the plugin-compatible lint toolchain together.

## Implemented validation status

Lint, strict types, clean lockfile installation, content/privacy checks, all empty-route build
combinations and three-browser root/subpath checks pass. The populated subpath suite passes 55
checks; authored empty-site suites pass 37 each (remaining scenarios are intentionally fixture-only
or duplicate screenshot captures). The 100-entry/100-asset build took 32.02 seconds locally.
Representative local mobile Lighthouse: LCP 1.05s, CLS 0.072, performance score 99. These are local
validation results, not public-host metrics. Public deployment status is recorded in the launch review.
