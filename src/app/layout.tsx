import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { NavBar } from "@/components/NavBar";
import { course, totalQuestions, getManifest } from "@/content";

const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Linear Algebra for Machine Learning",
    template: "%s / LinAlg for ML",
  },
  description:
    "Learn the linear algebra behind machine learning, then test yourself with self-assessment quizzes — one per topic, with worked solutions and instant feedback.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const topics = getManifest();
  const first = topics[0]?.slug ?? "vectors-as-data";

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden bg-ink-900 font-sans">
        <NavBar />
        <main className="flex-1">{children}</main>

        {/* Closing CTA band — the page's final, high-contrast call to action. */}
        <section className="bg-grain relative overflow-hidden border-t border-white/5 bg-ink-950">
          <div className="bg-aurora animate-aurora pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative mx-auto max-w-6xl px-6 py-28 text-center sm:py-36">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
              Begin anywhere
            </p>
            <h2 className="mx-auto mt-6 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tightest text-ink-50 sm:text-6xl">
              Start with vectors.
              <br className="hidden sm:block" /> Finish reading PCA like prose.
            </h2>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={`/learn/${first}`}
                className="rounded-full bg-volt-300 px-8 py-3.5 text-sm font-semibold text-ink-950 transition duration-200 ease-out-strong hover:bg-volt-200 active:scale-[0.97]"
              >
                Start the course
              </Link>
              <Link
                href="/quiz"
                className="rounded-full border border-white/15 bg-white/5 px-8 py-3.5 text-sm font-semibold text-ink-100 backdrop-blur transition duration-200 ease-out-strong hover:border-white/30 hover:bg-white/10 active:scale-[0.97]"
              >
                Browse {totalQuestions} questions
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 bg-ink-900">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-display text-lg font-bold text-white">
                    &sum;
                  </span>
                  <span className="font-display text-base font-semibold text-ink-50">
                    {course.title}
                  </span>
                </div>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-300">
                  Seven topics, {totalQuestions} self-assessment questions, worked solutions, and
                  crisp KaTeX math — the exact linear algebra behind perceptrons, SVMs, least
                  squares, GMMs, and PCA.
                </p>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">
                  Navigate
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {[
                    { href: "/", label: "Home" },
                    { href: "/learn", label: "Lessons" },
                    { href: "/quiz", label: "Quizzes" },
                  ].map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-ink-200 transition-colors duration-150 hover:text-volt-300">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">
                  References
                </p>
                <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-400">
                  {course.references.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-2 border-t border-white/5 pt-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
              <p>Built with Next.js, React, Tailwind CSS, GSAP &amp; KaTeX.</p>
              <p>Content parsed from the course README and exercise sheets.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
