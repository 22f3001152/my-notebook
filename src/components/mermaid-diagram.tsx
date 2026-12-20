"use client";

import { useEffect, useId, useRef } from "react";
import mermaid from "mermaid";

export default function MermaidDiagram({ chart }: { chart: string }) {
  const container = useRef<HTMLDivElement>(null);
  const id = `mermaid-${useId().replaceAll(":", "")}`;
  const dialog = useRef<HTMLDialogElement>(null);
  const enlarged = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          themeVariables: { fontSize: "18px", primaryColor: "#f7f4ed", primaryBorderColor: "#9b7665", primaryTextColor: "#292524", lineColor: "#786a61", secondaryColor: "#eee5dc", tertiaryColor: "#ffffff" },
        });
        const rendered = await mermaid.render(id, chart);
        if (cancelled || !container.current) return;
        container.current.innerHTML = rendered.svg;
        rendered.bindFunctions?.(container.current);
      } catch {
        // The source remains visible as a useful fallback when a diagram is invalid.
      }
    }

    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  return (
    <div className="not-prose relative left-1/2 my-8 w-[calc(100vw-2.5rem)] max-w-[1100px] -translate-x-1/2">
      <button type="button" onClick={() => { if (enlarged.current && container.current) enlarged.current.innerHTML = container.current.innerHTML; dialog.current?.showModal(); }} className="block w-full cursor-zoom-in overflow-x-auto rounded-md bg-white p-4 text-left focus-visible:outline-2 focus-visible:outline-clay" aria-label="Open diagram in enlarged view">
        <div ref={container} role="img" aria-label="Mermaid diagram" className="min-w-[1000px] [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-none">
          <pre className="whitespace-pre-wrap text-xs text-stone-700">{chart}</pre>
        </div>
      </button>
      <p className="mt-2 text-right text-xs text-muted dark:text-night-muted">Click to enlarge diagram</p>
      <dialog ref={dialog} aria-label="Enlarged diagram" className="m-auto max-h-[90vh] w-[95vw] max-w-[1400px] overflow-hidden rounded-lg bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/70">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3"><span className="text-sm font-medium">Diagram</span><button type="button" onClick={() => dialog.current?.close()} className="min-h-11 rounded px-3 text-sm hover:bg-stone-100">Close</button></div>
        <div className="max-h-[78vh] overflow-auto p-6"><div ref={enlarged} className="min-w-[800px] [&_svg]:h-auto [&_svg]:w-full" /></div>
      </dialog>
    </div>
  );
}
