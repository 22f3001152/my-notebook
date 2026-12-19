import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/content";
import SiteFrame from "@/components/site-frame";
import EntryReading from "@/components/entry-reading";
export const dynamicParams = false;
export async function generateStaticParams() {
  const entries = await getProjects();
  return entries.length
    ? entries.map((e) => ({ slug: e.slug }))
    : [{ slug: "__empty__" }];
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const entry = slug === "__empty__" ? null : await getProject(slug);
  return {
    title: entry?.title ?? "Page not found",
    description: entry?.summary,
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (slug === "__empty__") notFound();
  const entry = await getProject(slug);
  if (!entry) notFound();
  return (
    <SiteFrame>
      <EntryReading entry={entry} />
    </SiteFrame>
  );
}
