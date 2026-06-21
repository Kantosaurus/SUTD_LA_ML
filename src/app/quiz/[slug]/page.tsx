import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBankBySlug, getEntryBySlug, allSlugs } from "@/content";
import { QuizEngine } from "@/components/QuizEngine";

export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const entry = getEntryBySlug(params.slug);
  if (!entry) return { title: "Quiz not found" };
  return {
    title: `${entry.title} — Quiz`,
    description: `Self-assessment quiz for ${entry.title}: ${entry.questionCount} questions with worked solutions and instant feedback.`,
  };
}

export default function QuizPage({ params }: { params: { slug: string } }) {
  const bank = getBankBySlug(params.slug);
  const entry = getEntryBySlug(params.slug);
  if (!bank || !entry) notFound();

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-ink-900">
      {/* Ambient backdrop — quiet matrix + aurora wash behind the focused tool. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="bg-matrix absolute inset-0 opacity-[0.35]" />
        <div className="bg-aurora animate-aurora absolute inset-x-0 top-0 h-[40rem] opacity-50" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>
      <div className="relative z-10">
        <QuizEngine bank={bank} title={entry.title} emoji={entry.emoji} />
      </div>
    </main>
  );
}
