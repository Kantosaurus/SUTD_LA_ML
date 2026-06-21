"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import type { Components } from "react-markdown";
import { CodeBlock } from "./CodeBlock";

/**
 * Markdown renderer wired for the course content:
 *  - remark-math + rehype-katex  -> $inline$ and $$display$$ LaTeX
 *  - remark-gfm                  -> tables, strikethrough, task lists
 *  - custom code/pre             -> styled, copyable code blocks
 *
 * Tuned for the dark editorial surface (prose-invert). `variant` adjusts size.
 */
export function Markdown({
  children,
  variant = "lesson",
}: {
  children: string;
  variant?: "lesson" | "question" | "solution";
}) {
  const components: Components = {
    code(props) {
      const { className, children } = props as {
        className?: string;
        children?: React.ReactNode;
      };
      const isBlock = /language-/.test(className || "");
      if (isBlock) {
        const lang = (className || "").replace(/language-/, "").trim();
        return <CodeBlock language={lang}>{String(children ?? "")}</CodeBlock>;
      }
      return (
        <code className="rounded bg-brand-500/10 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-200 ring-1 ring-brand-500/20">
          {children}
        </code>
      );
    },
    pre(props) {
      const { children } = props as { children?: React.ReactNode };
      return <>{children}</>;
    },
    a(props) {
      const { href, children } = props as { href?: string; children?: React.ReactNode };
      return (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-volt-300 underline decoration-volt-300/30 underline-offset-2 transition-colors duration-150 hover:decoration-volt-300"
        >
          {children}
        </a>
      );
    },
    table(props) {
      return (
        <div className="my-5 overflow-x-auto rounded-xl ring-1 ring-white/10">
          <table className="w-full border-collapse text-sm">{props.children}</table>
        </div>
      );
    },
    thead(props) {
      return <thead className="bg-white/5 text-left">{props.children}</thead>;
    },
    th(props) {
      return (
        <th className="border-b border-white/10 px-3 py-2 font-semibold text-ink-100">
          {props.children}
        </th>
      );
    },
    td(props) {
      return (
        <td className="border-b border-white/5 px-3 py-2 align-top text-ink-200">
          {props.children}
        </td>
      );
    },
    blockquote(props) {
      return (
        <blockquote className="my-5 rounded-r-lg border-l-2 border-brand-500 bg-brand-500/5 px-4 py-2 text-ink-200">
          {props.children}
        </blockquote>
      );
    },
  };

  const proseSize =
    variant === "lesson"
      ? "prose-base md:prose-lg"
      : variant === "solution"
        ? "prose-sm md:prose-base"
        : "prose-base";

  return (
    <div
      className={[
        "prose prose-invert max-w-none",
        proseSize,
        "prose-headings:font-display prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-ink-50 prose-headings:scroll-mt-28",
        "prose-h2:mt-10 prose-h2:border-b prose-h2:border-white/10 prose-h2:pb-2",
        "prose-h3:mt-7 prose-h3:text-brand-200",
        "prose-p:leading-relaxed prose-p:text-ink-200",
        "prose-li:my-1 prose-li:text-ink-200 prose-strong:text-ink-50",
        "prose-img:rounded-xl prose-img:ring-1 prose-img:ring-white/10",
      ].join(" ")}
    >
      <ReactMarkdown
        remarkPlugins={[remarkMath, remarkGfm]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
