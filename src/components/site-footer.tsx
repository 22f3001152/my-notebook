import type { SiteContent } from "@/lib/content";
export default function SiteFooter({ site }: { site: SiteContent }) {
  return (
    <footer className="mt-12 flex flex-wrap justify-between gap-4 border-t border-rule py-6 text-xs text-muted dark:border-night-rule dark:text-night-muted">
      <span>
        {site.name} / {site.signature}
      </span>
      <span>{site.footerText}</span>
    </footer>
  );
}
