"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/components/motion/gsap";
import { ScrubText } from "@/components/motion/ScrubText";

type ShowcaseTopic = {
  id: number;
  slug: string;
  title: string;
  covers: string;
  time: string;
  questionCount: number;
};

/**
 * Desire beat. A pinned editorial title on the left while the seven topics
 * stack and settle on the right as the reader scrolls, followed by a scrubbed
 * sentence about the arc from raw vectors to PCA. Reduced-motion safe: when
 * motion is off the cards simply render as a clean vertical list (no pin, no
 * pre-hide), and ScrubText guards itself.
 */
export function HomeShowcase({ topics }: { topics: ShowcaseTopic[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
      const pinEl = el.querySelector<HTMLElement>("[data-pin]");
      if (!cards.length || !pinEl) return;

      // Pin the chapter title while the stack of topics scrolls past it.
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        pin: pinEl,
        pinSpacing: false,
      });

      // Each card rises + fades + un-tilts into place on its own scrub window.
      cards.forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 64,
          rotateX: -8,
          scale: 0.96,
          transformOrigin: "center top",
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 92%",
            end: "top 58%",
            scrub: true,
          },
        });
      });

      // Index counter that climbs as the stack advances.
      const counter = el.querySelector<HTMLElement>("[data-counter]");
      if (counter) {
        gsap.to(counter, {
          innerText: topics.length,
          snap: { innerText: 1 },
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom 70%",
            scrub: true,
          },
        });
      }
    },
    { scope: root, dependencies: [topics.length] }
  );

  return (
    <div ref={root} className="relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      {/* Pinned chapter title */}
      <div data-pin className="lg:h-screen lg:py-[16vh]">
        <p className="font-mono text-xs uppercase tracking-[0.32em] text-volt-300">
          The arc of the course
        </p>
        <h2 className="mt-6 max-w-md font-display text-4xl font-semibold leading-[1.05] tracking-tightest text-ink-50 sm:text-5xl">
          Seven movements, one continuous idea.
        </h2>
        <p className="mt-6 max-w-sm text-base leading-relaxed text-ink-300">
          Every topic is a beat in the same melody — geometry becoming
          optimisation becoming structure. Scroll to watch them stack into the
          path from a single vector to a full principal-component basis.
        </p>
        <p className="mt-10 font-mono text-sm text-ink-400">
          <span data-counter className="text-glow text-3xl font-semibold tabular-nums text-volt-300">
            0
          </span>
          <span className="ml-2 align-middle text-ink-500">/ {topics.length} topics</span>
        </p>
      </div>

      {/* Stacking topic cards */}
      <div className="flex flex-col gap-5 [perspective:1200px]">
        {topics.map((t) => {
          const idx = String(t.id).padStart(2, "0");
          return (
            <Link
              key={t.slug}
              href={`/learn/${t.slug}`}
              data-stack-card
              className="group ring-gradient relative flex items-center gap-5 overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800/70 p-5 transition duration-200 ease-out-strong hover:border-brand-500/40 hover:bg-ink-800 active:scale-[0.97] sm:p-6"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-brand-500/20 opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="relative font-mono text-3xl font-semibold tabular-nums tracking-tight text-ink-600 transition-colors duration-200 group-hover:text-volt-300 sm:text-4xl">
                {idx}
              </span>
              <div className="relative min-w-0 flex-1">
                <h3 className="truncate font-display text-lg font-semibold tracking-tight text-ink-50 sm:text-xl">
                  {t.title}
                </h3>
                <p className="mt-1 truncate text-sm text-ink-300">{t.covers}</p>
              </div>
              <div className="relative hidden shrink-0 text-right font-mono text-[11px] uppercase tracking-wide text-ink-400 sm:block">
                <span className="block text-ink-200">{t.time}</span>
                <span>{t.questionCount} questions</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Scrubbed journey statement spanning the full width below the stack */}
      <div className="lg:col-span-2">
        <ScrubText
          text="From a single vector of features to the eigenbasis that explains your data — every quiz pulls one more idea into focus until the whole picture resolves."
          className="mx-auto max-w-4xl text-center font-display text-2xl font-medium leading-snug tracking-tight text-ink-100 sm:text-3xl"
        />
      </div>
    </div>
  );
}
