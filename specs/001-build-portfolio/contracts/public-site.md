# Public Site Contract

All routes below are logical routes; add the configured build-time basePath for deployment.
Trailing slash directory exports allow direct static-host refreshes. There is no public data API.

| Route | Visible behavior | Active primary nav |
| --- | --- | --- |
| / | Approved hero, Explore posts, optional featured/recent published posts | Home |
| /posts/ | Published summaries, All and content-derived single-select tags | Posts |
| /posts/<slug>/ | Published body, metadata, back link, optional PDF | Posts |
| /about/ | Reviewed narrative, context sidebar, real authorized portrait | About |
| /projects/<slug>/ | Published case study and optional assets/attachment | None |
| Unknown or draft route | Generic useful 404, Home/Posts links, no entry metadata | None |

Brand always links Home. Primary navigation contains exactly Home, Posts, About at all widths.
Browser titles use `Page name | My Notebook by Varad`; Home may use `My Notebook by Varad`.
Use the actual approved SVG mark as favicon and header identity. Decorative hero has no accessible
announcement; real portrait and meaningful content figures require alt text.

## Posts interaction

Initial server HTML contains all published summaries and an All count. Hydration enables native
filter buttons with one aria-pressed=true selection, wrapping layout, visible focus, and a polite
live count. Each selected topic uses inclusive membership and shows each matching post once.
A vanished selection resets to All. Zero posts yields All and “No posts yet.” No-JS users can
navigate/read all posts; do not require filter interaction to access content.

## Markdown and downloads

Reading pages render on the server with no raw HTML execution. Code blocks scroll locally rather
than overflowing the page. Image diagrams are supported; executable diagrams are not. A PDF link
has a descriptive authored label and file type, optionally known size; it can open the file even
where browsers ignore the download attribute. Attachment-only entries are outside V1.

## Host contract

- Root and /portfolio-test builds must produce correct navigation, favicon, figures, PDF and
  framework assets, with no doubled or missing prefix.
- GitHub Pages serves exported 404.html for unknown routes. Do not implement SPA catch-all rewrites
  or redirect unknown routes to index.html.
- The local export server must mount the artifact at the configured base and serve directory index
  files, return 404 status with 404.html for unknown paths, and prevent traversal. It must not mask
  broken links with successful fallback responses.
- Only out/ is a deployment artifact. docs/, design/, test fixtures, source maps containing private
  source data, generated manifests with source paths, and draft-exclusive assets must not be uploaded.
- Static Pages availability does not guarantee that a deleted draft asset vanishes from browser or
  intermediary caches instantly; exclusion is asserted for the newly deployed artifact.

## Accessibility and review

Verify keyboard access and visible focus, heading order and landmarks, descriptive links, labels,
AA contrast in both system appearances, and widths 320/600/1024/1440px. Compare Home/Posts/About
against frozen previews; use only a restrained provisional reading layout. Automated axe checks
supplement manual verification and do not establish full WCAG conformance by themselves.
