"use client";

import Link from "next/link";
import type { ManifestEntry } from "@/content/types";
import { useAllProgress, summarize } from "./useProgress";

/**
 * Topic card with live progress. Reused on Home, Learn index, and Quiz index.
 * `cta` chooses the primary destination/label per surface. Dark, premium, with
 * hover physics and a typographic index numeral as the visual anchor.
 */
export function TopicCard({
  entry,
  cta = "both",
}: {
  entry: ManifestEntry;
  cta?: "both" | "learn" | "quiz";
}) {
  const all = useAllProgress();
  const s = summarize(all[entry.slug], entry.questionCount);
  const idx = String(entry.id).padStart(2, "0");

  return (
    <div className="group ring-gradient relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800/70 p-6 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800">
      {/* Accent glow that blooms on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-500/20 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative flex items-start justify-between">
        <span className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-ink-600 transition-colors duration-150 group-hover:text-volt-300">
          {idx}
        </span>
        {s.done ? (
          <span className="rounded-full bg-volt-300/15 px-2.5 py-1 text-xs font-semibold text-volt-300 ring-1 ring-volt-300/30">
            Mastered
          </span>
        ) : s.answered > 0 ? (
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-ink-300 ring-1 ring-white/10">
            In progress
          </span>
        ) : null}
      </div>

      <h3 className="relative mt-4 font-display text-xl font-semibold leading-snug tracking-tight text-ink-50">
        {entry.title}
      </h3>

      <p className="relative mt-2 text-sm leading-relaxed text-ink-300">{entry.covers}</p>

      <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-wide text-ink-400">
        <span>{entry.time}</span>
        <span className="text-ink-600">/</span>
        <span>{entry.questionCount} questions</span>
        {entry.solutionCount > 0 && (
          <>
            <span className="text-ink-600">/</span>
            <span>{entry.solutionCount} worked</span>
          </>
        )}
      </div>

      {/* progress */}
      <div className="relative mt-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink-200">
            {s.answered > 0 ? `${s.answered}/${s.total} attempted` : "Not started"}
          </span>
          {s.answered > 0 && (
            <span className="font-mono text-ink-400">
              {s.got} got &middot; {s.review} review
            </span>
          )}
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-volt-300 transition-[width] duration-700"
            style={{ width: `${s.pct}%` }}
          />
        </div>
      </div>

      <div className="relative mt-6 flex gap-2.5">
        {(cta === "both" || cta === "learn") && (
          <Link
            href={`/learn/${entry.slug}`}
            className="flex-1 rounded-full border border-white/10 px-4 py-2.5 text-center text-sm font-semibold text-ink-100 transition duration-200 ease-out-strong hover:border-white/25 hover:bg-white/5 active:scale-[0.97]"
          >
            Learn
          </Link>
        )}
        {(cta === "both" || cta === "quiz") && (
          <Link
            href={`/quiz/${entry.slug}`}
            className="flex-1 rounded-full bg-brand-500 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(91,111,255,0.9)] transition duration-200 ease-out-strong hover:bg-brand-400 active:scale-[0.97]"
          >
            {s.answered > 0 && !s.done ? "Resume" : s.done ? "Retry" : "Practice"}
          </Link>
        )}
      </div>
    </div>
  );
}
