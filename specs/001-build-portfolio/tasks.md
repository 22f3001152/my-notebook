# Tasks: Initial Portfolio and Notebook

**Input**: Design artifacts in `specs/001-build-portfolio/`.
**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/content-adapter.md), [quickstart.md](quickstart.md),
and the ratified `.specify/memory/constitution.md`.

**Organization**: Shared setup/foundation, then stories in priority order: US1 (P1), US4 (P1),
US2 (P2), US3 (P2), then release-wide verification. Story numbers match the specification.
**Verification**: Focused tests implement the spec's explicit fixture-based success criteria,
acceptance scenarios and constitutional verification requirements; no blanket TDD requirement or
redundant presentation-unit suites are added. Contract scenarios are defined before implementation.

## Format: `[ID] [P?] [Story] Description`

`[P]` denotes independent files within the stated dependency boundary, not permission to skip
prerequisites. Status markers record completed implementation; unchecked tasks remain outstanding.

## Path Conventions

Implementation paths are repository-relative. Task outputs added to the planned test tree are
focused test files, not additional application layers. Content-source operations stay in
`src/lib/content.ts`; test fixtures live outside production `docs/`.

Field citations use `Entry` for the common Project/Post table, `Tag` for the Tags section,
`SiteContent` for Site content, and `Biography` for Biography in data-model.md. Qualified fields
refer to those exact canonical fields; paragraph-defined fields are included. `monogram`, `favicon`,
and `heroImage` name the three logical asset-reference fields described in Site content.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the selected stack and reproducible commands without template boilerplate.

- [X] T001 Create the minimal directory structure in `docs/blog/`, `docs/projects/`, `docs/assets/site/`, `src/app/`, `src/components/`, `src/lib/`, `scripts/`, and `tests/fixtures/`; preserve `design/version-1/` as reference only.
- [X] T002 Select supported patched versions per research.md and create `package.json`, `package-lock.json`, and `.nvmrc` with the justified runtime/dev dependencies and Node 24 LTS; avoid canaries and unbounded versions.
- [X] T003 [P] Configure strict compilation and explicit no-any enforcement in `tsconfig.json` and `eslint.config.mjs`, including scripts/tests and Next-compatible rules.
- [X] T004 [P] Configure static export, trailingSlash, unoptimized images, build-time NEXT_PUBLIC_BASE_PATH and webpack/PostCSS integration in `next.config.ts` and `postcss.config.mjs`; leave runtime features and Cache Components disabled.
- [X] T005 [P] Create the sole Tailwind import/plugin/theme entry in `src/app/globals.css` using approved design tokens and system appearance; add no custom selectors or component CSS.
- [X] T006 Add generated-output ignores to `.gitignore` and wire the command names from quickstart.md in `package.json`; implementations follow in their owning tasks, and fixture-mode artifacts must never qualify for deployment.

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared content schemas, URL safety and static-export feasibility. Complete this phase
before story work. Basic schemas are shared; story selectors and presentation follow below.

