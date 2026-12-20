import Link from "next/link";
import Image from "next/image";
import type { Post, Project } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
import MarkdownBody from "./markdown-body";
export default function EntryReading({ entry }: { entry: Post | Project }) {
  return (
    <article className="relative left-1/2 w-[calc(100vw-2.5rem)] max-w-[1100px] -translate-x-1/2 py-11">
      <Link
        className="inline-flex min-h-11 items-center text-sm text-clay hover:underline dark:text-night-clay"
        href={entry.kind === "post" ? "/posts/" : "/"}
      >
        ← {entry.kind === "post" ? "Back to Posts" : "Home"}
      </Link>
      <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted dark:text-night-muted">
        <span className="text-clay dark:text-night-clay">
          {entry.format ?? (entry.kind === "post" ? "Post" : "Project")}
        </span>
        <time dateTime={entry.date}>{entry.date}</time>
        {entry.readingMinutes && <span>{entry.readingMinutes} min read</span>}
      </div>
      <h1 className="mt-4 font-serif text-[38px] leading-tight tracking-tight wrap-anywhere sm:text-5xl">
        {entry.title}
      </h1>
      <p className="mt-5 text-lg text-muted dark:text-night-muted">
        {entry.summary}
      </p>
      <ul
        aria-label="Topics"
        className="mt-5 mb-9 flex flex-wrap gap-3 text-xs text-muted dark:text-night-muted"
      >
        {entry.tags.map((t) => (
          <li key={t.key}>{t.label}</li>
        ))}
      </ul>
      {entry.image && (
        <Image
          src={publicUrl(entry.links[entry.image])}
          alt={entry.imageAlt ?? ""}
          width={1200}
          height={675}
          className="mb-8 h-auto max-w-full rounded-md"
        />
      )}
      <MarkdownBody body={entry.body} links={entry.links} />
      {entry.attachment && (
        <p className="mt-10 border-t border-rule pt-6 dark:border-night-rule">
          <a
            href={publicUrl(entry.links[entry.attachment])}
            className="inline-flex min-h-11 items-center text-clay underline underline-offset-4 dark:text-night-clay"
            download
          >
            {entry.attachmentLabel}
          </a>
          <span className="ml-2 text-xs text-muted dark:text-night-muted">
            PDF
          </span>
        </p>
      )}
      {entry.updatedAt && (
        <p className="mt-8 text-xs text-muted dark:text-night-muted">
          Updated <time dateTime={entry.updatedAt}>{entry.updatedAt}</time>
        </p>
      )}
    </article>
  );
}
