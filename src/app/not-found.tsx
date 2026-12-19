import Link from "next/link";
import SiteFrame from "@/components/site-frame";
export default function NotFound() {
  return (
    <SiteFrame>
      <section className="py-20">
        <p className="font-mono text-xs tracking-widest text-clay dark:text-night-clay">
          404
        </p>
        <h1 className="mt-4 font-serif text-4xl">Page not found</h1>
        <p className="mt-5 text-muted dark:text-night-muted">
          This page is unavailable. There is more to explore in the notebook.
        </p>
        <div className="mt-6 flex gap-6">
          <Link
            className="inline-flex min-h-11 items-center text-clay underline dark:text-night-clay"
            href="/"
          >
            Home
          </Link>
          <Link
            className="inline-flex min-h-11 items-center text-clay underline dark:text-night-clay"
            href="/posts/"
          >
            Posts
          </Link>
        </div>
      </section>
    </SiteFrame>
  );
}
