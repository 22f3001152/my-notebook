# Portfolio Repository Constitution

## Core Principles

### I. Minimalist Codebase

Every dependency, component, and utility MUST have a concrete purpose in the current scope.
Unused template files, speculative abstractions, redundant wrapper libraries, heavy UI frameworks
such as MUI or Chakra, and state managers such as Redux or Zustand MUST NOT be introduced.
Dependency additions MUST document their purpose and why existing platform capabilities are
insufficient. This keeps the portfolio lean and reduces maintenance work.

### II. Content-Code Separation

All portfolio content and source assets MUST live under `docs/`, separate from application code.
All content retrieval MUST pass through `src/lib/content.ts`. Pages and UI components MUST NOT
read the filesystem or call external content APIs directly. Routes in `src/app/` MUST concern
routing and presentation; reusable UI belongs in `src/components/`. Content edits MUST NOT require
presentation-code edits when they conform to the supported content contract.

### III. Provider-Independent Content Contract

`src/lib/content.ts` MUST expose strict TypeScript `Project` and `Post` interfaces with raw Markdown
body strings and provider-independent metadata. Filesystem paths, provider response objects, and
provider-specific fetching behavior MUST NOT leak into the public content contract.

A future change from local files to Google Docs MUST require changes only to
`src/lib/content.ts` for application content-source logic, with zero UI changes. Credentials and
provider configuration may change independently. Asset references MUST be normalized behind this
boundary so rendering remains independent of storage. Markdown rendering MUST remain separate
from content retrieval. The initial version MUST use local content; this rule does not require
implementing Google Docs integration now.

### IV. Portable Content and Publication Safety

Entries MUST use standard Markdown with YAML frontmatter containing `title`, `date`, `summary`,
`tags`, and `published`. Entry filenames MUST use kebab-case and define their URL slugs.
Images and PDFs MUST use portable relative or clean public references, with source assets stored
under `docs/assets/`.

Only entries with `published: true` MAY enter production output. Entries with `published: false`
MUST be excluded from public routes, collections, metadata, and derived tag lists. Assets used
exclusively by drafts MUST NOT be copied into public output. Invalid required metadata and broken
local asset references MUST fail content validation with an actionable source-specific error.
These rules prevent accidental publication and preserve source portability.

### V. Strict Types and Utility-First Server Rendering

The application MUST use Next.js App Router, TypeScript with `strict: true`, and Tailwind CSS.
Explicit and implicit `any` types MUST NOT be introduced. Pages and components MUST remain React
Server Components unless required browser interaction justifies `'use client'`.

Styling MUST use Tailwind utility classes and `@tailwindcss/typography` for Markdown prose.
Component-level `.css` and `.module.css` files and custom CSS selectors or declarations MUST NOT
be introduced. A global stylesheet MAY contain Tailwind imports and framework configuration,
including theme tokens needed by utilities. Browser interaction MUST remain confined to the
smallest component that requires it.

## Content and Repository Standards

- `docs/projects/` MUST contain one Markdown file per project.
- `docs/blog/` MUST contain writing when the writing feature is present. Each post MUST occupy
  one Markdown file; display terminology may remain “Posts.”
- `docs/assets/<entry-slug>/` MUST contain entry-specific assets. Shared identity and hero assets
  MAY live in `docs/assets/site/`. Generated public copies MUST NOT become a second authored source.
- Biography and other authored site copy MUST also live under `docs/` and be retrieved through
  the content adapter. Entry frontmatter rules apply to projects and posts, not automatically to
  standalone biography content.
- `src/app/`, `src/components/`, and `src/lib/` MUST retain their routing/presentation, reusable UI,
  and business-logic responsibilities respectively. Repository structure MUST remain predictable.
- Approved design specifications MUST guide presentation. Sample publications, fictional portraits,
  unreviewed personal claims, and private resume/contact details MUST NOT ship as public content.
- Public navigation, reading content, and local assets MUST work for direct requests and refreshes
  at both a domain root and a configured hosting subpath. Core reading and navigation MUST remain
  usable without client-side scripting.
- Semantic structure, keyboard access, visible focus, accessible image descriptions, WCAG AA
  text/control contrast, and layouts without page-level horizontal overflow at supported widths
  MUST be verified before launch.

## Git and Deployment Workflow

- `main` MUST remain production-ready. Development MUST use short-lived `feat/...` or `content/...`
  branches once the repository is initialized.
- Changes reaching `main` MUST pass automated lint, type-check, content validation, and production
  build checks before automatic deployment. Failed checks MUST prevent deployment and preserve
  the last successfully deployed version.
- Deployment MUST support the selected GitHub Pages root or project-subpath configuration.
  Repository identity, hosting path, and deployment credentials MUST be configured before launch.
- Changes to the content adapter MUST verify the public contract, draft exclusion, and portable
  asset resolution. Routing/deployment changes MUST verify deep links and subpath behavior.
  UI changes MUST receive relevant responsive and accessibility verification.
- Plans and reviews MUST justify new packages and client components and check that content-source
  operations remain behind the adapter. Verification MUST be proportional to changed behavior;
  redundant test scaffolding MUST NOT be added solely to mirror implementation details.

## Governance

This document is the authoritative project constitution used by Spec Kit. The initial adoption
replaces an unratified template; no earlier ratified version or date is asserted. Feature plans,
implementation tasks, and change reviews MUST check compliance with these principles before work
is accepted. Dependent templates read this constitution at runtime and are not amended by this
update.

Amendments MUST record the proposed rule change, rationale, affected artifacts, and any migration
or remediation required. The repository owner MUST approve substantive governance changes before
adoption. Conflicts discovered during planning or review MUST be resolved explicitly; an exception
MUST NOT be silently treated as compliant. Approved exceptions MUST record scope, rationale, and
remediation or expiry, and MUST amend any rule they contradict.

Versions MUST follow semantic versioning: MAJOR for incompatible principle removals or
redefinitions, MINOR for new principles or materially expanded guidance, and PATCH for clarifications
that do not change obligations. Each amendment MUST update the version and last-amended date while
preserving the original ratification date. Amendment review MUST include a temporary Sync Impact
Report; that report MUST be removed before committing the amended constitution.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
