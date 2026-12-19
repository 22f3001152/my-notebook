# Content Adapter Contract

This is an internal library boundary used by the public application and build entrypoints, not an
HTTP API. Implement all source operations in src/lib/content.ts. Interfaces below specify shapes,
not implementation bodies. Every public method is asynchronous to accommodate a later remote source.

## Types

- `Tag`: readonly key and label strings.
- `ContentLinks`: readonly string-keyed map of authored URL to logical public URL.
- `Post` / `Project`: readonly models defined in ../data-model.md, with literal kinds and raw body.
- `PostSummary` / `ProjectSummary`: publication-safe metadata without Markdown bodies or source paths.
- `SiteContent`, `Biography`: reviewed structured values described in the data model.
- `HomeContent`: optional featured PostSummary and readonly recent PostSummary array.
- `ValidationResult`: readonly diagnostics with source-relative file, field/reference, and message.
- `PreparedContent`: readonly eligible logical asset paths and published route manifest; no file paths
  are serialized to pages.

## Application methods

| Signature | Behavior |
| --- | --- |
| getPosts(): Promise<readonly Post[]> | Published posts only, deterministic newest-first order |
| getPost(slug: string): Promise<Post &#124; null> | Published exact slug or null; invalid slug returns null |
| getProjects(): Promise<readonly Project[]> | Published projects only, same ordering |
| getProject(slug: string): Promise<Project &#124; null> | Published exact slug or null |
| getPostSummaries(): Promise<readonly PostSummary[]> | Published listing/filter projection |
| getPostTags(): Promise<readonly Tag[]> | Published posts only, normalized and sorted |
| getHomeContent(): Promise<HomeContent> | Featured/fallback and distinct recent projection |
| getSiteContent(): Promise<SiteContent> | Reviewed identity/copy and logical asset references |
| getBiography(): Promise<Biography &#124; null> | Reviewed biography, or null if pending review |

No includeDrafts option exists on public selectors. Invalid content throws an actionable content
validation error; it does not silently produce an empty collection. Missing valid entry returns null,
which detail routes handle with notFound. Site/biography neutral development fallbacks contain no
unreviewed personal assertions. The release validator enforces launch approval requirements.

## Build methods

- `validateContent(options?: { release?: boolean }): Promise<ValidationResult>` validates schemas,
  Markdown references, URL safety, local assets and cross-entry links. Release mode also requires
  reviewed intended site copy, reviewed biography and authorized real portrait. Diagnostics use
  repository-relative source names, never secrets. CLI exits nonzero when any error is present.
- `prepareContent(): Promise<PreparedContent>` validates and refreshes only the owned generated
  public/content directory with assets reachable from public approved sources. No parallel page
  render invokes copying. This method stays inside the adapter for later provider replacement.

Build scripts may call these methods and enforce exit status; they must not parse docs or copy source
assets independently. Build manifests are generated artifacts and not a second content source.

## URL contract

The body remains raw authored Markdown. `links` maps all supported local references (including
reference-style definitions) to safe logical public routes/assets. Markdown renderers look up the
authored URL in that map, preserve safe external links/fragments, then apply hosting prefix exactly
once for local URLs. They do not inspect filesystem paths or know about Docs identifiers.

For internal navigation, Next Link receives the logical unprefixed route and lets Next apply
basePath. Plain image/attachment URLs use the prefix helper directly. Do not prefix a URL twice.

## Replacement acceptance

A provider-independent fixture returns the same typed values including body and logical links as
the local adapter. Run route/list/render acceptance against those values without changing UI.
During actual Google Docs migration, only content.ts source operations and provider configuration
may change; filenames become a provider-managed stable slug mapping behind that interface. Google
Docs export-to-Markdown, asset retrieval and publication metadata are future adapter responsibilities.
No provider SDK, generic plugin registry, or live endpoint is added now.

## Error/privacy acceptance

Public output contains no draft body, title, summary, tag-only marker, source path, or exclusive asset.
Test these against HTML, RSC/static payloads and every exported asset, not just visible list rows.
A malformed record must fail the release rather than being mistaken for unpublished content.
