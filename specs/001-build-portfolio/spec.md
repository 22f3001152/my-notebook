# Feature Specification: Initial Portfolio and Notebook

**Feature Branch**: Not created; no branch hook configured and Git metadata is unavailable.

**Created**: 2026-12-18

**Status**: Draft — validated for planning

**Input**: Define the initial My Notebook portfolio using the frozen design in `design/version-1`, file-authored content today, and replaceable content sourcing for a later Google Docs migration. Explicit engineering constraints are preserved in [implementation-constraints.md](implementation-constraints.md).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover and read writing (Priority: P1)

As a visitor, I can understand the site's purpose, discover published writing, and read an entry without signing in.

**Why this priority**: Published work is the main reason visitors use the portfolio.

**Independent Test**: With published writing available, navigate from Home to Posts and a reading page; repeat by opening the reading address directly.

**Acceptance Scenarios**:

1. **Given** published writing, **When** I open Home, **Then** I see the approved identity, introduction, Explore posts action, and selected/recent entries linking to real reading pages.
2. **Given** the Posts collection, **When** I open a title, **Then** I see its authored title, summary, metadata, and complete body with readable headings, lists, links, code, figures, and any explicitly labeled PDF attachment.
3. **Given** a valid reading address, **When** I open or refresh it directly, **Then** the entry and navigation work; an unknown address shows a useful not-found page with a route back to the site.
4. **Given** scripting is unavailable, **When** I visit the site, **Then** navigation and all published reading content remain accessible.

---

### User Story 2 - Narrow writing by topic (Priority: P2)

As a visitor, I can select a topic from the actual published collection to find relevant writing.

**Why this priority**: Topic discovery improves usefulness without requiring search or an editorial taxonomy.

**Independent Test**: Use entries with overlapping, mixed-case, empty, and missing tags; select each displayed tag and check results.

**Acceptance Scenarios**:

1. **Given** published and draft entries, **When** I open Posts, **Then** All and alphabetically ordered tags from published entries appear, with whitespace trimmed and equivalent tags deduplicated case-insensitively.
2. **Given** a tag selection, **When** I select another tag, **Then** exactly one filter is selected, matching entries appear once each, and an accessible result count updates.
3. **Given** no published entries, **When** I open Posts, **Then** All remains available with “No posts yet”; untagged entries appear under All when present.
4. **Given** a selected tag that is removed during content refresh, **When** the collection refreshes, **Then** selection falls back to All.

---

### User Story 3 - Learn about Varad and project work (Priority: P2)

As a visitor, I can read Varad's background and open a project case study from a shared or editorially linked address.

**Why this priority**: Background and concrete work help visitors assess professional relevance.

**Independent Test**: Open About and a published project directly, checking identity, authored narrative, assets, and navigation.

**Acceptance Scenarios**:

1. **Given** approved biography content, **When** I open About, **Then** I see the narrative introduction, context sidebar, and approved professional profile link, without private resume/contact details.
2. **Given** a published project, **When** I open its address, **Then** its title, summary, tags, date, body, and associated assets render; primary navigation remains Home, Posts, About.
3. **Given** a draft project, **When** I request its public address, **Then** it is unavailable and absent from public collections.

---

### User Story 4 - Maintain and publish content (Priority: P1)

As the owner, I can add or revise writing and projects independently of page presentation, and publish reviewed changes through the repository workflow.

**Why this priority**: Low maintenance and content portability are central goals.

**Independent Test**: Add an entry and its image, publish it, then unpublish it without editing presentation code.

**Acceptance Scenarios**:

1. **Given** a valid new entry and associated assets, **When** I include them in a successful release, **Then** its address and eligible collection listings become available without page-code edits.
2. **Given** an entry marked unpublished, **When** a production release is produced, **Then** its body, metadata, tags, and assets used exclusively by that draft are not publicly exposed.
3. **Given** invalid required metadata or a broken local asset reference, **When** release validation runs, **Then** publication stops with an actionable source-specific error.
4. **Given** a failed quality check, **When** a release is attempted, **Then** the previous successful public version remains available.

### Edge Cases

