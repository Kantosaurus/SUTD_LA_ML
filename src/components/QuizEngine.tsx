"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import Link from "next/link";
import type { Bank, Question } from "@/content/types";
import { Markdown } from "./Markdown";
import { StarBadge, GroupBadge } from "./Badges";
import { useTopicProgress, summarize, type Grade } from "./useProgress";

interface Props {
  bank: Bank;
  title: string;
  emoji: string;
}

/**
 * Self-assessment quiz engine for a single topic.
 *
 * Flow per question:
 *   1. Show the prompt (LaTeX + code rendered).
 *   2. Student attempts it, then clicks "Reveal solution".
 *   3. Student self-grades "Got it" / "Review" -> instant feedback, auto-advance.
 *
 * The quiz is complete once the student has graded every question (exhausting
 * the full exercise set). Progress is persisted per-topic via localStorage.
 */
export function QuizEngine({ bank, title, emoji }: Props) {
  const questions = bank.questions;
  const total = questions.length;

  const { progress, grade, markCompleted, reset } = useTopicProgress(bank.slug);

  // Current index. On mount, resume at the first ungraded question.
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [resumed, setResumed] = useState(false);
  // Transient flash after grading, before advancing.
  const [flash, setFlash] = useState<Grade | null>(null);

  // Resume to first ungraded question once progress has hydrated.
  useEffect(() => {
    if (resumed) return;
    const graded = progress.graded ?? {};
    if (Object.keys(graded).length === 0) {
      setResumed(true);
      return;
    }
    const firstUngraded = questions.findIndex((q) => !graded[q.id]);
    setIndex(firstUngraded === -1 ? questions.length - 1 : firstUngraded);
    setResumed(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, resumed, questions]);

  const current: Question | undefined = questions[index];
  const s = summarize(progress, total);
  const isComplete = s.done;

  // Reset reveal state when the question changes.
  useEffect(() => {
    setRevealed(false);
    setFlash(null);
  }, [index]);

  const goTo = useCallback(
    (i: number) => {
      setIndex(Math.max(0, Math.min(total - 1, i)));
    },
    [total]
  );

  const handleGrade = useCallback(
    (value: Grade) => {
      if (!current) return;
      grade(current.id, value);
      setFlash(value);
      // Advance to the next ungraded question (or next question) shortly after.
      window.setTimeout(() => {
        const gradedNow = { ...(progress.graded ?? {}), [current.id]: value };
        const nextUngraded = questions.findIndex((q) => !gradedNow[q.id]);
        if (nextUngraded === -1) {
          markCompleted();
          setIndex(total); // sentinel -> results view
        } else {
          setIndex(nextUngraded);
        }
      }, 480);
    },
    [current, grade, markCompleted, progress.graded, questions, total]
  );

  // Keyboard shortcuts: R reveal, 1/G got, 2/V review, arrows to navigate.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (index >= total) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "r" || e.key === "R") {
        setRevealed(true);
      } else if (e.key === "1" || e.key === "g" || e.key === "G") {
        if (revealed || (current && !current.hasSolution)) handleGrade("got");
      } else if (e.key === "2" || e.key === "v" || e.key === "V") {
        if (revealed || (current && !current.hasSolution)) handleGrade("review");
      } else if (e.key === "ArrowLeft") {
        goTo(index - 1);
      } else if (e.key === "ArrowRight") {
        goTo(index + 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, revealed, current, handleGrade, goTo]);

  const grouped = useMemo(() => {
    const map: Record<string, Question[]> = {};
    for (const q of questions) (map[q.group] ||= []).push(q);
    return map;
  }, [questions]);

  // ---- Results view --------------------------------------------------------
  if (index >= total || (isComplete && resumed && index === total - 1 && progress.completedAt)) {
    // Only show results when truly complete; otherwise fall through to question.
    if (isComplete) {
      return (
        <QuizResults
          bank={bank}
          title={title}
          emoji={emoji}
          got={s.got}
          review={s.review}
          total={total}
          reviewIds={questions.filter((q) => progress.graded[q.id] === "review")}
          onRetry={() => {
            reset();
            setIndex(0);
            setResumed(true);
            setRevealed(false);
          }}
          onJumpTo={(qid) => {
            const i = questions.findIndex((q) => q.id === qid);
            if (i >= 0) {
              setIndex(i);
              setRevealed(true);
            }
          }}
        />
      );
    }
  }

  if (!current) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center text-ink-400">
        No questions found for this topic.
      </div>
    );
  }

  const currentGrade = progress.graded[current.id];
  const answeredThis = !!currentGrade;
  // Mono topic index numeral used as the typographic anchor (no emoji rendered).
  const topicIndex = String(bank.sectionId).padStart(2, "0");

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Quiz header + progress */}
      <header className="mb-8">
        <nav
          className="mb-5 flex items-center gap-2 font-mono text-xs text-ink-400"
          aria-label="Breadcrumb"
        >
          <Link href="/quiz" className="transition-colors duration-150 hover:text-volt-300">
            Quizzes
          </Link>
          <span aria-hidden className="text-ink-600">
            /
          </span>
          <span className="text-ink-300">{title}</span>
        </nav>

        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              aria-hidden
              className="font-mono text-[2.5rem] font-semibold leading-none tracking-tightest text-volt-300"
            >
              {topicIndex}
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-ultra text-ink-500">
                Self-assessment
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink-50 sm:text-3xl">
                {title}
              </h1>
            </div>
          </div>
          <Link
            href={`/learn/${bank.slug}`}
            className="group hidden shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-ink-800/70 px-3.5 py-2 text-xs font-medium text-ink-200 transition duration-200 ease-out-strong hover:-translate-y-0.5 hover:border-white/20 hover:text-ink-50 active:scale-[0.97] sm:inline-flex"
          >
            <span aria-hidden className="transition-transform duration-200 ease-out-strong group-hover:-translate-x-0.5">
              ←
            </span>
            Review lesson
          </Link>
        </div>

        <ProgressBar
          index={index}
          total={total}
          answered={s.answered}
          got={s.got}
          review={s.review}
        />
      </header>

      {/* Question card */}
      <article
        key={current.id}
        className="ring-gradient animate-fade-in relative overflow-hidden rounded-3xl border border-white/5 bg-ink-800/70 p-6 shadow-2xl shadow-black/30 sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-volt-300 px-2.5 py-1 font-mono text-sm font-bold text-ink-950">
              {current.label}
            </span>
            <GroupBadge group={current.group} />
            <StarBadge stars={current.stars} />
          </div>
          <span className="font-mono text-xs text-ink-500">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>

        {/* Screen-reader announcements for grading feedback */}
        <p className="sr-only" role="status" aria-live="polite">
          {flash === "got"
            ? "Marked as got it. Advancing to the next question."
            : flash === "review"
              ? "Marked for review. Advancing to the next question."
              : revealed
                ? "Solution revealed. Grade yourself: got it, or review later."
                : ""}
        </p>

        <div className="text-ink-100">
          <Markdown variant="question">{current.prompt}</Markdown>
        </div>

        {/* Reveal / solution area */}
        <div className="mt-7 border-t border-white/10 pt-6">
          {!revealed ? (
            <div className="flex flex-col items-start gap-4">
              <p className="text-sm text-ink-400">
                Work it out, then check yourself.
                {!current.hasSolution && (
                  <span className="ml-1 italic text-ink-500">
                    (No written solution for this one — self-grade after attempting.)
                  </span>
                )}
              </p>
              <button
                onClick={() => setRevealed(true)}
                className="group inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition duration-200 ease-out-strong hover:-translate-y-0.5 hover:bg-brand-400 active:scale-[0.97]"
              >
                {current.hasSolution ? "Reveal solution" : "Show self-check"}
                <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium">
                  R
                </kbd>
              </button>
            </div>
          ) : (
            <div className="animate-pop">
              {current.hasSolution && current.solution ? (
                <div className="ring-gradient relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-5">
                  <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                    Worked solution
                  </div>
                  <div className="text-ink-100">
                    <Markdown variant="solution">{current.solution}</Markdown>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-ink-850 p-5 text-sm text-ink-300">
                  <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ink-200">
                    Self-check
                  </p>
                  <p className="mt-2 leading-relaxed">
                    This exercise is open-ended (a derivation, proof, or coding task), so there
                    isn&apos;t a single short answer to print. Compare your work against the
                    relevant lesson section and the method shown there, then grade yourself
                    honestly.
                  </p>
                  <Link
                    href={`/learn/${bank.slug}`}
                    className="mt-3 inline-block font-semibold text-volt-300 underline decoration-volt-300/30 underline-offset-4 transition-colors duration-150 hover:decoration-volt-300"
                  >
                    Open the lesson →
                  </Link>
                </div>
              )}

              {/* Self-grade */}
              <div className="mt-6">
                <p className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-400">
                  How did you do?
                </p>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <button
                    onClick={() => handleGrade("got")}
                    className={[
                      "flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition duration-200 ease-out-strong active:scale-[0.97]",
                      flash === "got"
                        ? "border-emerald-400 bg-emerald-400 text-ink-950"
                        : "border-emerald-400/25 bg-emerald-400/10 text-emerald-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:text-emerald-100",
                    ].join(" ")}
                  >
                    ✓ I got it{" "}
                    <kbd
                      className={[
                        "ml-1 rounded px-1.5 py-0.5 font-mono text-[10px]",
                        flash === "got" ? "bg-black/15" : "bg-white/10",
                      ].join(" ")}
                    >
                      1
                    </kbd>
                  </button>
                  <button
                    onClick={() => handleGrade("review")}
                    className={[
                      "flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition duration-200 ease-out-strong active:scale-[0.97]",
                      flash === "review"
                        ? "border-amber-400 bg-amber-400 text-ink-950"
                        : "border-amber-400/25 bg-amber-400/10 text-amber-200 hover:-translate-y-0.5 hover:border-amber-400/60 hover:text-amber-100",
                    ].join(" ")}
                  >
                    ↻ Review later{" "}
                    <kbd
                      className={[
                        "ml-1 rounded px-1.5 py-0.5 font-mono text-[10px]",
                        flash === "review" ? "bg-black/15" : "bg-white/10",
                      ].join(" ")}
                    >
                      2
                    </kbd>
                  </button>
                </div>
                {answeredThis && !flash && (
                  <p className="mt-3 text-xs text-ink-500">
                    Previously marked:{" "}
                    <span
                      className={
                        currentGrade === "got" ? "text-emerald-300" : "text-amber-300"
                      }
                    >
                      {currentGrade === "got" ? "Got it" : "Review later"}
                    </span>{" "}
                    — choose again to change it.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Navigation row */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-ink-200 transition duration-200 ease-out-strong enabled:hover:-translate-y-0.5 enabled:hover:border-white/20 enabled:hover:text-ink-50 enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-30"
        >
          ← Previous
        </button>

        <span className="hidden text-center text-xs text-ink-500 sm:block">
          {s.remaining > 0
            ? `${s.remaining} question${s.remaining === 1 ? "" : "s"} left to attempt`
            : "All attempted — finish to see results"}
        </span>

        <button
          onClick={() => goTo(index + 1)}
          disabled={index >= total - 1}
          className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-ink-200 transition duration-200 ease-out-strong enabled:hover:-translate-y-0.5 enabled:hover:border-white/20 enabled:hover:text-ink-50 enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-30"
        >
          Skip →
        </button>
      </div>

      {/* Keyboard shortcuts hint */}
      <p className="mt-4 hidden items-center justify-center gap-1.5 text-center font-mono text-[11px] text-ink-500 sm:flex">
        <span className="text-ink-600">Shortcuts</span>
        <Kbd>R</Kbd> reveal
        <span className="text-ink-700">·</span>
        <Kbd>1</Kbd> got it
        <span className="text-ink-700">·</span>
        <Kbd>2</Kbd> review
        <span className="text-ink-700">·</span>
        <Kbd>←</Kbd>
        <Kbd>→</Kbd> navigate
      </p>

      {/* Question map */}
      <QuestionMap
        grouped={grouped}
        questions={questions}
        currentId={current.id}
        graded={progress.graded}
        onJump={(qid) => {
          const i = questions.findIndex((q) => q.id === qid);
          if (i >= 0) goTo(i);
        }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-ink-300">
      {children}
    </kbd>
  );
}

// ---------------------------------------------------------------------------
function ProgressBar({
  index,
  total,
  answered,
  got,
  review,
}: {
  index: number;
  total: number;
  answered: number;
  got: number;
  review: number;
}) {
  const pct = Math.round((answered / total) * 100);
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between font-mono text-xs text-ink-400">
        <span>
          {answered}/{total} attempted <span className="text-ink-600">({pct}%)</span>
        </span>
        <span>
          <span className="text-emerald-300">{got} got</span>{" "}
          <span className="text-ink-700">·</span>{" "}
          <span className="text-amber-300">{review} to review</span>
        </span>
      </div>
      <div className="mt-2 flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-ink-700">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={[
              "h-full flex-1 transition-colors duration-300",
              i === index
                ? "bg-volt-300 shadow-[0_0_10px_rgba(205,242,80,0.7)]"
                : i < index
                  ? "bg-brand-500"
                  : "bg-ink-600",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function QuestionMap({
  grouped,
  questions,
  currentId,
  graded,
  onJump,
}: {
  grouped: Record<string, Question[]>;
  questions: Question[];
  currentId: string;
  graded: Record<string, Grade>;
  onJump: (qid: string) => void;
}) {
  const order: { key: string; label: string }[] = [
    { key: "conceptual", label: "Conceptual" },
    { key: "paper", label: "Pencil & Paper" },
    { key: "applied", label: "Applied ML" },
    { key: "coding", label: "Coding" },
  ];

  return (
    <details className="group mt-10 overflow-hidden rounded-2xl border border-white/5 bg-ink-800/60 p-4">
      <summary className="flex cursor-pointer select-none items-center justify-between text-sm font-semibold text-ink-100 marker:content-none">
        <span>Question map</span>
        <span className="font-mono text-xs font-normal text-ink-400">
          {Object.keys(graded).length}/{questions.length} attempted
          <span className="ml-2 inline-block text-ink-500 transition-transform group-open:rotate-180">
            ⌄
          </span>
        </span>
      </summary>
      <div className="mt-5 space-y-5">
        {order
          .filter((o) => grouped[o.key]?.length)
          .map((o) => (
            <div key={o.key}>
              <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-widest text-ink-500">
                {o.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {grouped[o.key].map((q) => {
                  const g = graded[q.id];
                  const isCurrent = q.id === currentId;
                  return (
                    <button
                      key={q.id}
                      onClick={() => onJump(q.id)}
                      title={`${q.label}${g ? ` — ${g === "got" ? "got it" : "review"}` : ""}`}
                      className={[
                        "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ring-1 transition duration-200 ease-out-strong active:scale-95",
                        isCurrent
                          ? "bg-volt-300 text-ink-950 ring-volt-300"
                          : g === "got"
                            ? "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25 hover:ring-emerald-400/50"
                            : g === "review"
                              ? "bg-amber-400/10 text-amber-300 ring-amber-400/25 hover:ring-amber-400/50"
                              : "bg-white/[0.03] text-ink-400 ring-white/10 hover:text-ink-200 hover:ring-white/25",
                      ].join(" ")}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </details>
  );
}

// ---------------------------------------------------------------------------
function QuizResults({
  bank,
  title,
  emoji,
  got,
  review,
  total,
  reviewIds,
  onRetry,
  onJumpTo,
}: {
  bank: Bank;
  title: string;
  emoji: string;
  got: number;
  review: number;
  total: number;
  reviewIds: Question[];
  onRetry: () => void;
  onJumpTo: (qid: string) => void;
}) {
  const pct = Math.round((got / total) * 100);
  const allGot = review === 0;
  // emoji prop preserved in signature (data contract); rendered as mono index, not glyph.
  void emoji;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="ring-gradient bg-grain animate-pop relative overflow-hidden rounded-[1.75rem] border border-white/5 bg-ink-800/70 p-8 text-center shadow-2xl shadow-black/40 sm:p-12">
        <div className="bg-aurora animate-aurora pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative z-10">
          <p className="font-mono text-[11px] uppercase tracking-ultra text-ink-400">
            {allGot ? "Mastered" : "Quiz complete"}
          </p>

          {/* Big mastery numeral — the celebratory anchor (no emoji). */}
          <div className="mt-4 flex items-baseline justify-center gap-1">
            <span className="font-display text-[clamp(3.5rem,14vw,6rem)] font-semibold leading-none tracking-tightest text-volt-300 text-glow">
              {pct}
            </span>
            <span className="font-mono text-2xl font-medium text-ink-400">%</span>
          </div>
          <p className="mt-2 font-mono text-xs uppercase tracking-widest text-ink-500">
            Self-rated mastery
          </p>

          <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight text-ink-50">
            {title} — complete
          </h1>
          <p className="mt-2 text-sm text-ink-400">
            You worked through all {total} questions for {title}.
          </p>

          {/* Score stats */}
          <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-3">
            <Stat value={total} label="Attempted" tone="ink" />
            <Stat value={got} label="Got it" tone="emerald" />
            <Stat value={review} label="To review" tone="amber" />
          </div>

          {/* Mastery bar */}
          <div className="mx-auto mt-7 max-w-xs">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-volt-300 shadow-[0_0_12px_rgba(205,242,80,0.5)] transition-[width] duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <p className="mx-auto mt-7 max-w-md text-sm text-ink-300">
            {allGot
              ? "Outstanding — you’ve got every question down. Time for the next topic."
              : `You flagged ${review} question${review === 1 ? "" : "s"} to revisit. Jump back into ${review === 1 ? "it" : "them"} below, or retake the whole set.`}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={onRetry}
              className="rounded-xl border border-white/10 bg-ink-800/70 px-5 py-2.5 text-sm font-semibold text-ink-100 transition duration-200 ease-out-strong hover:-translate-y-0.5 hover:border-white/20 hover:text-ink-50 active:scale-[0.97]"
            >
              ↻ Retake quiz
            </button>
            <Link
              href="/quiz"
              className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition duration-200 ease-out-strong hover:-translate-y-0.5 hover:bg-brand-400 active:scale-[0.97]"
            >
              Next topic →
            </Link>
          </div>
        </div>
      </div>

      {/* Review list */}
      {reviewIds.length > 0 && (
        <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
            Questions to review ({reviewIds.length})
          </h2>
          <ul className="mt-4 space-y-2">
            {reviewIds.map((q) => (
              <li key={q.id}>
                <button
                  onClick={() => onJumpTo(q.id)}
                  className="group flex w-full items-center gap-2.5 rounded-xl bg-ink-800/60 px-3.5 py-2.5 text-left text-sm ring-1 ring-white/10 transition duration-200 ease-out-strong hover:-translate-y-0.5 hover:ring-amber-400/40 active:scale-[0.97]"
                >
                  <span className="rounded bg-amber-400/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                    {q.label}
                  </span>
                  <span className="line-clamp-1 flex-1 text-ink-300">
                    {q.prompt.replace(/[$`*#>\\]/g, "").slice(0, 80)}…
                  </span>
                  <span className="shrink-0 font-mono text-xs font-semibold text-amber-300 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5">
                    Revisit →
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Stat({
  value,
  label,
  tone,
}: {
  value: number;
  label: string;
  tone: "ink" | "emerald" | "amber";
}) {
  const tones = {
    ink: "bg-white/[0.03] text-ink-100 ring-white/10",
    emerald: "bg-emerald-400/[0.07] text-emerald-300 ring-emerald-400/20",
    amber: "bg-amber-400/[0.07] text-amber-300 ring-amber-400/20",
  };
  return (
    <div className={`rounded-2xl p-4 ring-1 ${tones[tone]}`}>
      <div className="font-display text-3xl font-bold leading-none">{value}</div>
      <div className="mt-1.5 font-mono text-[11px] uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );
}
