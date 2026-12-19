import { promises as fs } from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Root, RootContent } from "mdast";

export interface Tag {
  readonly key: string;
  readonly label: string;
}
export type ContentLinks = Readonly<Record<string, string>>;
interface Entry {
  readonly slug: string;
  readonly title: string;
  readonly date: string;
  readonly summary: string;
  readonly tags: readonly Tag[];
  readonly published: boolean;
  readonly body: string;
  readonly format?: string;
  readonly updatedAt?: string;
  readonly image?: string;
  readonly imageAlt?: string;
  readonly attachment?: string;
  readonly attachmentLabel?: string;
  readonly readingMinutes?: number;
  readonly links: ContentLinks;
}
export interface Post extends Entry {
  readonly kind: "post";
  readonly featured: boolean;
}
export interface Project extends Entry {
  readonly kind: "project";
}
export type PostSummary = Pick<
  Post,
  | "kind"
  | "slug"
  | "title"
  | "date"
  | "summary"
  | "tags"
  | "format"
  | "readingMinutes"
>;
export type ProjectSummary = Pick<
  Project,
  | "kind"
  | "slug"
  | "title"
  | "date"
  | "summary"
  | "tags"
  | "format"
  | "readingMinutes"
>;
export interface SiteContent {
  readonly reviewed: boolean;
  readonly name: string;
  readonly signature: string;
  readonly heroTitle: string;
  readonly heroSummary: string;
  readonly exploreLabel: string;
  readonly postsDescription: string;
  readonly footerText: string;
  readonly monogram: string;
  readonly favicon: string;
  readonly heroImage: string;
  readonly links: ContentLinks;
}
export interface Biography {
  readonly reviewed: boolean;
  readonly title: string;
  readonly intro: string;
  readonly body: string;
  readonly portrait?: string;
  readonly portraitAlt?: string;
  readonly portraitAuthorized?: boolean;
  readonly linkedinUrl?: string;
  readonly sidebar: readonly {
    readonly title: string;
    readonly items: readonly string[];
  }[];
  readonly links: ContentLinks;
}
export interface HomeContent {
  readonly featured?: PostSummary;
  readonly recent: readonly PostSummary[];
}
export interface Diagnostic {
  readonly source: string;
  readonly field: string;
  readonly message: string;
}
export interface ValidationResult {
  readonly diagnostics: readonly Diagnostic[];
}
export interface PreparedContent {
  readonly assets: readonly string[];
  readonly routes: readonly string[];
  readonly fixture: boolean;
}
class ContentError extends Error {
  constructor(readonly diagnostic: Diagnostic) {
    super(`${diagnostic.source}: ${diagnostic.field}: ${diagnostic.message}`);
  }
}
function fail(source: string, field: string, message: string): never {
  throw new ContentError({ source, field, message });
}
function record(value: unknown, source: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    fail(source, "frontmatter", "expected a mapping");
  return value as Record<string, unknown>;
}
function text(
  obj: Record<string, unknown>,
  key: string,
  source: string,
  optional = false,
): string | undefined {
  const value = obj[key];
  if (optional && value === undefined) return undefined;
  if (typeof value !== "string" || !value.trim())
    fail(source, key, "expected a nonempty string");
  return value.trim();
}
function required(
  obj: Record<string, unknown>,
  key: string,
  source: string,
): string {
  return text(obj, key, source)!;
}
function bool(
  obj: Record<string, unknown>,
  key: string,
  source: string,
  optional = false,
): boolean | undefined {
  if (optional && obj[key] === undefined) return undefined;
  if (typeof obj[key] !== "boolean") fail(source, key, "expected a boolean");
  return obj[key] as boolean;
}
function keys(
  obj: Record<string, unknown>,
  allowed: readonly string[],
  source: string,
) {
  for (const key of Object.keys(obj))
    if (!allowed.includes(key)) fail(source, key, "unknown field");
}
function date(
  obj: Record<string, unknown>,
  key: string,
  source: string,
  optional = false,
) {
  const value = text(obj, key, source, optional);
  if (
    value !== undefined &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(Date.parse(value)) ||
      new Date(value).toISOString().slice(0, 10) !== value)
  )
    fail(source, key, "expected a valid YYYY-MM-DD date");
  return value;
}
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const parser = unified().use(remarkParse).use(remarkGfm);
function tree(body: string): Root {
  return parser.parse(body);
}
function walk(
  node: Root | RootContent,
  visit: (n: Root | RootContent) => void,
) {
  visit(node);
  if ("children" in node)
    for (const child of node.children) walk(child as RootContent, visit);
}
function references(
  body: string,
  source: string,
): { url: string; image: boolean }[] {
  const ast = tree(body);
  const result: { url: string; image: boolean }[] = [];
  const definitions = new Map<string, string>();
  walk(ast, (n) => {
    if (n.type === "definition")
      definitions.set(n.identifier.toLowerCase(), n.url);
  });
  walk(ast, (n) => {
    if (n.type === "image" || n.type === "link") {
      if (n.type === "image" && !n.alt?.trim())
        fail(source, "imageAlt", "content figures require alt text");
      result.push({ url: n.url, image: n.type === "image" });
    }
    if (n.type === "imageReference" || n.type === "linkReference") {
      const url = definitions.get(n.identifier.toLowerCase());
      if (!url)
        fail(source, "reference", `missing definition: ${n.identifier}`);
      if (n.type === "imageReference" && !n.alt?.trim())
        fail(source, "imageAlt", "content figures require alt text");
      result.push({ url, image: n.type === "imageReference" });
    }
  });
  return result;
}
function readingTime(body: string) {
  let prose = "";
  walk(tree(body), (n) => {
    if (n.type === "text") prose += ` ${n.value}`;
  });
  const count = prose.trim().split(/\s+/).filter(Boolean).length;
  return count ? Math.max(1, Math.ceil(count / 200)) : undefined;
}
function normalizeTags(value: unknown, source: string): Tag[] {
  if (!Array.isArray(value) || !value.every((v) => typeof v === "string"))
    fail(source, "tags", "expected an array of strings");
  const map = new Map<string, Tag>();
  for (const raw of value as string[]) {
    const label = raw.trim();
    const key = label.toLowerCase();
    if (label && !map.has(key)) map.set(key, { key, label });
  }
  return [...map.values()];
}
function compare(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function sortEntries<T extends Entry>(items: T[]): T[] {
  return items.sort(
    (a, b) => compare(b.date, a.date) || compare(a.slug, b.slug),
  );
}
function summary<T extends Post | Project>(item: T) {
  return {
    kind: item.kind,
    slug: item.slug,
    title: item.title,
    date: item.date,
    summary: item.summary,
    tags: item.tags,
    format: item.format,
    readingMinutes: item.readingMinutes,
  };
}
interface SourceEntry {
  source: string;
  entry: Post | Project;
}
interface Snapshot {
  posts: Post[];
  projects: Project[];
  site: SiteContent;
  biography: Biography;
  assets: Map<string, string>;
  routes: string[];
}

// Test-only roots are restricted to the owned fixture directory; release validation denies them.
function defaultRoot() {
  const fixture = process.env.PORTFOLIO_TEST_CONTENT;
  if (!fixture) return path.resolve("docs");
  const resolved = path.resolve(fixture);
  if (
    process.env.PORTFOLIO_TEST_MODE !== "1" ||
    !resolved.startsWith(`${path.resolve(".test-content")}${path.sep}`)
  )
    throw new Error(
      "Fixture content requires PORTFOLIO_TEST_MODE=1 and an owned .test-content subdirectory",
    );
  return resolved;
}

/** Isolated source factory for adapter contract tests; UI uses only the exports below. */
export function createContentAdapter(
  root: string,
  generated = path.resolve("public/content"),
) {
  root = path.resolve(root);
  async function read(source: string) {
    const filename = path.join(root, source);
    const info = await fs
      .lstat(filename)
      .catch(() => fail(source, "file", "missing content file"));
    if (!info.isFile() || info.isSymbolicLink())
      fail(source, "file", "expected a regular file, not a symlink");
    const raw = (await fs.readFile(filename, "utf8")).replace(/\r\n/g, "\n");
    const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(raw);
    if (!match) fail(source, "frontmatter", "expected YAML enclosed by ---");
    const doc = parseDocument(match[1], { uniqueKeys: true });
    if (doc.errors.length) fail(source, "frontmatter", doc.errors[0].message);
    const parsed: unknown = doc.toJS({ maxAliasCount: 20 });
    return { meta: record(parsed, source), body: match[2].trim() };
  }
  async function entries(folder: "blog" | "projects"): Promise<SourceEntry[]> {
    const dir = path.join(root, folder);
    const stat = await fs.lstat(dir).catch(() => null);
    if (!stat) return [];
    if (!stat.isDirectory() || stat.isSymbolicLink())
      fail(folder, "directory", "expected regular directory");
    const names = (await fs.readdir(dir)).sort();
    const result: SourceEntry[] = [];
    for (const name of names) {
      if (name === ".gitkeep") continue;
      const source = `${folder}/${name}`;
      if (!name.endsWith(".md") || !slugPattern.test(name.slice(0, -3)))
        fail(source, "slug", "expected kebab-case .md filename");
      const { meta: m, body } = await read(source);
      keys(
        m,
        [
          "title",
          "date",
          "summary",
          "tags",
          "published",
          "format",
          "updatedAt",
          "image",
          "imageAlt",
          "attachment",
          "attachmentLabel",
          ...(folder === "blog" ? ["featured"] : []),
        ],
        source,
      );
      if (!body) fail(source, "body", "Markdown body is required");
      const image = text(m, "image", source, true),
        imageAlt = text(m, "imageAlt", source, true);
      const attachment = text(m, "attachment", source, true),
        attachmentLabel = text(m, "attachmentLabel", source, true);
      if (Boolean(image) !== Boolean(imageAlt))
        fail(source, "imageAlt", "image and imageAlt must be paired");
      if (Boolean(attachment) !== Boolean(attachmentLabel))
        fail(source, "attachmentLabel", "attachment and label must be paired");
      const publishedAt = date(m, "date", source)!;
      const updatedAt = date(m, "updatedAt", source, true);
      if (updatedAt && updatedAt < publishedAt)
        fail(source, "updatedAt", "must not precede date");
      const common: Entry = {
        slug: name.slice(0, -3),
        title: required(m, "title", source),
        date: publishedAt,
        summary: required(m, "summary", source),
        tags: normalizeTags(m.tags, source),
        published: bool(m, "published", source)!,
        body,
        format: text(m, "format", source, true),
        updatedAt,
        image,
        imageAlt,
        attachment,
        attachmentLabel,
        readingMinutes: readingTime(body),
        links: {},
      };
      result.push({
        source,
        entry:
          folder === "blog"
            ? {
                ...common,
                kind: "post",
                featured: bool(m, "featured", source, true) ?? false,
              }
            : { ...common, kind: "project" },
      });
    }
    return result;
  }
  async function load(): Promise<Snapshot> {
    const rootInfo = await fs.lstat(root);
    if (!rootInfo.isDirectory() || rootInfo.isSymbolicLink())
      fail("content", "directory", "expected a regular content root");
    const all = [...(await entries("blog")), ...(await entries("projects"))];
    const assets = new Map<string, string>();
    const routes = all
      .filter((s) => s.entry.published)
      .map(
        (s) =>
          `/${s.entry.kind === "post" ? "posts" : "projects"}/${s.entry.slug}/`,
      );
    async function resolve(
      url: string,
      source: string,
      eligible: boolean,
      image = false,
      pdf = false,
    ): Promise<string> {
      if (!url || /[\u0000-\u0020\u007f\\]/.test(url))
        fail(source, "reference", `invalid URL: ${url}`);
      if (url.startsWith("#")) return url;
      if (/^https:\/\//i.test(url) || /^mailto:/i.test(url)) {
        if (image || pdf)
          fail(
            source,
            "reference",
            "images and attachments must be local assets",
          );
        return url;
      }
      if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//"))
        fail(source, "reference", `unsafe protocol: ${url}`);
      const parts = /^([^?#]*)([?#].*)?$/.exec(url)!;
      let decoded: string;
      try {
        decoded = decodeURIComponent(parts[1]);
      } catch {
        fail(source, "reference", "invalid URL encoding");
      }
      if (
        decoded.includes("%") ||
        decoded.includes("\\") ||
        decoded.includes("\0") ||
        (decoded.split("/").includes("..") && parts[1].startsWith("/"))
      )
        fail(source, "reference", "ambiguous or escaping path");
      const target = decoded.startsWith("/assets/")
        ? path.join(root, decoded.slice(1))
        : decoded.startsWith("/")
          ? path.join(root, decoded.slice(1))
          : path.resolve(root, path.dirname(source), decoded);
      const rel = path.relative(root, target).split(path.sep).join("/");
      if (rel.startsWith("../") || path.isAbsolute(rel))
        fail(source, "reference", "path escapes content root");
      if (rel.startsWith("assets/")) {
        const assetRel = rel.slice(7);
        if (
          !assetRel
            .split("/")
            .every((segment, i, a) =>
              slugPattern.test(
                i === a.length - 1
                  ? segment.slice(0, segment.lastIndexOf("."))
                  : segment,
              ),
            )
        )
          fail(source, "reference", "asset names must be kebab-case");
        const extension = path.extname(target).toLowerCase();
        if (
          ![
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
            ".avif",
            ".gif",
            ".svg",
            ".pdf",
          ].includes(extension) ||
          (image && extension === ".pdf") ||
          (pdf && extension !== ".pdf")
        )
          fail(source, "reference", "unsupported asset type");
        let cursor = root;
        for (const segment of rel.split("/")) {
          cursor = path.join(cursor, segment);
          const stat = await fs
            .lstat(cursor)
            .catch(() => fail(source, "reference", `missing asset: ${url}`));
          if (stat.isSymbolicLink())
            fail(source, "reference", "asset symlinks are forbidden");
        }
        const real = await fs.realpath(target);
        const realRoot = await fs.realpath(path.join(root, "assets"));
        if (
          !real.startsWith(realRoot + path.sep) ||
          !(await fs.stat(real)).isFile()
        )
          fail(source, "reference", "asset escapes root or is not a file");
        if (/developer-placeholder|countryside-original/i.test(rel))
          fail(source, "reference", "design-only asset cannot be published");
        if (extension === ".svg") {
          const svg = await fs.readFile(real, "utf8");
          const allowedTags = new Set([
            "svg",
            "title",
            "desc",
            "style",
            "rect",
            "path",
            "circle",
            "ellipse",
            "line",
            "polyline",
            "polygon",
            "g",
            "defs",
            "clippath",
            "lineargradient",
            "radialgradient",
            "stop",
          ]);
          for (const tag of svg.matchAll(/<\s*([a-z][a-z0-9:_-]*)\b/gi))
            if (!allowedTags.has(tag[1].toLowerCase()))
              fail(source, "reference", "unsafe SVG element");
          if (svg.includes("\\"))
            fail(source, "reference", "escaped SVG content is unsupported");
          if (
            /<\s*(script|foreignObject|image|use|a|animate|set)\b|\bon\w+\s*=|\b(?:href|src)\s*=|url\s*\(|@import|<!ENTITY|<!DOCTYPE/i.test(
              svg,
            )
          )
            fail(source, "reference", "unsafe SVG content");
        }
        const logical = `/content/${rel}`;
        if (eligible) assets.set(logical, real);
        return logical + (parts[2] ?? "");
      }
      if (image || pdf)
        fail(source, "reference", "expected an asset reference");
      let route: string;
      if (/^(blog|projects)\/.+\.md$/.test(rel))
        route = `/${rel.startsWith("blog/") ? "posts" : "projects"}/${path.basename(rel, ".md")}/`;
      else if (decoded.startsWith("/"))
        route = decoded.endsWith("/") ? decoded : `${decoded}/`;
      else fail(source, "reference", `unsupported local link: ${url}`);
      if (!["/", "/posts/", "/about/", ...routes].includes(route) && eligible)
        fail(source, "reference", `missing or unpublished target: ${url}`);
      return route + (parts[2] ?? "");
    }
    async function links(
      body: string,
      source: string,
      eligible: boolean,
      extras: { url: string; image: boolean; pdf?: boolean }[] = [],
    ) {
      const map: Record<string, string> = {};
      for (const ref of [...references(body, source), ...extras])
        map[ref.url] = await resolve(
          ref.url,
          source,
          eligible,
          ref.image,
          "pdf" in ref && ref.pdf === true,
        );
      return map;
    }
    const siteSource = "site.md";
    const { meta: m } = await read(siteSource);
    const siteFields = [
      "name",
      "signature",
      "heroTitle",
      "heroSummary",
      "exploreLabel",
      "postsDescription",
      "footerText",
      "monogram",
      "favicon",
      "heroImage",
    ] as const;
    keys(m, ["reviewed", ...siteFields], siteSource);
    const siteValues = Object.fromEntries(
      siteFields.map((k) => [k, required(m, k, siteSource)]),
    ) as Record<(typeof siteFields)[number], string>;
    const reviewed = bool(m, "reviewed", siteSource)!;
    const siteLinks = await links(
      "",
      siteSource,
      reviewed,
      [siteValues.monogram, siteValues.favicon, siteValues.heroImage].map(
        (url) => ({ url, image: true }),
      ),
    );
    const site: SiteContent = { ...siteValues, reviewed, links: siteLinks };
    const bioSource = "about.md";
    const { meta: b, body: bioBody } = await read(bioSource);
    keys(
      b,
      [
        "reviewed",
        "title",
        "intro",
        "portrait",
        "portraitAlt",
        "portraitAuthorized",
        "linkedinUrl",
        "sidebar",
      ],
      bioSource,
    );
    const bioReviewed = bool(b, "reviewed", bioSource)!;
    const portrait = text(b, "portrait", bioSource, true),
      portraitAlt = text(b, "portraitAlt", bioSource, true);
    if (Boolean(portrait) !== Boolean(portraitAlt))
      fail(bioSource, "portraitAlt", "portrait and alt must be paired");
    const linkedinUrl = text(b, "linkedinUrl", bioSource, true);
    if (linkedinUrl) {
      let parsed: URL;
      try {
        parsed = new URL(linkedinUrl);
      } catch {
        fail(bioSource, "linkedinUrl", "invalid URL");
      }
      if (
        parsed.protocol !== "https:" ||
        !(
          parsed.hostname === "linkedin.com" ||
          parsed.hostname.endsWith(".linkedin.com")
        ) ||
        parsed.username ||
        parsed.password
      )
        fail(bioSource, "linkedinUrl", "expected HTTPS LinkedIn profile");
    }
    if (!Array.isArray(b.sidebar))
      fail(bioSource, "sidebar", "expected section array");
    const sidebar = b.sidebar.map((item: unknown) => {
      const r = record(item, bioSource);
      keys(r, ["title", "items"], bioSource);
      if (
        !Array.isArray(r.items) ||
        !r.items.every((v) => typeof v === "string" && v.trim())
      )
        fail(bioSource, "sidebar.items", "expected nonempty strings");
      return {
        title: required(r, "title", bioSource),
        items: r.items as string[],
      };
    });
    if (!bioBody) fail(bioSource, "body", "biography narrative is required");
    const biography: Biography = {
      reviewed: bioReviewed,
      title: required(b, "title", bioSource),
      intro: required(b, "intro", bioSource),
      body: bioBody,
      portrait,
      portraitAlt,
      portraitAuthorized: bool(b, "portraitAuthorized", bioSource, true),
      linkedinUrl,
      sidebar,
      links: {
        ...(await links(bioBody, bioSource, bioReviewed)),
        ...(portrait
          ? {
              [portrait]: await resolve(
                portrait,
                bioSource,
                bioReviewed && b.portraitAuthorized === true,
                true,
              ),
            }
          : {}),
      },
    };
    const resolved: (Post | Project)[] = [];
    for (const { source, entry } of all) {
      const extras = [
        ...(entry.image ? [{ url: entry.image, image: true }] : []),
        ...(entry.attachment
          ? [{ url: entry.attachment, image: false, pdf: true }]
          : []),
      ];
      resolved.push({
        ...entry,
        links: await links(entry.body, source, entry.published, extras),
      });
    }
    return {
      posts: sortEntries(
        resolved.filter((x): x is Post => x.kind === "post" && x.published),
      ),
      projects: sortEntries(
        resolved.filter(
          (x): x is Project => x.kind === "project" && x.published,
        ),
      ),
      site,
      biography,
      assets,
      routes,
    };
  }
  return {
    async getPosts() {
      return (await load()).posts;
    },
    async getPost(slug: string) {
      return (await load()).posts.find((p) => p.slug === slug) ?? null;
    },
    async getProjects() {
      return (await load()).projects;
    },
    async getProject(slug: string) {
      return (await load()).projects.find((p) => p.slug === slug) ?? null;
    },
    async getPostSummaries(): Promise<readonly PostSummary[]> {
      return (await load()).posts.map((p) => ({
        ...summary(p),
        kind: "post" as const,
      }));
    },
    async getPostTags(): Promise<readonly Tag[]> {
      const tags = new Map<string, Tag>();
      for (const post of (await load()).posts)
        for (const tag of post.tags)
          if (!tags.has(tag.key)) tags.set(tag.key, tag);
      return [...tags.values()].sort((a, b) => compare(a.key, b.key));
    },
    async getHomeContent(): Promise<HomeContent> {
      const posts = (await load()).posts;
      const featured = posts.find((p) => p.featured) ?? posts[0];
      return {
        featured: featured ? { ...summary(featured), kind: "post" } : undefined,
        recent: posts
          .filter((p) => p !== featured)
          .slice(0, 3)
          .map((p) => ({ ...summary(p), kind: "post" as const })),
      };
    },
    async getSiteContent(): Promise<SiteContent> {
      const { site } = await load();
      return site.reviewed
        ? site
        : {
            reviewed: false,
            name: "My Notebook",
            signature: "by Varad",
            heroTitle: "My Notebook",
            heroSummary: "A personal notebook.",
            exploreLabel: "Explore posts",
            postsDescription: "Published writing.",
            footerText: "",
            links: {},
            monogram: "",
            favicon: "",
            heroImage: "",
          };
    },
    async getBiography(): Promise<Biography | null> {
      const b = (await load()).biography;
      return b.reviewed ? b : null;
    },
    async validateContent(
      options: { release?: boolean } = {},
    ): Promise<ValidationResult> {
      try {
        const s = await load();
        const diagnostics: Diagnostic[] = [];
        if (options.release) {
          if (root !== path.resolve("docs"))
            diagnostics.push({
              source: "build",
              field: "fixture",
              message: "fixture content is never deployable",
            });
          if (!s.site.reviewed)
            diagnostics.push({
              source: "site.md",
              field: "reviewed",
              message: "site copy awaits owner review",
            });
          if (!s.biography.reviewed)
            diagnostics.push({
              source: "about.md",
              field: "reviewed",
              message: "biography awaits owner review",
            });
          if (s.biography.portrait && s.biography.portraitAuthorized !== true)
            diagnostics.push({
              source: "about.md",
              field: "portrait",
              message: "a supplied portrait must be explicitly authorized",
            });
        }
        return { diagnostics };
      } catch (e) {
        return {
          diagnostics: [
            e instanceof ContentError
              ? e.diagnostic
              : {
                  source: "content",
                  field: "read",
                  message: e instanceof Error ? e.message : "unknown error",
                },
          ],
        };
      }
    },
    async prepareContent(): Promise<PreparedContent> {
      const s = await load();
      // This directory is owned generated output, never authored content.
      await fs.rm(generated, { recursive: true, force: true });
      for (const [logical, source] of s.assets) {
        const dest = path.join(generated, logical.slice("/content/".length));
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.copyFile(source, dest);
      }
      return {
        assets: [...s.assets.keys()],
        routes: s.routes,
        fixture: root !== path.resolve("docs"),
      };
    },
  };
}
const adapter = () => createContentAdapter(defaultRoot());
export const getPosts = () => adapter().getPosts();
export const getPost = (slug: string) => adapter().getPost(slug);
export const getProjects = () => adapter().getProjects();
export const getProject = (slug: string) => adapter().getProject(slug);
export const getPostSummaries = () => adapter().getPostSummaries();
export const getPostTags = () => adapter().getPostTags();
export const getHomeContent = () => adapter().getHomeContent();
export const getSiteContent = () => adapter().getSiteContent();
export const getBiography = () => adapter().getBiography();
export const validateContent = (options?: { release?: boolean }) =>
  adapter().validateContent(options);
export const prepareContent = () => adapter().prepareContent();
