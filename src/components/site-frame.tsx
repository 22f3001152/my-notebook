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
    <div className="flex min-h-screen flex-col">
      <SiteHeader site={site} active={active} />
      <main id="main" className="mx-auto w-full max-w-[1100px] min-w-0 flex-1 px-5 sm:px-[38px]">
        {children}
      </main>
      <SiteFooter site={site} />
    </div>
  );
}
