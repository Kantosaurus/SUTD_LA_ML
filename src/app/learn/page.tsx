import type { Metadata } from "next";
import Link from "next/link";
import { getManifest, totalQuestions } from "@/content";
import { TopicCard } from "@/components/TopicCard";
import { Reveal } from "@/components/motion/Reveal";
import { LearnIndexAccordion } from "@/components/LearnIndexAccordion";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Work through the seven linear-algebra topics that power machine learning — each a focused lesson with math and runnable code.",
};

export default function LearnIndexPage() {
  const topics = getManifest();

  return (
    <div className="relative overflow-x-hidden">
      {/* ───────────────────────── ATTENTION · Editorial Split hero ───────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/5 bg-ink-950">
        <div aria-hidden className="bg-aurora animate-aurora pointer-events-none absolute inset-0 opacity-50" />
        <div aria-hidden className="bg-grain pointer-events-none absolute inset-0" />

        <div className="relative mx-auto grid max-w-6xl gap-16 px-4 py-28 sm:px-6 md:py-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* Left — display H1 + lede */}
          <Reveal as="div" className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-400">
              Seven lessons &middot; First principles
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-semibold leading-[1.05] tracking-tightest text-ink-50">
              Read linear algebra the way it was meant to be read.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-200">
              Vectors to PCA across seven self-contained chapters — intuition first, then crisp
              math, then runnable code. Read a topic, run it, then prove it on all{" "}
              <span className="font-mono text-volt-300">{totalQuestions}</span> exercises.
            </p>
          </Reveal>

          {/* Right — indexed editorial topic list (real nav links, no badges) */}
          <Reveal as="nav" delay={0.1} stagger aria-label="Lessons index" className="flex flex-col self-center">
            {topics.map((t) => {
              const idx = String(t.id).padStart(2, "0");
              return (
                <Link
                  key={t.slug}
                  href={`/learn/${t.slug}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 border-t border-white/10 py-4 transition-colors duration-150 last:border-b hover:border-volt-300/40"
                >
                  <span className="font-mono text-sm tabular-nums text-ink-500 transition-colors group-hover:text-volt-300">
                    {idx}
                  </span>
                  <span className="font-display text-base font-medium text-ink-100 transition-colors group-hover:text-ink-50 sm:text-lg">
                    {t.title}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wide text-ink-500">
                    {t.time}
                  </span>
                </Link>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* ───────────────────────── INTEREST · the 7 topic cards ───────────────────────── */}
      <section className="relative mx-auto max-w-6xl px-4 py-28 sm:px-6 md:py-40">
        <Reveal as="div" className="max-w-2xl">
          <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-tight text-ink-50">
            The full sequence, in order.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-300">
            Follow it from the top, or drop into whichever idea you need next. Progress is saved on
            this device, so every chapter remembers where you left off.
          </p>
        </Reveal>

        <Reveal
          as="ol"
          stagger
          className="mt-14 grid grid-flow-dense gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {topics.map((t) => (
            <li key={t.slug}>
              <TopicCard entry={t} cta="learn" />
            </li>
          ))}
        </Reveal>
      </section>

      {/* ───────────────────────── DESIRE · horizontal accordion ───────────────────────── */}
      <section className="relative overflow-hidden border-y border-white/5 bg-ink-900 py-28 md:py-40">
        <div aria-hidden className="bg-matrix pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal as="div" className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-400">
              The atlas
            </p>
            <h2 className="mt-5 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.1] tracking-tight text-ink-50">
              One field of study, seven ways of seeing it.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-300">
              Hover a slice to open the chapter it belongs to — and trace how each piece of linear
              algebra threads back into a real machine-learning method.
            </p>
          </Reveal>

          <div className="mt-14">
            <LearnIndexAccordion topics={topics} />
          </div>
        </div>
      </section>

      {/* ───────────────────────── ACTION · premium CTA -> /quiz ───────────────────────── */}
      <section className="relative mx-auto max-w-6xl px-4 py-28 sm:px-6 md:py-40">
        <Reveal as="div">
          <div className="ring-gradient relative overflow-hidden rounded-3xl border border-white/10 bg-ink-850 p-10 sm:p-14">
            <div aria-hidden className="bg-grain pointer-events-none absolute inset-0" />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"
            />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-400">
                  When you are ready
                </p>
                <h2 className="mt-5 font-display text-[clamp(1.875rem,3.6vw,2.75rem)] font-semibold leading-[1.08] tracking-tight text-ink-50">
                  Put the theory under pressure.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-200">
                  Every quiz walks you through each exercise for a topic, one at a time, with worked
                  solutions and instant self-grading across all {totalQuestions} questions.
                </p>
              </div>
              <Link
                href="/quiz"
                className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-volt-300 px-7 py-3.5 text-sm font-semibold text-ink-950 transition duration-200 ease-out-strong hover:bg-volt-200 active:scale-[0.97]"
              >
                Go to the quizzes
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
