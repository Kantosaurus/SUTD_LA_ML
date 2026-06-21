import Link from "next/link";
import { getManifest, course, totalQuestions } from "@/content";
import { TopicCard } from "@/components/TopicCard";
import { Reveal } from "@/components/motion/Reveal";
import { Marquee } from "@/components/motion/Marquee";
import { HomeShowcase } from "@/components/HomeShowcase";

const ALGORITHMS = [
  "Perceptron",
  "SVM",
  "K-Means",
  "Linear Regression",
  "GMM",
  "PCA",
  "Naive Bayes",
  "Neural Nets",
];

export default function HomePage() {
  const topics = getManifest();
  const sections = topics.length;
  const first = topics[0].slug;

  const stats = [
    { k: String(sections), v: "Core topics" },
    { k: String(totalQuestions), v: "Practice questions" },
    { k: "100%", v: "Self-paced" },
  ];

  const showcaseTopics = topics.map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    covers: t.covers,
    time: t.time,
    questionCount: t.questionCount,
  }));

  return (
    <div className="overflow-x-hidden">
      {/* ATTENTION — cinematic-center hero */}
      <section className="relative isolate flex min-h-[88vh] items-center overflow-hidden border-b border-white/5">
        {/* Full-bleed art-directed background */}
        <img
          src="https://picsum.photos/seed/vectorfield/1600/1000"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80 grayscale contrast-125 [mix-blend-mode:luminosity]"
        />
        {/* Dark radial wash so the type reads as the subject */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_8%,transparent,rgba(8,9,14,0.55)_45%,rgba(8,9,14,0.96))]"
        />
        <div className="bg-aurora animate-aurora pointer-events-none absolute inset-0 opacity-40" />
        <div className="bg-grain pointer-events-none absolute inset-0" />

        <div className="relative mx-auto w-full max-w-6xl px-6 py-28 md:py-40">
          <Reveal className="max-w-5xl">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
              {course.title}
            </p>
            <h1 className="mt-7 max-w-5xl text-balance font-display font-semibold tracking-tightest text-ink-50 leading-[1.05] text-[clamp(2.75rem,6vw,5rem)]">
              The linear algebra machine learning is{" "}
              <span className="text-volt-300">actually</span> built on.
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-200">
              The exact toolkit behind Perceptrons, SVMs, K-Means, Linear
              Regression, GMMs and PCA — taught from first principles, then tested
              with self-assessment quizzes that walk you through every exercise,
              one at a time, with worked solutions and instant feedback.
            </p>

            <div className="mt-11 flex flex-wrap items-center gap-4">
              <Link
                href={`/learn/${first}`}
                className="rounded-full bg-volt-300 px-8 py-3.5 text-sm font-semibold text-ink-950 transition duration-200 ease-out-strong hover:bg-volt-200 active:scale-[0.97]"
              >
                Start learning
              </Link>
              <Link
                href="/quiz"
                className="glass rounded-full border border-white/15 px-8 py-3.5 text-sm font-semibold text-ink-100 transition duration-200 ease-out-strong hover:border-white/30 hover:bg-white/10 active:scale-[0.97]"
              >
                Jump to quizzes
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Thin metric strip — the stats moved out of the hero */}
      <section className="border-b border-white/5 bg-ink-950">
        <div className="mx-auto max-w-6xl px-6">
          <dl className="grid grid-cols-3 divide-x divide-white/5">
            {stats.map((s) => (
              <div key={s.v} className="px-2 py-8 text-center sm:py-10">
                <dt className="font-mono text-3xl font-semibold tabular-nums text-ink-50 sm:text-4xl">
                  {s.k}
                </dt>
                <dd className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">
                  {s.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* INTEREST — gapless bento */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 md:py-40">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
            How the course works
          </p>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink-50 sm:text-4xl">
            Learn it, prove it, and watch your mastery compound.
          </h2>
        </Reveal>

        <Reveal
          className="mt-14 grid auto-rows-[minmax(0,1fr)] grid-flow-dense grid-cols-2 gap-4 lg:grid-cols-4"
          stagger
        >
          {/* Cell A — big lead beat */}
          <article className="group ring-gradient relative col-span-2 row-span-2 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70 p-8 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800">
            <div
              aria-hidden
              className="bg-matrix pointer-events-none absolute inset-0 opacity-[0.35]"
            />
            <div className="relative">
              <span className="font-mono text-5xl font-semibold tabular-nums tracking-tight text-ink-600 transition-colors duration-200 group-hover:text-volt-300">
                01
              </span>
              <h3 className="mt-8 font-display text-2xl font-semibold tracking-tight text-ink-50">
                Learn the topic
              </h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ink-300">
                Each topic is a focused lesson with intuition, formulas rendered
                in crisp KaTeX math, and runnable JAX / NumPy code that ties the
                maths directly to real machine-learning algorithms.
              </p>
            </div>
            <Link
              href={`/learn/${first}`}
              className="relative mt-8 inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand-200 transition duration-200 ease-out-strong hover:text-volt-300 active:scale-[0.97]"
            >
              Open the first lesson
              <span aria-hidden>&rarr;</span>
            </Link>
          </article>

          {/* Cell B — image cell */}
          <Link
            href="/quiz"
            className="group relative col-span-2 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800 transition duration-200 ease-out-strong active:scale-[0.97]"
          >
            <img
              src="https://picsum.photos/seed/geometry/1600/1000"
              alt=""
              aria-hidden
              className="h-full min-h-[180px] w-full object-cover opacity-80 grayscale contrast-125 [mix-blend-mode:luminosity] transition-transform duration-300 ease-out-strong group-hover:scale-105"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_80%_0%,transparent,rgba(8,9,14,0.85))]"
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-volt-300">
                Self-assessment, built in
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-ink-50">
                One walkthrough quiz per topic
              </p>
            </div>
          </Link>

          {/* Cell C */}
          <article className="group ring-gradient relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70 p-6 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800">
            <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-ink-600 transition-colors duration-200 group-hover:text-volt-300">
              02
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ink-50">
              Self-assess every question
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">
              Work each problem, reveal the worked solution, then grade yourself
              &ldquo;Got it&rdquo; or &ldquo;Review&rdquo; — nothing is skipped.
            </p>
          </article>

          {/* Cell D */}
          <article className="group ring-gradient relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70 p-6 transition duration-200 ease-out-strong hover:-translate-y-1 hover:border-brand-500/40 hover:bg-ink-800">
            <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-ink-600 transition-colors duration-200 group-hover:text-volt-300">
              03
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-ink-50">
              Track your mastery
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-300">
              Progress is saved on this device. See which topics are complete and
              which questions you flagged to revisit — resume any time.
            </p>
          </article>

          {/* Cell E — full-width breadth row, no empty cells */}
          <article className="ring-gradient relative col-span-2 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70 p-8 lg:col-span-4">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-md">
                <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
                  What it powers
                </p>
                <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink-50">
                  One foundation under eight algorithms.
                </h3>
              </div>
              <ul className="grid grid-cols-2 gap-x-8 gap-y-2 font-mono text-sm text-ink-200 sm:grid-cols-4">
                {ALGORITHMS.map((a) => (
                  <li key={a} className="flex items-center gap-2">
                    <span aria-hidden className="text-volt-300">
                      &#8226;
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </Reveal>
      </section>

      {/* Algorithm marquee band */}
      <section className="border-y border-white/5 bg-ink-950 py-12">
        <Marquee duration="48s">
          {ALGORITHMS.map((a) => (
            <span
              key={a}
              className="mx-8 font-display text-4xl font-semibold tracking-tight text-ink-700 transition-colors duration-150 hover:text-ink-100 sm:text-6xl"
            >
              {a}
              <span aria-hidden className="ml-8 text-volt-300/60">
                /
              </span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* DESIRE — pinned stacking showcase + scrub statement */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 md:py-40">
        <HomeShowcase topics={showcaseTopics} />
      </section>

      {/* TOPICS — the 7 cards */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 md:py-40">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
            The syllabus
          </p>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink-50 sm:text-4xl">
            Seven topics. Follow them in order, or jump to whichever you need.
          </h2>
        </Reveal>

        <Reveal
          className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          stagger
        >
          {topics.map((t) => (
            <TopicCard key={t.slug} entry={t} />
          ))}
        </Reveal>
      </section>

      {/* ROADMAP — refined dark editorial table */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 md:py-40">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
            Course roadmap
          </p>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ink-50 sm:text-4xl">
            How each topic maps onto the machine-learning course it supports.
          </h2>
        </Reveal>

        <Reveal className="ring-gradient mt-14 overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-800/70">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-400">
                  <th className="px-6 py-5 font-medium">#</th>
                  <th className="px-6 py-5 font-medium">Topic</th>
                  <th className="px-6 py-5 font-medium">Time</th>
                  <th className="px-6 py-5 font-medium">Where it&apos;s used in ML</th>
                  <th className="px-6 py-5 text-right font-medium">Questions</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t) => (
                  <tr
                    key={t.slug}
                    className="border-b border-white/5 transition-colors duration-150 last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-5 font-mono text-base tabular-nums text-ink-600">
                      {String(t.id).padStart(2, "0")}
                    </td>
                    <td className="px-6 py-5">
                      <Link
                        href={`/learn/${t.slug}`}
                        className="font-display text-base font-semibold text-ink-50 transition-colors duration-150 hover:text-volt-300"
                      >
                        {t.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-6 py-5 font-mono text-xs uppercase tracking-wide text-ink-400">
                      {t.time}
                    </td>
                    <td className="px-6 py-5 text-ink-300">{t.covers}</td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={`/quiz/${t.slug}`}
                        className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-brand-200 transition-colors duration-150 hover:text-volt-300"
                      >
                        {t.questionCount}
                        <span aria-hidden>&rarr;</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
