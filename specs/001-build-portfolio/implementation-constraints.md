# Implementation Constraints: Initial Portfolio

These are explicit user requirements carried into planning, separate from the stakeholder specification. They are decisions, not a completed implementation plan.

## Stack and layout

- Next.js App Router, Tailwind CSS, and TypeScript with `strict: true`; no `any` types.
- Use server components by default. Add client components only for required browser interaction, notably tag filtering.
- Use Tailwind utilities and `@tailwindcss/typography` for Markdown. No component CSS or CSS modules; the framework's global Tailwind entry point is permitted.
- Avoid heavy UI libraries, state managers, wrapper libraries, unused templates, and unjustified dependencies.
- Target static generation compatible with GitHub Pages; choose supported package versions during planning/implementation and configure the actual hosting base path.

```text
docs/
  projects/<kebab-case-slug>.md
  blog/<kebab-case-slug>.md
  assets/<entry-slug>/
  assets/site/
  about.md
src/
  app/layout.tsx
  app/page.tsx
  app/posts/page.tsx
  app/posts/[slug]/page.tsx
  app/about/page.tsx
  app/projects/[slug]/page.tsx
  components/
  lib/content.ts
CONSTITUTION.md
next.config.ts
package.json
```

All authored portfolio content and source assets live in `docs/`. Shared identity/hero assets use `docs/assets/site/`. `design/` remains the reference archive; its sample JSON is not the production content source. Any public asset directory is generated from eligible source assets, never a second manually maintained content source. Plan draft asset exclusion explicitly; blindly copying all assets is insufficient.

## Content adapter contract

- `src/lib/content.ts` is the sole content-source boundary. Pages and UI components must not read the filesystem or external content APIs directly.
- Export strict `Project` and `Post` interfaces with raw Markdown bodies and normalized metadata, independent of filesystem handles or provider-specific objects.
- Required frontmatter: `title`, `date`, `summary`, `tags`, `published`. Slugs derive from kebab-case filenames; `tags` may be an empty list. Validate dates and publication flags explicitly.
- Recommended date contract: calendar dates in `YYYY-MM-DD`; optional revision date uses the same format. Reject invalid calendar dates.
- Optional metadata follows the design content model: format, featured, updated date, image/alt, and attachment/label. Derive reading time without introducing a required authoring field.
- Provide collection and single-entry operations for posts and projects, and biography access through the same boundary. Exact function signatures and synchronous/asynchronous behavior belong in the plan; the user's truncated reference to “two functions” did not supply names or a complete contract.
- Keep Markdown rendering in presentation components. Resolve portable asset references through an adapter-provided source-neutral mapping or normalized Markdown, so provider migration cannot require UI changes.
- Later Google Docs adoption changes only `src/lib/content.ts` for runtime content sourcing, while retaining the public interfaces and raw Markdown contract. Provider credentials/configuration may change; do not implement the integration now. Verify replaceability with a source-neutral fixture in planning.
- Ignore drafts in all public production output, including direct pages and assets used exclusively by drafts. Shared assets referenced by published content remain public.

## Engineering and delivery

- Materialize the user's Portfolio Repository Constitution in root `CONSTITUTION.md` during implementation and align the spec-kit governance document with it; do not treat its current placeholder text as ratified policy.
- Keep `main` production-ready; use short-lived `feat/...` or `content/...` branches once Git is available.
- CI must run lint, type-check, content validation, and build. Only successful checks on `main` allow automatic deployment; a failed build must not replace the existing site.
- Test the content boundary, draft exclusion, asset handling, static deep links, and project base paths. Verify responsive/accessibility behavior against the design acceptance criteria.
- Real editorial content, About approval, portrait, profile destination, and hosting configuration are separate launch dependencies. No public deployment occurs as part of specification creation.

## Source precedence

The latest user requirements select the stack, folder separation, adapter, project routes, and Git workflow. `design/version-1` governs the frozen visual and behavioral baseline. This companion resolves those inputs without adding a Projects primary navigation link or implementing Google Docs early.
