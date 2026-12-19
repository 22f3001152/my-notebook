"use client";
import { useState, useSyncExternalStore } from "react";
import type { PostSummary, Tag } from "@/lib/content";
import PostList from "./post-list";
const subscribe = () => () => {};
export default function PostsFilter({
  posts,
  tags,
}: {
  posts: readonly PostSummary[];
  tags: readonly Tag[];
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [selected, setSelected] = useState<string | null>(null);
  if (selected !== null && !tags.some((t) => t.key === selected))
    setSelected(null);
  const visible =
    selected === null
      ? posts
      : posts.filter((p) => p.tags.some((t) => t.key === selected));
  return (
    <>
      <div
        role="group"
        aria-label="Filter posts by tag"
        className={`flex flex-wrap gap-2 border-b border-rule pb-5 dark:border-night-rule ${hydrated ? "" : "hidden"}`}
      >
        {[{ key: null, label: "All" }, ...tags].map((tag) => (
          <button
            key={tag.key ?? "all"}
            type="button"
            aria-pressed={selected === tag.key}
            onClick={() => setSelected(tag.key)}
            className={`min-h-11 cursor-pointer rounded border px-4 py-2 text-sm ${selected === tag.key ? "border-ink bg-ink text-paper dark:border-night-ink dark:bg-night-ink dark:text-night" : "border-rule hover:border-muted dark:border-night-rule dark:hover:border-night-muted"}`}
          >
            {tag.label}
          </button>
        ))}
      </div>
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pt-5 text-xs text-muted dark:text-night-muted"
      >
        {visible.length} {visible.length === 1 ? "post" : "posts"}
      </p>
      <PostList posts={visible} />
    </>
  );
}
