"use client";

import { useState } from "react";

export function CopySummary({ summary }: { summary: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = `${summary}\n\nResult link: ${typeof window !== "undefined" ? window.location.href : ""}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard permission can be refused; the summary is on screen either way.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  }

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="eyebrow">Summary</p>
        <button type="button" data-testid="copy-summary" onClick={copy} className="btn-ghost">
          {copied ? "Copied ✓" : "Copy summary"}
        </button>
      </div>
      <pre
        data-testid="summary-text"
        className="panel mt-4 overflow-x-auto p-6 text-xs leading-relaxed text-muted whitespace-pre-wrap"
      >
        {summary}
      </pre>
    </div>
  );
}
