# Data Model

All models are read-only serializable values returned by content.ts. Source parsing begins with
unknown values and narrows through explicit guards. No database, mutable client store or ORM exists.

## Entry: common Project/Post fields

| Field | Type / validation | Source |
| --- | --- | --- |
| slug | Nonempty lowercase kebab-case, unique within collection | Filename without .md |
| title | Nonempty trimmed string | Required frontmatter |
| date | Valid real calendar YYYY-MM-DD string | Required frontmatter |
| summary | Nonempty trimmed string | Required frontmatter |
| tags | Array of strings, trim/drop empty/deduplicate case-insensitively | Required frontmatter, [] allowed |
| published | Strict boolean, no coercion | Required frontmatter |
| body | Nonempty raw Markdown string, no frontmatter | File body |
| format | Optional nonempty string | Optional frontmatter |
| updatedAt | Optional valid date, not before date | Optional frontmatter |
| featured | Optional boolean, defaults false for Post | Optional frontmatter |
| image | Optional local asset reference paired with nonempty imageAlt | Optional frontmatter |
| attachment | Optional local PDF reference paired with attachmentLabel | Optional frontmatter |
| readingMinutes | Positive integer when meaningful, otherwise absent | Derived from visible prose at 200 words/minute |
| links | Authored URL to logical public URL mapping | Derived from Markdown AST and metadata |

`Post` and `Project` are distinct exported interfaces with a literal `kind` discriminator. Only Post
supports featured selection. No author-supplied slug field overrides filenames. Unknown metadata keys
fail validation to catch typos; document schema additions before accepting new keys.

Dates sort lexically because the validated format is fixed. Future dates do not imply scheduling.
Collections sort descending date then ascending ASCII slug. Select first featured Post in that order,
or first Post as fallback, then up to three other posts as recent. An empty collection yields no
featured value and an empty recent list.

## Tags

A tag has `key` (trimmed label lowercased with deterministic Unicode lowercase) and `label` (trimmed
author label). Deduplicate by key within entries and globally. For equivalent spellings choose the
first encountered label when scanning published posts in sorted collection order. Sort global keys
using code-point comparison for reproducible output across CI locales. Preserve distinct punctuation
and accents; no synonym mapping or Unicode transliteration. Only Post tags define Posts filters.
A summary carries tag keys and labels so UI never reinterprets provider metadata.

## Public summaries

A PostSummary omits body and the link map. It contains slug, title, summary, date, tags, optional
format/readingMinutes. Its route is derived from kind and slug; a ProjectSummary follows the same
pattern. Never serialize an unpublished record or a full collection body into filter props.

## Site content: docs/site.md

YAML frontmatter holds `reviewed` boolean, name, signature, heroTitle, heroSummary, exploreLabel,
postsDescription, footerText, and logical references for monogram, favicon and hero image. Body may
be empty. Known labels are authored here, not fetched from a second UI content source. Metadata
must provide approved identity and factual copy. Draft site assertions cannot enter public output.
Development uses reviewed neutral identity-only text when factual copy is unreviewed; launch
validation blocks until all intended site assertions are reviewed.

## Biography: docs/about.md

Frontmatter: `reviewed` boolean, `title`, `intro`, optional `portrait` + `portraitAlt`, optional
`portraitAuthorized` boolean, optional `linkedinUrl`, and ordered sidebar sections as title plus
string items. Body is narrative Markdown. Validate field shapes, nonempty labels, asset reachability
and URL safety. If provided, LinkedIn destination must use HTTPS and a linkedin.com hostname.
Never infer a missing destination or introduce resume phone/email fields.

Only reviewed biography data enters production. Development may show a neutral biography-awaiting-
review state without unreviewed facts. Public release requires reviewed narrative and an authorized
real portrait; fictional preview assets are explicitly denied. Review attestations are owner
assertions, not substitutes for human factual review.

## Assets and links

An asset is a source file under docs/assets with a deterministic logical URL such as
`/content/assets/site/favicon.svg`. Relationships are derived from approved site/biography references
and published entry references. Only reachable assets enter generated public/content. Multiple
entries may share one asset; unpublishing one does not remove another entry's reachable asset.
Post and project with the same slug may share an asset folder intentionally; avoid name collisions
by using descriptive filenames. Require kebab-case directories and filenames, except file extension.

Allow local jpg/jpeg/png/webp/avif/gif images, reviewed static SVG, and PDF attachments. SVG must not
contain scripts, foreignObject, external resources or event handlers; reject unsafe SVG at validation.
No asset symlinks. Validate decoded paths and real paths against the asset root, reject traversal,
ambiguous encoding and missing files. External HTTPS links are allowed; external embedded images
are excluded for portability in V1. Permit fragment links and safe mailto links only if explicitly
authored and editorially approved; never derive personal contacts. Reject javascript/data/file URLs.

Resolve relative Markdown links against each source entry; `/assets/...` is a content-root alias.
Internal links to .md entries become canonical published routes. An internal link to a draft/missing
entry fails validation; anchors are retained. UI receives only logical public URLs. Query strings
and fragments are preserved after target validation. Path-prefix configuration is applied once by
presentation URL helpers, not embedded in stored content values.

## Publication lifecycle

1. Missing/invalid schema -> validation error, no release.
2. Valid published false -> authored draft, excluded from every public selector and export.
3. Owner changes published to true -> next successful build publishes route/metadata/reachable assets.
4. Owner changes true to false or deletes entry -> next build removes route and now-unreachable assets.
5. Build/check failure -> no deployment; previous successful release remains public.

All files including drafts must be structurally valid. Validating draft assets does not make them
eligible for export. No draft preview endpoint, date scheduler, revision history or soft-delete store
is introduced.
