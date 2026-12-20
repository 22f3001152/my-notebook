"use client";

import { useRef, useState } from "react";

export default function CodeBlock({ children }: { children: React.ReactNode }) {
  const block = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      const code = block.current?.querySelector("code");
      if (!code || !navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(code.textContent ?? "");
      setStatus("Copied");
    } catch {
      setStatus("Copy failed; select the code manually");
    }
  }

  return (
    <div ref={block} className="relative">
      {children}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy code"
        title="Copy code"
        className="absolute top-2 right-2 inline-flex min-h-10 min-w-10 items-center justify-center rounded bg-stone-700 p-2 text-stone-100 hover:bg-stone-600"
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
        </svg>
      </button>
      <span role="status" className="absolute top-2 right-14 rounded bg-stone-700 px-2 py-1 text-xs text-white">{status}</span>
    </div>
  );
}
