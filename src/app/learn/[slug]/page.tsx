import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLessonBySlug, getEntryBySlug, allSlugs, neighbours } from "@/content";
import { Markdown } from "@/components/Markdown";
import { Reveal } from "@/components/motion/Reveal";
import { LessonHeaderArt } from "@/components/LessonHeaderArt";

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const lesson = getLessonBySlug(params.slug);
  if (!lesson) return { title: "Lesson not found" };
  return {
    title: lesson.title,
    description: `Learn ${lesson.title} — ${lesson.covers}.`,
  };
}

export default function LessonPage({ params }: { params: { slug: string } }) {
  const lesson = getLessonBySlug(params.slug);
  const entry = getEntryBySlug(params.slug);
  if (!lesson || !entry) notFound();

  const { prev, next } = neighbours(params.slug);
  const idx = String(lesson.id).padStart(2, "0");

  return (
    <div className="overflow-x-hidden">
      {/* ATTENTION — Artistic Asymmetry topic header */}
      <header className="relative isolate overflow-hidden border-b border-white/5 bg-ink-950">
        {/* Ambient layers */}
        <div aria-hidden className="absolute inset-0 bg-aurora animate-aurora opacity-60" />
        <div aria-hidden className="absolute inset-0 bg-grain" />
        {/* Filtered picsum side art with scale + fade (decorative, chrome only) */}
        <LessonHeaderArt seed={lesson.slug} />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <nav
            className="flex items-center gap-2 font-mono text-xs tracking-wide text-ink-400"
            aria-label="Breadcrumb"
          >
            <Link href="/learn" className="transition-colors duration-150 hover:text-ink-100">
              Learn
            </Link>
            <span aria-hidden className="text-ink-600">
              /
            </span>
            <span className="text-ink-200">Topic {lesson.id}</span>
          </nav>

          <Reveal
            stagger
            className="mt-10 grid items-start gap-x-8 gap-y-6 lg:grid-cols-12"
          >
            {/* Oversized typographic index numeral — the visual anchor */}
            <div className="lg:col-span-3">
              <span className="block font-mono text-7xl font-semibold leading-none tracking-tightest text-volt-300 sm:text-8xl">
                {idx}
              </span>
              <span className="mt-3 block font-mono text-xs uppercase tracking-[0.2em] text-ink-500">
                Lesson
              </span>
            </div>

            {/* Title + meta */}
            <div className="lg:col-span-9">
              <h1 className="max-w-2xl text-balance font-display font-semibold tracking-tightest text-ink-50 leading-[1.05] text-[clamp(2.5rem,5.5vw,4.25rem)]">
                {lesson.title}
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-wide text-ink-300">
                <span>{lesson.time} read</span>
                <span aria-hidden className="text-ink-600">
                  /
                </span>
                <span>{entry.questionCount} practice questions</span>
              </div>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-300">
                <span className="font-medium text-ink-100">Used in</span>{" "}
                <span className="text-ink-200">{lesson.covers}</span>
              </p>
            </div>
          </Reveal>
        </div>
      </header>

      {/* INTEREST — readable prose column + slim sticky aside on lg+ */}
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28 lg:grid lg:grid-cols-12 lg:gap-12">
        {/* Body: calm, focused, NO scroll animation on the prose */}
        <article className="lg:col-span-8">
          <div className="max-w-3xl">
            <Markdown variant="lesson">{lesson.markdown}</Markdown>

            {/* DESIRE — premium "Test yourself" CTA */}
            <Reveal y={20}>
              <div className="ring-gradient relative mt-16 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70 p-8">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-brand-500/20 blur-3xl"
                />
                <div className="relative">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-volt-300">
                    Practice
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink-50">
                    Test yourself on {lesson.title}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-300">
                    Work through all {entry.questionCount} exercises with instant feedback and
                    worked solutions. You&apos;ll progress through every question, one at a time.
                  </p>
                  <Link
                    href={`/quiz/${lesson.slug}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(91,111,255,0.9)] transition duration-200 ease-out-strong hover:bg-brand-400 active:scale-[0.97]"
                  >
                    Start the quiz
                    <span aria-hidden>&rarr;</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </article>

        {/* Slim sticky aside — degrades gracefully (hidden below lg) */}
        <aside className="hidden lg:col-span-4 lg:block" aria-label="Lesson summary">
          <div className="sticky top-28">
            <div className="ring-gradient rounded-2xl border border-white/[0.07] bg-ink-800/60 p-6">
              <span className="font-mono text-4xl font-semibold tabular-nums leading-none tracking-tightest text-ink-600">
                {idx}
              </span>
              <h2 className="mt-4 font-display text-base font-semibold leading-snug tracking-tight text-ink-50">
                {lesson.title}
              </h2>

              <dl className="mt-5 space-y-3 border-t border-white/5 pt-5 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <dt className="uppercase tracking-wide text-ink-400">Read</dt>
                  <dd className="text-ink-100">{lesson.time}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="uppercase tracking-wide text-ink-400">Questions</dt>
                  <dd className="text-ink-100">{entry.questionCount}</dd>
                </div>
                {entry.solutionCount > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="uppercase tracking-wide text-ink-400">Worked</dt>
                    <dd className="text-ink-100">{entry.solutionCount}</dd>
                  </div>
                )}
              </dl>

              <Link
                href={`/quiz/${lesson.slug}`}
                className="mt-6 flex items-center justify-center rounded-full bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition duration-200 ease-out-strong hover:bg-brand-400 active:scale-[0.97]"
              >
                Practice now
              </Link>
            </div>

            <Link
              href="/learn"
              className="mt-3 flex items-center justify-center rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-ink-200 transition duration-200 ease-out-strong hover:border-white/25 hover:bg-white/5 active:scale-[0.97]"
            >
              All lessons
            </Link>
          </div>
        </aside>
      </div>

      {/* ACTION — prev / next premium dark cards */}
      <Reveal
        as="nav"
        stagger
        className="mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:grid-cols-2 sm:px-6 md:pb-32"
        aria-label="Lesson navigation"
      >
        {prev ? (
          <Link
            href={`/learn/${prev.slug}`}
            className="group ring-gradient relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800/70 p-6 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800 active:scale-[0.97]"
          >
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink-500">
              &larr; Previous
            </span>
            <span className="mt-2 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums text-ink-600 transition-colors duration-200 group-hover:text-volt-300">
                {String(prev.id).padStart(2, "0")}
              </span>
              <span className="font-display text-lg font-semibold leading-snug tracking-tight text-ink-100 transition-colors group-hover:text-ink-50">
                {prev.title}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href="/learn"
            className="group ring-gradient relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800/70 p-6 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800 active:scale-[0.97]"
          >
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink-500">
              &larr; Overview
            </span>
            <span className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink-100 transition-colors group-hover:text-ink-50">
              Back to all lessons
            </span>
          </Link>
        )}

        {next ? (
          <Link
            href={`/learn/${next.slug}`}
            className="group ring-gradient relative flex flex-col items-end overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800/70 p-6 text-right transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800 active:scale-[0.97]"
          >
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink-500">
              Next &rarr;
            </span>
            <span className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-lg font-semibold leading-snug tracking-tight text-ink-100 transition-colors group-hover:text-ink-50">
                {next.title}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums text-ink-600 transition-colors duration-200 group-hover:text-volt-300">
                {String(next.id).padStart(2, "0")}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            href={`/quiz/${lesson.slug}`}
            className="group ring-gradient relative flex flex-col items-end overflow-hidden rounded-2xl border border-volt-300/20 bg-ink-800/70 p-6 text-right transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-volt-300/40 hover:bg-ink-800 active:scale-[0.97]"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-volt-300/10 blur-3xl"
            />
            <span className="relative font-mono text-xs uppercase tracking-[0.2em] text-volt-300">
              You finished the lessons &rarr;
            </span>
            <span className="relative mt-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink-50">
              Take the final quiz
            </span>
          </Link>
        )}
      </Reveal>
    </div>
  );
}
