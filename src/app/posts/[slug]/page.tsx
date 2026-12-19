import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import SiteFrame from "@/components/site-frame";
import EntryReading from "@/components/entry-reading";
export const dynamicParams = false;
export async function generateStaticParams() {
  const entries = await getPosts();
  return entries.length
    ? entries.map((e) => ({ slug: e.slug }))
    : [{ slug: "__empty__" }];
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const entry = slug === "__empty__" ? null : await getPost(slug);
  return {
    title: entry?.title ?? "Page not found",
    description: entry?.summary,
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (slug === "__empty__") notFound();
  const entry = await getPost(slug);
  if (!entry) notFound();
  return (
    <SiteFrame active="Posts">
      <EntryReading entry={entry} />
    </SiteFrame>
  );
}
