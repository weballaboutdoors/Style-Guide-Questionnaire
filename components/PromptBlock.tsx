"use client";

import { useState } from "react";

/**
 * Renders a saved Cursor prompt (markdown) with copy + download controls and a
 * collapsible preview. Used on the /responses page.
 */
export default function PromptBlock({
  prompt,
  filename = "cursor-style-guide-prompt.md",
}: {
  prompt: string;
  filename?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }

  function download() {
    const blob = new Blob([prompt], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 18l6-6-6-6M8 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-sm font-semibold text-slate-700">Cursor Implementation Prompt</span>
          <span className="text-xs text-slate-400">{prompt.length.toLocaleString()} chars</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            {copied ? "Copied!" : "Copy prompt"}
          </button>
          <button
            onClick={download}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Download .md
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100"
          >
            {open ? "Hide" : "Preview"}
          </button>
        </div>
      </div>
      {open && (
        <pre className="max-h-[28rem] overflow-auto px-4 py-3 text-xs leading-relaxed text-slate-700">
          {prompt}
        </pre>
      )}
    </div>
  );
}
