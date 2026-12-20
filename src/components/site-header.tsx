import Link from "next/link";
import Image from "next/image";
import type { SiteContent } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
export default function SiteHeader({
  site,
  active,
}: {
  site: SiteContent;
  active?: "Home" | "Posts" | "About";
}) {
  return (
    <header className="flex w-full flex-wrap items-center justify-between gap-x-8 gap-y-5 border-b border-rule px-5 py-6 sm:px-[38px] dark:border-night-rule">
      <Link
        href="/"
        className="flex items-center gap-3"
        aria-label={`${site.name} ${site.signature} — Home`}
      >
        {site.monogram && (
          <Image
            src={publicUrl(site.links[site.monogram])}
            width={40}
            height={40}
            alt=""
            aria-hidden="true"
          />
        )}
        <span className="text-[21px] font-semibold tracking-tight">
          {site.name}
          <span className="mt-0.5 block text-xs font-normal tracking-wide text-muted dark:text-night-muted">
            {site.signature}
          </span>
        </span>
      </Link>
      <nav
        aria-label="Main navigation"
        className="flex flex-wrap gap-6 text-sm"
      >
        {(["Home", "Posts", "About"] as const).map((label) => (
          <Link
            key={label}
            href={label === "Home" ? "/" : `/${label.toLowerCase()}/`}
            aria-current={label === active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center border-b-2 transition-colors hover:text-clay dark:hover:text-night-clay ${label === active ? "border-clay text-clay dark:border-night-clay dark:text-night-clay" : "border-transparent"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
