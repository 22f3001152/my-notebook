import Link from "next/link";
import type { PostSummary } from "@/lib/content";
export default function PostList({ posts }: { posts: readonly PostSummary[] }) {
  if (!posts.length)
    return (
      <p className="py-12 text-muted dark:text-night-muted">No posts yet</p>
    );
  return (
    <div>
      {posts.map((post) => (
        <article
          key={post.slug}
          className="grid min-w-0 gap-3 border-b border-rule py-7 min-[600px]:grid-cols-[130px_minmax(0,1fr)] min-[600px]:gap-7 dark:border-night-rule"
        >
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs min-[600px]:block">
            <span className="block text-clay dark:text-night-clay">
              {post.format ?? "Post"}
            </span>
            <span className="mt-0 text-muted min-[600px]:mt-2 min-[600px]:block dark:text-night-muted">
              {post.readingMinutes ? `${post.readingMinutes} min read` : null}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="font-serif text-[25px] leading-tight tracking-tight wrap-anywhere">
              <Link
                className="hover:underline hover:underline-offset-4"
                href={`/posts/${post.slug}/`}
              >
                {post.title}
              </Link>
            </h2>
            <p className="mt-3 max-w-[65ch] text-muted wrap-anywhere dark:text-night-muted">
              {post.summary}
            </p>
            <ul
              aria-label="Topics"
              className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted dark:text-night-muted"
            >
              {post.tags.map((tag) => (
                <li key={tag.key}>{tag.label}</li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
