import Link from "next/link";
import Image from "next/image";
import { getSiteContent, getHomeContent } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
import SiteFrame from "@/components/site-frame";
export default async function Home() {
  const [site, home] = await Promise.all([getSiteContent(), getHomeContent()]);
  return (
    <SiteFrame active="Home">
      <section className="relative isolate -mx-5 min-h-[365px] overflow-hidden px-5 py-14 sm:-mx-[38px] sm:px-[38px] sm:py-16">
        {site.heroImage && (
          <>
            <Image
              src={publicUrl(site.links[site.heroImage])}
              alt=""
              fill
              priority
              sizes="(max-width: 1100px) 100vw, 1100px"
              className="pointer-events-none -z-20 object-cover object-[center_58%] opacity-[0.12]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-paper/65 to-transparent dark:from-night/65"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-paper via-transparent to-transparent dark:from-night"
            />
          </>
        )}
        <p className="font-mono text-[11px] tracking-[0.16em] text-clay uppercase dark:text-night-clay">
          The notebook
        </p>
        <h1 className="mt-4 max-w-[720px] font-serif text-[38px] leading-[1.12] tracking-[-0.035em] text-balance sm:text-[54px]">
          {site.heroTitle}
        </h1>
        <p className="mt-6 max-w-[55ch] text-base text-muted dark:text-night-muted">
          {site.heroSummary}
        </p>
        <Link
          href="/posts/"
          className="mt-6 inline-flex min-h-11 items-center gap-3 font-semibold text-clay hover:underline hover:underline-offset-4 dark:text-night-clay"
        >
          {site.exploreLabel}
          <span aria-hidden="true">↗</span>
        </Link>
      </section>
      {home.featured && (
        <section className="pt-5">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl">Ideas from practice</h2>
            <Link
              href="/posts/"
              className="text-xs text-muted underline underline-offset-4 dark:text-night-muted"
            >
              All posts
            </Link>
          </div>
          <div className="grid gap-8 min-[600px]:grid-cols-[1.3fr_1fr]">
            <article className="min-w-0 bg-clay/[0.07] p-6 dark:bg-night-clay/[0.07]">
              <p className="font-mono text-[11px] tracking-widest text-muted uppercase dark:text-night-muted">
                {home.featured.format ?? "Featured perspective"}
              </p>
              <h3 className="mt-4 font-serif text-3xl leading-tight wrap-anywhere">
                <Link
                  className="hover:underline"
                  href={`/posts/${home.featured.slug}/`}
                >
                  {home.featured.title}
                </Link>
              </h3>
              <p className="mt-4 text-muted dark:text-night-muted">
                {home.featured.summary}
              </p>
            </article>
            <div>
              {home.recent.map((post) => (
                <article
                  key={post.slug}
                  className="mb-5 min-w-0 border-b border-rule pb-5 dark:border-night-rule"
                >
                  <p className="font-mono text-[11px] tracking-widest text-clay uppercase dark:text-night-clay">
                    {post.format ?? "Recent writing"}
                  </p>
                  <h3 className="mt-2 font-serif text-xl wrap-anywhere">
                    <Link
                      className="hover:underline"
                      href={`/posts/${post.slug}/`}
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-muted dark:text-night-muted">
                    {post.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteFrame>
  );
}