- [X] T007 Export readonly async contract types in `src/lib/content.ts`, including Post/Project kind discriminators, summaries, site/biography, diagnostics and prepared manifests per `contracts/content-adapter.md`; cite [data-model.md — Post.kind, Project.kind and summary projections](data-model.md#public-summaries) and the discriminator definition in [data-model.md](data-model.md#entry-common-projectpost-fields).
- [X] T008 Implement YAML-as-unknown parsing, file discovery, duplicate/unknown-key diagnostics and base entry guards in `src/lib/content.ts` per [data-model.md — Entry.slug, Entry.title, Entry.date, Entry.summary, Entry.published, Entry.body, Entry.format, Entry.updatedAt](data-model.md#entry-common-projectpost-fields); keep test-root injection internal and errors source-relative.
- [X] T009 Implement tag normalization and optional/derived entry metadata in `src/lib/content.ts` per [data-model.md — Entry.tags, Entry.featured, Entry.image, Entry.imageAlt, Entry.attachment, Entry.attachmentLabel, Entry.readingMinutes, Entry.links](data-model.md#entry-common-projectpost-fields) and [data-model.md — Tag.key, Tag.label](data-model.md#tags); reject featured on Project.
- [X] T010 Implement site schema and reviewed neutral fallback in `src/lib/content.ts` per [data-model.md — SiteContent.reviewed, SiteContent.name, SiteContent.signature, SiteContent.heroTitle, SiteContent.heroSummary, SiteContent.exploreLabel, SiteContent.postsDescription, SiteContent.footerText, SiteContent.monogram, SiteContent.favicon, SiteContent.heroImage, SiteContent.body](data-model.md#site-content-docssitemd).
- [X] T011 Implement biography schema and reviewed-only selection in `src/lib/content.ts` per [data-model.md — Biography.reviewed, Biography.title, Biography.intro, Biography.portrait, Biography.portraitAlt, Biography.portraitAuthorized, Biography.linkedinUrl, Biography.sidebar.title, Biography.sidebar.items, Biography.body](data-model.md#biography-docsaboutmd); retain a neutral pending-review state.
- [X] T012 Implement AST reference collection and logical link/asset maps in `src/lib/content.ts` per [data-model.md — Entry.links](data-model.md#entry-common-projectpost-fields) and [Assets and links](data-model.md#assets-and-links), including reference definitions, published cross-entry links, protocol checks, decoded/realpath containment, symlink rejection and safe SVG checks; code examples must not create asset dependencies.
- [X] T013 Implement base-path validation and prefix helpers in `src/lib/urls.ts` without content reads; distinguish logical Next Link routes from plain image/PDF URLs and preserve anchors/queries without double prefixing.
- [X] T014 Create the bounded empty-collection spike in `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/posts/[slug]/page.tsx`, `src/app/projects/[slug]/page.tsx`, and `src/app/not-found.tsx`; implement published params, reserved __empty__ notFound handling and `scripts/finalize-export.ts` cleanup as specified in research.md.
- [X] T015 Prove zero/zero, one/zero, zero/one and one/one route exports with isolated synthetic fixtures in `tests/fixtures/empty-export/` and a repeatable check in `tests/empty-export.test.ts`; record build/output evidence in `specs/001-build-portfolio/validation.md` and stop for a routing-plan correction if any scenario fails.

**Checkpoint**: Validated source-neutral models, safe URL maps and a working empty static export.
No fixture or sentinel content is public.

## Phase 3: User Story 1 — Discover and Read Writing (P1, MVP)

**Goal**: A visitor can go from Home to published writing and read a direct link without signing in.
**Independent Test**: With isolated published fixtures, open Home → Posts → detail, then refresh
the detail URL and repeat with JavaScript disabled; zero posts must also remain usable.

### Contract and acceptance scenarios

- [X] T016 [P] [US1] Define publication/list/Home-selection and source-neutral adapter scenarios in `tests/content.test.ts` using `tests/fixtures/reading/`, including raw Markdown, sort ties, future dates and empty results per `contracts/content-adapter.md`.
- [X] T017 [P] [US1] Define reading/navigation/direct-refresh/no-JS and unknown-route browser scenarios in `tests/reading.spec.ts` per `contracts/public-site.md`, including Markdown figure/code/PDF rendering and browser titles.

### Implementation

- [X] T018 [US1] Implement getPosts, getPost, getPostSummaries and getHomeContent in `src/lib/content.ts` per [data-model.md — Entry.date, Entry.slug, Entry.featured, PostSummary.slug, PostSummary.title, PostSummary.summary, PostSummary.date, PostSummary.tags, PostSummary.format, PostSummary.readingMinutes](data-model.md#public-summaries) and [entry ordering/selection](data-model.md#entry-common-projectpost-fields); return only explicitly published entries.
- [X] T019 [US1] Create authored reviewed identity/site-copy records in `docs/site.md` and move only approved monogram/favicon/countryside sources to `docs/assets/site/`; retain unreviewed factual copy as pending, and keep design sample publications and fictional portrait out of public content.
- [X] T020 [US1] Implement prepareContent and a thin `scripts/prepare-content.ts` entrypoint, then wire predev/prebuild in `package.json`; validate before cleaning only generated `public/content/` and copy assets reachable from eligible records per [data-model.md — asset reachability](data-model.md#assets-and-links).
- [X] T021 [US1] Implement shared brand/footer/navigation and metadata in `src/components/site-header.tsx`, `src/components/site-footer.tsx`, and `src/app/layout.tsx`; consume adapter data, exactly three nav links, logical routes, active-page semantics and mapped favicon.
- [X] T022 [US1] Implement safe server Markdown rendering in `src/components/markdown-body.tsx` using prose utilities, skipHtml, safe default URL transformation and adapter maps; support bounded code/tables/figures and labeled PDFs with no provider-specific logic.
- [X] T023 [US1] Implement Home hero/featured/recent and static Posts All listing in `src/app/page.tsx`, `src/app/posts/page.tsx`, and `src/components/post-list.tsx`; keep countryside Home-only, hide empty editorial sections and use summaries only.
- [X] T024 [US1] Complete published post reading, per-entry metadata and back links in `src/app/posts/[slug]/page.tsx` and generic unknown/draft handling in `src/app/not-found.tsx`; replace spike presentation while preserving empty-route safeguards.
- [X] T025 [US1] Implement the prefix-aware static export server in `scripts/serve-export.mjs` and browser configuration in `playwright.config.ts`; prevent traversal and return real 404 statuses rather than successful SPA fallbacks.
- [X] T026 [US1] Run the US1 scenarios in `tests/content.test.ts` and `tests/reading.spec.ts` against a served export; record root-path, direct-refresh, no-JS and empty-collection results in `specs/001-build-portfolio/validation.md`.

**Checkpoint**: Reading MVP works independently of tag interaction, biography approval or CI setup.
It is reviewable locally; public launch still requires later editorial/release gates.

## Phase 4: User Story 4 — Maintain and Publish Content (P1)

**Goal**: Content-only edits can be validated and released without presentation edits or draft leaks.
**Independent Test**: Add a post and project with assets, rebuild, unpublish one, then verify its
route and exclusive assets disappear; invalid content prevents release and preserves the old site.

### Contract and acceptance scenarios

- [X] T027 [P] [US4] Define invalid-frontmatter/reference/path/protocol/SVG and publication-transition scenarios in `tests/publication.test.ts` with isolated `tests/fixtures/publication/` inputs per SC-003/SC-007 and `contracts/content-adapter.md`.
- [X] T028 [P] [US4] Define full artifact privacy and source-neutral replacement assertions in `tests/export-privacy.test.ts`, scanning HTML, metadata, RSC payloads and asset inventory for unique draft/source markers rather than only list visibility.

### Implementation

- [X] T029 [US4] Complete validateContent and validateContent release mode in `src/lib/content.ts` per [data-model.md — publication lifecycle](data-model.md#publication-lifecycle) and [Biography.reviewed, Biography.portraitAuthorized](data-model.md#biography-docsaboutmd); expose actionable structural and editorial diagnostics and never hide malformed drafts.
- [X] T030 [US4] Add the thin `scripts/validate-content.ts` CLI and wire validate:content/validate:release in `package.json`; release exits nonzero for pending approvals or missing authorized portrait, while local builds allow only reviewed neutral fallbacks.
- [X] T031 [US4] Complete incremental asset removal and export invariants in `src/lib/content.ts` and `scripts/finalize-export.ts`; verify no draft route/payload, stale exclusive asset, reserved sentinel, test source or filesystem manifest is deployable.
- [X] T032 [US4] Exercise unchanged UI with provider-neutral fixture results and audit import boundaries in `tests/export-privacy.test.ts`; prove no source calls in UI/client bundles and no provider-specific fields are required by rendering.
- [X] T033 [US4] Implement `.github/workflows/pages.yml` with PR/main checks, root/subpath static test jobs, separate non-deployable fixture artifacts, release validation for the authored main artifact, main-only dependent deployment, minimal Pages/OIDC permissions and deployment concurrency.
- [X] T034 [US4] Write content-only editing/rebuild instructions and delivery configuration prerequisites in `README.md`, linking the model/contract; document GitHub Actions Pages source, branch protection expectations and the authoritative constitution path.
- [X] T035 [US4] Run publish/unpublish/invalid-input rehearsals in `tests/publication.test.ts` and `tests/export-privacy.test.ts`; record output scans and deliberately failed-check/no-deploy evidence in `specs/001-build-portfolio/validation.md` without deploying fixture content.

**Checkpoint**: The content/release boundary is enforceable before public launch. Project route
rendering arrives in US3; adapter-level project authoring and asset transitions are testable now.

## Phase 5: User Story 2 — Narrow Writing by Topic (P2)

**Goal**: Visitors can filter published summaries by one content-derived topic.
**Independent Test**: A six-post fixture proves normalized tags, matching/counts, draft exclusion,
empty All, untagged entries and reset of a removed selection.

### Contract and acceptance scenarios

- [X] T036 [US2] Define six-post tag and empty/vanished-selection scenarios in `tests/filtering.spec.ts` and `tests/fixtures/filtering/` per SC-002 and `contracts/public-site.md`, including keyboard and aria-pressed/count behavior.

### Implementation

- [X] T037 [US2] Implement getPostTags and normalized summary tag projections in `src/lib/content.ts` per [data-model.md — Tag.key, Tag.label](data-model.md#tags) and [PostSummary.tags](data-model.md#public-summaries); reuse foundational normalization without a fixed taxonomy.
- [X] T038 [US2] Implement the single-state filter island in `src/components/posts-filter.tsx` using only summary/tag props, SSR All results, native buttons, visible selected/focus states and a polite count; hide inert interaction until hydration when JS is unavailable.
- [X] T039 [US2] Integrate PostsFilter into `src/app/posts/page.tsx` without passing full bodies or importing source operations into the client graph; preserve static navigation and readable All results.
- [X] T040 [US2] Run `tests/filtering.spec.ts` for all memberships/counts, keyboard operation, no-JS reading and vanished-selection prop refresh; record results in `specs/001-build-portfolio/validation.md`.

**Checkpoint**: Tag interaction is correct and adds no new source or global state dependency.

## Phase 6: User Story 3 — Learn About Varad and Project Work (P2)

**Goal**: Reviewed biography and published project case studies are accessible without expanding nav.
**Independent Test**: Open About and a project directly, check reviewed copy/assets and refresh;
a draft project remains a real 404, and pending biography never exposes personal assertions.

### Contract and acceptance scenarios

- [X] T041 [US3] Define reviewed/pending biography, approved/missing portrait/profile and published/draft project scenarios in `tests/about-projects.spec.ts` per `contracts/public-site.md`.

### Implementation

- [X] T042 [US3] Implement getProjects and getProject in `src/lib/content.ts` using the shared [data-model.md — Project.kind and Entry fields](data-model.md#entry-common-projectpost-fields) and [ProjectSummary projection](data-model.md#public-summaries); retain namespace isolation for equal post/project slugs.
- [X] T043 [US3] Prepare `docs/about.md` from the proposed design narrative with review flags unset until owner approval; record missing real portrait/profile/factual approvals in `specs/001-build-portfolio/launch-review.md` and never infer contact details or use the fictional portrait.
- [X] T044 [US3] Implement narrative/intro/sidebar and neutral pending state in `src/app/about/page.tsx` using getBiography and existing Markdown renderer; use [data-model.md — Biography.title, Biography.intro, Biography.body, Biography.sidebar.title, Biography.sidebar.items, Biography.portrait, Biography.portraitAlt, Biography.linkedinUrl](data-model.md#biography-docsaboutmd), omitting unavailable profile links.
- [X] T045 [US3] Complete published project reading/metadata in `src/app/projects/[slug]/page.tsx` using the shared renderer and published-only static params; preserve empty-route strategy and no additional primary nav item.
- [X] T046 [US3] Run `tests/about-projects.spec.ts` including direct refresh, same-slug namespace isolation, draft 404 and pending-review privacy; record results in `specs/001-build-portfolio/validation.md` and unresolved editorial blockers in `specs/001-build-portfolio/launch-review.md`.

**Checkpoint**: All four stories are functional; real personal content remains gated by owner review.

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Validate the integrated site and prepare reviewable release evidence. External-input
and human-review tasks stay incomplete until evidence exists; do not invent successful results.

- [X] T047 [P] Add/run cross-browser axe, keyboard/no-JS and viewport/light-dark scenarios in `tests/site.spec.ts` covering all page types at 320/600/1024/1440px; record manual AA contrast/landmark checks in `specs/001-build-portfolio/validation.md`.
- [X] T048 Compare Home/Posts/About to `design/version-1/previews/` and correct utility classes in `src/app/` and `src/components/`; confirm Home-only imagery, approved SVG geometry, responsive reading order and long-content handling.
- [X] T049 Run root and /portfolio-test export/browser matrices per `specs/001-build-portfolio/quickstart.md`; verify direct refresh, links, favicon, images, PDF, framework chunks, 404 statuses and full-artifact privacy, recording evidence in `specs/001-build-portfolio/validation.md`.
- [X] T050 Measure the documented 100-entry build and mobile Lighthouse LCP/CLS budgets from `specs/001-build-portfolio/plan.md`; record runner/conditions in `specs/001-build-portfolio/validation.md` and correct only evidenced performance issues.
- [ ] T051 Conduct the five-reviewer topic-find/read exercise for SC-006 and record timings, role/purpose comprehension and completion count in `specs/001-build-portfolio/launch-review.md`; leave pending when reviewers are unavailable.
- [X] T052 Obtain owner review of intended site/About claims in `docs/site.md` and `docs/about.md`; honor the later request to publish the current text-only version, require authorization for any future portrait, omit absent profile links, and record release validation in `specs/001-build-portfolio/launch-review.md`.
- [X] T053 Finalize real repository/base-path/Pages environment configuration for `.github/workflows/pages.yml` and `.specify/memory/constitution.md` compliance: verify Git branch workflow when available, remove only the temporary constitution Sync Impact Report before committing, and record operational blockers in `specs/001-build-portfolio/launch-review.md`.
- [X] T054 Execute the complete implemented `specs/001-build-portfolio/quickstart.md` guide and update `README.md` with actual commands/results; confirm every FR/SC in the plan traceability table has evidence or an explicit launch blocker in `specs/001-build-portfolio/validation.md`.
- [X] T055 When delivery is authorized and all release gates pass, deploy the verified authored main artifact through `.github/workflows/pages.yml`, then record actual live deep-link/refresh/asset/PDF/favicon/404 checks and workflow URL in `specs/001-build-portfolio/launch-review.md`; never deploy test fixtures.

## Dependencies & Execution Order

### Phase Dependencies

Setup T001–T006 → Foundation T007–T015 → US1 T016–T026 → US4 T027–T035 →
US2 T036–T040 → US3 T041–T046 → Polish T047–T055.
This is the default safe execution order. Within a task, listed output files are one owned change.
Do not edit src/lib/content.ts concurrently across tasks/stories.

### User Story Dependencies

```mermaid
flowchart LR
  Setup --> Foundation
  Foundation --> US1
  US1 --> US4
  US1 --> US2
  US1 --> US3
  US4 --> Release
  US2 --> Release
  US3 --> Release
```

US1 has no story dependency. US4 reuses US1 export/rendering to prove privacy and release behavior.
US2 reuses the US1 summary/list surface. US3 reuses shared models and the US1 Markdown shell, not
US2 interaction. US4's CI can be prepared before later stories, but integrated release evidence
requires all stories. Publishing the first MVP is distinct from locally completing the MVP.

### Within Each Phase

T003–T005 may run concurrently after T002. Complete their outputs before T006. Foundation adapter
changes are sequential; the routing spike uses those schemas and must pass before any story.
Define each story's contract scenarios before implementing it, then run them after integration.
Task numbers give default order for all unmarked tasks. Parallel tests can be authored together,
but execution still waits for the required implementation and a fixture build.

### Parallel Opportunities and Examples

- US1: T016 (`tests/content.test.ts`) and T017 (`tests/reading.spec.ts`) can be authored together
  after foundation; they touch different files and target already documented contracts.
- US4: T027 (`tests/publication.test.ts`) and T028 (`tests/export-privacy.test.ts`) can be authored
  together after US1. Do not overlap later T032 modifications with T028 ownership.
- US2: No intra-story implementation parallelism is marked because adapter → island → page → check
  is ordered. After T036 scenarios exist, its fixture/test authoring can be scheduled beside US3
  T041 scenario authoring if work is explicitly divided; neither may edit the other's files.
- US3: No intra-story implementation parallelism is marked. Its T041 scenario work may run beside
  US2 T036 after US1, while all shared adapter edits remain serialized.
- Cross-cutting T047 may proceed while an independent reviewer performs T051 after the integrated
  site is ready. Remediation to shared UI files is serialized with T048.

## Implementation Strategy

### MVP First

Complete setup, foundation and US1 (T001–T026). Demonstrate Home → Posts → reading and no-JS/direct
refresh locally with fixture content. This provides the reading MVP without pretending that invented
fixtures or unreviewed personal copy are launch-ready.

### Incremental Delivery

Complete US4 next to secure authoring/publication boundaries, then US2 topic interaction and US3
biography/project reading. Run each independent scenario before continuing. Finish integrated quality,
owner/editorial review and operational setup before public deployment. If real content/reviewers or
hosting access are unavailable, finish all independent engineering tasks and report exact blockers.

### Scope and Validation

No Google Docs integration, search, authentication, analytics or new navigation is added. No
application files are created by this task-generation command. All 55 tasks carry a checkbox,
sequential ID and exact output path; story-phase tasks carry the correct story label. Model field
citations resolve to the canonical section and identify every constrained entry/tag/site/biography
field. Draft/privacy, empty collections, provider replaceability and root/subpath behavior have
explicit implementation and verification work.

## Implementation status

54/55 tasks complete. T051, the five-person usability exercise, remains a follow-up; no human
review results are fabricated. The owner's later request authorized publication of the existing
text-only site. Portraits remain optional and must be authorized if supplied. Git/Pages setup,
checked automatic publication from main, and live route/asset/404 verification are complete.
See [launch-review.md](launch-review.md) for the production commit, workflow and public URL.
