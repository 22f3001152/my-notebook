import SiteFrame from "@/components/site-frame";
import PostsFilter from "@/components/posts-filter";
import { getPostSummaries, getSiteContent, getPostTags } from "@/lib/content";
export const metadata = { title: "Posts" };
export default async function Posts() {
  const [posts, site, tags] = await Promise.all([
    getPostSummaries(),
    getSiteContent(),
    getPostTags(),
  ]);
  return (
    <SiteFrame active="Posts">
      <div className="pt-11 pb-7">
        <p className="font-mono text-[11px] tracking-widest text-clay uppercase dark:text-night-clay">
          The notebook
        </p>
        <h1 className="mt-3 mb-4 font-serif text-[40px] leading-tight tracking-tight sm:text-5xl">
          Posts
        </h1>
        <p className="max-w-[60ch] text-base text-muted dark:text-night-muted">
          {site.postsDescription}
        </p>
      </div>
      <PostsFilter posts={posts} tags={tags} />
    </SiteFrame>
  );
}
