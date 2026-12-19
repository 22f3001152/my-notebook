import type { Metadata } from "next";
import { getSiteContent } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
import "./globals.css";
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteContent();
  return {
    title: {
      default: `${site.name} ${site.signature}`,
      template: `%s | ${site.name} ${site.signature}`,
    },
    icons: site.favicon
      ? [{ url: publicUrl(site.links[site.favicon]), type: "image/svg+xml" }]
      : [],
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scheme-light dark:scheme-dark">
      <body className="bg-paper font-sans text-[15px] leading-relaxed text-ink antialiased dark:bg-night dark:text-night-ink [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-clay dark:[&_a:focus-visible]:outline-night-clay [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-clay dark:[&_button:focus-visible]:outline-night-clay">
        <a
          href="#main"
          className="sr-only z-50 rounded bg-ink p-3 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