- Empty collections remain usable; Home omits empty featured/recent sections rather than showing sample work.
- Long titles, many tags, code blocks, and large figures remain readable at narrow widths; code may scroll within its own region.
- Missing optional metadata is omitted without empty labels. Required fields, invalid dates, non-boolean publication flags, and non-kebab-case filenames fail validation.
- Duplicate slugs within one collection fail validation; the same slug in writing and projects has distinct addresses.
- Unpublished entries stay unavailable even when their address is known. Only explicitly published entries are public; missing publication status is invalid.
- Future dates are displayed as authored and do not schedule publication; the explicit publication flag controls visibility.
- Broken asset paths or paths escaping the content asset collection fail validation. Unsafe embedded active content is not executed.
- Missing real portrait results in a text-only About layout during development; the fictional portrait never appears as Varad in public output.
- Missing approved profile destination results in omission of the link, never an invented destination.
- User-site and project-site hosting both preserve nested routes, refreshes, navigation, and asset addresses.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST preserve the approved My Notebook / by Varad identity, V monogram, favicon, editorial typography, warm paper/clay palette, and layout hierarchy from the design baseline.
- **FR-002**: Primary navigation MUST contain exactly Home, Posts, and About, with a visible and semantic current-page indication; the brand MUST link Home.
- **FR-003**: Home MUST display the approved introduction and Explore posts action, with subdued countryside imagery restricted to its hero and fully readable opaque text.
- **FR-004**: Home MUST show one explicitly featured published post, or the newest published post as fallback, and up to three other recent posts without duplication; empty sections MUST be omitted.
- **FR-005**: Posts MUST list published writing newest date first, breaking ties by slug alphabetically, with linked titles, summaries, tags, and available format/reading metadata.
- **FR-006**: Post filtering MUST follow User Story 2, including normalized content-derived tags, single selection, accessible count, and empty/fallback states.
- **FR-007**: Each published post and project MUST have a stable directly accessible reading address and support authored prose, code, links, images, and optional labeled PDF attachments. Diagram support means authored images; executable diagram tooling is outside this release.
- **FR-008**: About MUST follow the approved narrative layout and use only reviewed personal facts, authorized portrait imagery, and an approved profile destination.
- **FR-009**: Content editing MUST be independent of presentation changes. Replacing the content source later MUST preserve visible content, addresses, metadata, and page behavior without modifying presentation.
- **FR-010**: Only explicitly published content MUST enter public pages, listings, generated metadata, tag filters, and release assets. Invalid content MUST block a release with an actionable error as described in User Story 4 and Edge Cases.
- **FR-011**: Every page MUST provide an appropriate browser title, semantic landmarks/headings, keyboard-operable controls, visible focus, meaningful link labels, image alternatives, and WCAG AA text/control contrast.
- **FR-012**: Pages MUST remain usable at 320, 600, 1024, and 1440 pixels wide without page-level horizontal overflow or clipped content. Appearance MUST follow the system light/dark preference with no manual toggle in this release.
- **FR-013**: Navigation, direct route refreshes, local assets, and not-found behavior MUST work at both domain-root and configured project-subpath deployments.
- **FR-014**: Releases MUST validate code quality, type correctness, content validity, and production generation before automatic deployment of successful changes to the production branch.
- **FR-015**: Sample posts, invented achievements/dates, fictional portrait imagery, unreviewed About assertions, and design-preview controls MUST NOT ship as published content. Missing editorial approvals MUST be reported as launch blockers.

### Key Entities

- **Post**: Published writing or draft with filename-derived slug, title, date, summary, tags, explicit publication flag, and body; optional format, featured selection, revision date, figure, and PDF attachment. Reading time is derived only when meaningful.
- **Project**: A case study with the same required publication metadata and body, a distinct address namespace, and associated assets. No separate project index or primary navigation item is required.
- **Tag**: An author-supplied topic with a normalized comparison key and deterministic display label; generated from published posts for filtering.
- **Asset**: A portable image or PDF owned by content, associated with an entry or shared site identity, with an accessible label where relevant.
- **Biography**: Owner-reviewed narrative and context, with optional authorized portrait and approved professional profile link.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All published test entries can be opened from their applicable listing/editorial link and by direct address, including refreshes under both supported hosting path configurations.
- **SC-002**: In a fixture containing at least six posts with overlapping, mixed-case, empty, and draft-only tags, 100% of filter results, counts, and visible tags match the publication and normalization rules.
- **SC-003**: Zero draft entries, draft-only assets, invented sample publications, private contact details, or fictional portraits appear in the public release.
- **SC-004**: The owner can add and publish one valid post and one project, including an image each, with zero presentation edits; both appear correctly after release.
- **SC-005**: All primary journeys can be completed using only the keyboard, and all four target viewport widths show no clipped content or page-level horizontal overflow.
- **SC-006**: At least four of five representative reviewers can find writing on a specified available topic and open it within 30 seconds, and describe the site's purpose and owner role after viewing Home and About.
- **SC-007**: Every intentionally invalid content fixture prevents publication with a source-specific error; a failed release leaves the last successful site available.

## Assumptions

- The frozen product specification, design system, wireframes, acceptance criteria, and consolidated previews under `design/version-1` are the visual/product baseline. Historical conversation references do not override them.
- The latest user instructions select the stack and local authoring model and add project detail support. The companion constraints document records those decisions without changing the three-item navigation.
- Initial scope includes Home, Posts, About, post reading, project reading, content assets, validation, and the deployment workflow. Search, pagination, RSS, comments, analytics, newsletter, contact forms, authentication, admin editing, paid courses, and live Google Docs integration are excluded.
- Writing is required as a product capability despite the generic folder sketch calling blog optional. Projects remain separately addressed and are not silently mixed into Posts.
- Markdown bodies are required for entries; attachment-only publications are deferred. Multiple featured flags select newest date then slug, consistently with collection ordering.
- Initial production content may be empty. Design samples remain development fixtures or drafts; reviewed biography and real portrait are editorial dependencies. A missing portrait may be omitted in development but must be resolved with the owner before public launch.
- Hosting targets GitHub Pages. Repository owner/name, root versus project path, domain, and credentials will be configured during implementation. Creating this specification does not publish the site.
- The existing constitution file is an unfilled template; the user's supplied engineering rules are authoritative inputs for planning.
