# Quickstart and Validation Guide

The application and commands below are implemented. See validation.md for executed checks and
launch-review.md for outstanding owner/editorial/hosting requirements.

## Prerequisites

- Node.js 24 LTS at the pinned patched version in .nvmrc, with matching npm.
- Completed implementation and committed package-lock.json.
- Browser binaries installed for Playwright. Git repository/Pages access is needed only for delivery.
- Review [data-model.md](data-model.md), [content contract](contracts/content-adapter.md), and
  [public contract](contracts/public-site.md) before authoring validation fixtures.

## Setup and commands

Run from repository root:

```sh
npm ci
npx playwright install --with-deps
npm run dev
```

`dev` prepares eligible content assets before next dev. Content source changes require restarting
the dev process in V1 so metadata and copied assets stay synchronized; no extra watcher dependency.

| Command | Required implementation behavior |
| --- | --- |
| npm run lint | ESLint source/scripts/tests, no explicit any; not historic next lint |
| npm run type-check | next typegen followed by tsc --noEmit with strict compiler configuration |
| npm run validate:content | Source schemas, paths, references and safety checks |
| npm run validate:release | Content validation plus editorial approval/portrait requirements |
| npm run test:content | Node test runner through tsx, isolated temporary fixture roots |
| npm run build | Validate/prepare, next build --webpack, finalize reserved output and verify invariants |
| npm run serve:export | Static server serving out at NEXT_PUBLIC_BASE_PATH, port 4173 |
| npm run test:e2e | Playwright browser suite against served static artifact |

Use the built export for deployment testing, not next dev or next start. Fixture roots are injectable
only through adapter test internals, never a browser/public query parameter. Tests must not modify
real authored content. Fixture mode is local/CI-only and must never be eligible for deployment.

## 1. Standard local checks

```sh
npm run lint
npm run type-check
npm run test:content
npm run validate:content
npm run build
npm run serve:export
```

In a separate terminal run `npm run test:e2e`. Expect successful source checks, static generation,
and browser navigation. Record versions, runner, timings and failures; do not claim results from
this plan as executed checks.

## 2. Root and project-subpath validation

First build and serve with NEXT_PUBLIC_BASE_PATH unset. Run the browser suite. Stop the server,
then build and serve again using matching environment values:

```sh
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run build
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run serve:export
```

In another terminal:

```sh
NEXT_PUBLIC_BASE_PATH=/portfolio-test npm run test:e2e
```

The browser suite uses the prefixed origin/path. Expect correct internal links, images, favicon,
attachments and framework chunks, direct refreshes on every published detail route, and actual 404
responses on unknown/draft routes. Changing a prefix requires a new build, not only a server change.

## 3. Content and publication scenarios

The test fixture suite must cover:

1. Zero posts/projects, one post only, one project only, and both collections populated. All builds
   succeed; no __empty__ route is public; Home omits empty editorial sections.
2. At least six posts with mixed-case/whitespace/empty/overlapping tags and a draft-only tag. All,
   selected state, ordering, deduplication, counts, and vanished selection match the contract.
3. Add one post and project with image and PDF via content-only changes. Both direct routes work
   after rebuild with no UI edits. Same slug in different collections remains distinct.
4. Mark a published fixture draft and rebuild without manually deleting its assets. All draft
   markers and exclusively reachable assets disappear from the full export; a shared eligible
   asset remains. Check payloads as well as HTML and file inventory.
5. Invalid date, missing publication boolean, wrong field type, unknown field, invalid slug,
   duplicate slug fixture, traversal/symlink, missing asset, unsafe SVG/protocol, and published link
   to draft each fail validation with the relevant source and field/reference in diagnostics.
6. Inline/reference-style images and links resolve; image-looking text inside code does not create
   asset dependencies. HTML/scripts cannot execute. Unreviewed biography and unauthorized supplied portraits block launch; text-only About is allowed.
7. Provider-neutral in-memory results render through the unchanged presentation contract; test
   scans confirm source-specific imports do not enter UI modules or client bundles.

## 4. Visual, accessibility and user checks

At 320, 600, 1024 and 1440px in light/dark modes, inspect all page types and long-content fixtures.
Expect no page overflow; code scrolls inside its own block. Compare identity, spacing, Home-only
countryside, tag wrapping, and About reading order with design/version-1/previews.

Run axe screening and keyboard-only journeys; verify focus, labels, headings, live count and AA
contrast manually. Disable JavaScript and confirm every published post remains discoverable and
readable. Check Chrome, Firefox and WebKit browser projects. Run Lighthouse against the export and
record the stated mobile conditions alongside LCP/CLS. Time a 100-entry build after npm ci.

Ask five representative reviewers to find a specified available topic and open writing within
30 seconds, then describe the site and owner role. Record at least four successful completions to
satisfy SC-006; unresolved results remain launch blockers rather than implied success.

## 5. Delivery rehearsal and launch

Before public delivery, run `npm run validate:release` and resolve every editorial blocker. Verify
repo identity/base path, GitHub Pages Actions source, required status checks and github-pages
environment. Confirm PR workflows cannot deploy and deliberately failed checks prevent deployment.
Upload only the checked out/ artifact. A successful main workflow may then deploy under the user's
implementation/delivery authorization; this planning command performs no deployment.

After the first real deployment, verify one post/project deep link, refresh, asset, PDF, favicon,
and unknown-route 404 on the actual Pages URL. Preserve the workflow result as release evidence.
