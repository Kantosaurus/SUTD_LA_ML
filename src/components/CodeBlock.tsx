"use client";

import { useState } from "react";

/**
 * Styled, copyable code block. Used by the Markdown renderer for fenced code.
 * The course's code is Python (JAX/NumPy); rendered with a mono font, a small
 * language tag, and a copy button, framed for the dark editorial surface.
 */
export function CodeBlock({
  children,
  language,
}: {
  children: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  const code = children.replace(/\n$/, "");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  const label = (language || "").trim();

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl bg-ink-950 ring-1 ring-white/10">
      <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.03] px-4 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">
          {label || "code"}
        </span>
        <button
          type="button"
          onClick={copy}
          className="rounded-md px-2 py-1 font-mono text-xs font-medium text-ink-300 transition duration-200 ease-out-strong hover:bg-white/5 hover:text-volt-300 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-volt-300"
          aria-label="Copy code to clipboard"
        >
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-4 text-[0.82rem] leading-relaxed">
        <code className="font-mono text-ink-100">{code}</code>
      </pre>
    </div>
  );
}
