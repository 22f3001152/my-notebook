import Markdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ContentLinks } from "@/lib/content";
import { publicUrl } from "@/lib/urls";
import MermaidDiagram from "./mermaid-diagram";
import CodeBlock from "./code-block";
export default function MarkdownBody({
  body,
  links,
}: {
  body: string;
  links: ContentLinks;
}) {
  return (
    <div className="prose prose-lg prose-stone max-w-none wrap-anywhere prose-headings:font-serif prose-headings:font-normal prose-a:text-clay prose-a:underline-offset-4 prose-pre:max-w-full prose-pre:overflow-x-auto prose-img:max-w-full prose-img:rounded-md prose-table:block prose-table:overflow-x-auto dark:prose-invert dark:prose-a:text-night-clay">
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) =>
          publicUrl(defaultUrlTransform(links[url] ?? url))
        }
        components={{
          code: ({ className, children, ...props }) => {
            const language = /language-(\w+)/.exec(className ?? "")?.[1];
            if (language === "mermaid")
              return (
                <MermaidDiagram
                  chart={String(children).replace(/\n$/, "")}
                />
              );
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          pre: ({ children, node }) => {
            const code = node?.children[0];
            if (code?.type === "element" && Array.isArray(code.properties.className) && code.properties.className.includes("language-mermaid")) return <>{children}</>;
            return <CodeBlock><pre className="pr-16">{children}</pre></CodeBlock>;
          },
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
