import Image from "next/image";
import { getBiography } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
import SiteFrame from "@/components/site-frame";
import MarkdownBody from "@/components/markdown-body";
export const metadata = { title: "About" };
export default async function About() {
  const bio = await getBiography();
  return (
    <SiteFrame active="About">
      {bio ? (
        <>
          <section
            className={`grid items-center gap-8 pt-12 pb-9 ${
              bio.portrait && bio.portraitAuthorized
                ? "min-[600px]:grid-cols-[minmax(0,1fr)_230px]"
                : "max-w-[720px]"
            }`}
          >
            <div>
              <p className="font-mono text-[11px] tracking-widest text-clay uppercase dark:text-night-clay">
                A little about me
              </p>
              <h1 className="mt-4 mb-6 font-serif text-[39px] leading-[1.12] tracking-tight sm:text-[46px]">
                {bio.title}
              </h1>
              <p className="max-w-[65ch] text-lg text-muted dark:text-night-muted">
                {bio.intro}
              </p>
            </div>
            {bio.portrait && bio.portraitAuthorized && (
              <Image
                src={publicUrl(bio.links[bio.portrait])}
                alt={bio.portraitAlt ?? ""}
                width={230}
                height={230}
                className="aspect-square w-[200px] rounded-md object-cover min-[600px]:w-[230px]"
              />
            )}
          </section>
          <div className="grid min-w-0 gap-10 min-[600px]:grid-cols-[minmax(0,2fr)_minmax(180px,1fr)]">
            <MarkdownBody body={bio.body} links={bio.links} />
            <aside
              className="border-t border-rule pt-6 min-[600px]:border-t-0 min-[600px]:border-l min-[600px]:pt-0 min-[600px]:pl-6 dark:border-night-rule"
              aria-label="Context"
            >
              {bio.sidebar.map((section) => (
                <section key={section.title} className="mb-7">
                  <h2 className="font-serif text-xl">{section.title}</h2>
                  <ul className="mt-3 space-y-2 text-sm text-muted dark:text-night-muted">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
              {bio.linkedinUrl && (
                <a
                  className="inline-flex min-h-11 items-center text-clay underline underline-offset-4 dark:text-night-clay"
                  href={bio.linkedinUrl}
                >
                  LinkedIn ↗
                </a>
              )}
            </aside>
          </div>
        </>
      ) : (
        <section className="py-14">
          <p className="font-mono text-[11px] tracking-widest text-clay uppercase dark:text-night-clay">
            A little about me
          </p>
          <h1 className="mt-4 font-serif text-5xl">About</h1>
          <p className="mt-6 text-muted dark:text-night-muted">
            Biography coming soon.
          </p>
        </section>
      )}
    </SiteFrame>
  );
}
