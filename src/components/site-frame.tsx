import { getSiteContent } from "@/lib/content";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
export default async function SiteFrame({
  children,
  active,
}: {
  children: React.ReactNode;
  active?: "Home" | "Posts" | "About";
}) {
  const site = await getSiteContent();
  return (
    <div className="mx-auto flex min-h-screen max-w-[1100px] flex-col px-5 sm:px-[38px]">
      <SiteHeader site={site} active={active} />
      <main id="main" className="min-w-0 flex-1">
        {children}
      </main>
      <SiteFooter site={site} />
    </div>
  );
}
