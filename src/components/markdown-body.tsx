import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ContentLinks } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
export default function MarkdownBody({
  body,
  links,
}: {
  body: string;
  links: ContentLinks;
}) {
  return (
    <div className="prose prose-stone max-w-[72ch] wrap-anywhere prose-headings:font-serif prose-headings:font-normal prose-a:text-clay prose-a:underline-offset-4 prose-pre:max-w-full prose-pre:overflow-x-auto prose-img:max-w-full prose-img:rounded-md prose-table:block prose-table:overflow-x-auto dark:prose-invert dark:prose-a:text-night-clay">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) =>
          publicUrl(defaultUrlTransform(links[url] ?? url))
        }
        components={{
          // Authored figures are build-validated local assets; responsive native images need no server.
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element -- Local Markdown figures have no required authored dimensions.
            <img
              src={src}
              alt={alt ?? ""}
              loading="lazy"
              className="h-auto max-w-full"
            />
          ),
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}
