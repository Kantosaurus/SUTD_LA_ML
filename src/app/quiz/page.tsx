import type { Metadata } from "next";
import Link from "next/link";
import { getManifest, totalQuestions } from "@/content";
import { TopicCard } from "@/components/TopicCard";
import { ResetAllProgress } from "@/components/ResetAllProgress";
import { Reveal } from "@/components/motion/Reveal";
import { Marquee } from "@/components/motion/Marquee";
import { QuizIndexHowItWorks } from "@/components/QuizIndexHowItWorks";

export const metadata: Metadata = {
  title: "Quizzes",
  description:
    "Self-assessment quizzes — one per topic. Work each question, reveal the worked solution, and grade yourself. Exhaust the full exercise set for each topic.",
};

const STEPS = [
  {
    n: "1",
    t: "Read & attempt",
    d: "Sit with the problem first. Work it on paper or in code before you look anywhere else — the struggle is where the learning lives.",
    feature: true,
  },
  {
    n: "2",
    t: "Reveal",
    d: "Open the worked solution and check your reasoning, not just your answer.",
    feature: false,
  },
  {
    n: "3",
    t: "Self-grade",
    d: "Mark it ‘got it’ or ‘review’. Instant, honest feedback.",
    feature: false,
  },
  {
    n: "4",
    t: "Exhaust the set",
    d: "Keep going until every question in the topic is behind you. The quiz is done only when the set is.",
    feature: true,
  },
] as const;

const GROUPS = [
  "Conceptual",
  "Pencil & Paper",
  "Applied ML",
  "Coding",
  "1 to 4 stars",
  "Worked solutions",
] as const;

export default function QuizIndexPage() {
  const topics = getManifest();

  return (
    <div className="overflow-x-hidden">
      {/* ATTENTION — Cinematic Center hero */}
      <section className="relative isolate overflow-hidden border-b border-white/5 bg-ink-950">
        <div aria-hidden className="absolute inset-0 -z-10">
          <img
            src="https://picsum.photos/seed/graphpaper/1600/1000"
            alt=""
            aria-hidden
            className="h-full w-full object-cover opacity-[0.18] grayscale contrast-125 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(91,111,255,0.18),transparent_60%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/40 via-ink-950/70 to-ink-950" />
        </div>
        <div aria-hidden className="bg-grain pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden className="bg-matrix pointer-events-none absolute inset-0 -z-10 opacity-[0.4]" />

        <div className="mx-auto max-w-6xl px-4 py-28 text-center sm:px-6 md:py-40">
          <Reveal className="mx-auto max-w-5xl">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-volt-300">
              Self-assessment
            </p>
            <h1 className="mx-auto mt-6 max-w-5xl text-balance font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[1.05] tracking-tightest text-ink-50">
              Practice until the maths is{" "}
              <span className="text-volt-300 text-glow">muscle memory</span>.
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ink-300">
              One quiz per topic. Work every exercise, reveal the worked solution, and grade
              yourself honestly — the only way the linear algebra behind ML becomes second nature.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="#topics"
                className="rounded-full bg-brand-500 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(91,111,255,0.9)] transition duration-200 ease-out-strong hover:bg-brand-400 active:scale-[0.97]"
              >
                Choose a topic
              </Link>
              <Link
                href={`/quiz/${topics[0].slug}`}
                className="rounded-full border border-white/15 px-7 py-3 text-sm font-semibold text-ink-100 transition duration-200 ease-out-strong hover:border-white/30 hover:bg-white/5 active:scale-[0.97]"
              >
                Start the first set
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* INTEREST — gapless bento of the 4-step flow */}
      <section className="mx-auto max-w-6xl px-4 py-28 sm:px-6 md:py-40">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink-50">
            How a quiz works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-300">
            Four moves, repeated for every question. Simple on paper — relentless in practice.
          </p>
        </Reveal>

        <Reveal
          stagger
          className="mt-14 grid auto-rows-[minmax(11rem,auto)] grid-flow-dense grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-4"
        >
          {STEPS.map((s) => (
            <article
              key={s.n}
              className={`group relative flex flex-col justify-between bg-ink-900 p-7 transition-colors duration-200 hover:bg-ink-850 ${
                s.feature ? "md:col-span-2 md:row-span-2" : "md:col-span-1"
              }`}
            >
              <span
                aria-hidden
                className={`font-mono font-semibold leading-none tracking-tightest text-ink-700 transition-colors duration-200 group-hover:text-volt-300 ${
                  s.feature ? "text-7xl md:text-8xl" : "text-5xl"
                }`}
              >
                {s.n}
              </span>
              <div className="mt-8">
                <h3
                  className={`font-display font-semibold tracking-tight text-ink-50 ${
                    s.feature ? "text-2xl" : "text-lg"
                  }`}
                >
                  {s.t}
                </h3>
                <p
                  className={`mt-2 leading-relaxed text-ink-300 ${
                    s.feature ? "max-w-md text-base" : "text-sm"
                  }`}
                >
                  {s.d}
                </p>
              </div>
            </article>
          ))}
        </Reveal>

        {/* Marquee of the four question groups + tiers */}
        <div className="mt-16">
          <Marquee className="py-2" duration="46s">
            {GROUPS.map((g) => (
              <span key={g} className="flex items-center" aria-hidden>
                <span className="px-8 font-display text-2xl font-medium tracking-tight text-ink-400 sm:text-3xl">
                  {g}
                </span>
                <span className="text-volt-300/70">/</span>
              </span>
            ))}
          </Marquee>
          <p className="sr-only">
            Every topic mixes Conceptual, Pencil &amp; Paper, Applied ML and Coding questions, rated
            one to four stars, many with full worked solutions.
          </p>
        </div>
      </section>

      {/* DESIRE — pinned/scrub editorial beat */}
      <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-6 md:pb-40">
        <QuizIndexHowItWorks />
      </section>

      {/* ACTION — topic grid */}
      <section id="topics" className="mx-auto max-w-6xl px-4 pb-28 sm:px-6 md:pb-40">
        <div className="flex flex-col gap-4 border-t border-white/10 pt-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink-50">
              Choose a topic
            </h2>
            <p className="mt-3 text-base text-ink-300">
              <span className="font-mono text-volt-300">{totalQuestions}</span> questions across the
              seven topics — pick where to begin.
            </p>
          </div>
          <ResetAllProgress />
        </div>

        <Reveal
          as="ol"
          stagger
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {topics.map((t) => (
            <li key={t.slug}>
              <TopicCard entry={t} cta="quiz" />
            </li>
          ))}
        </Reveal>
      </section>
    </div>
  );
}
