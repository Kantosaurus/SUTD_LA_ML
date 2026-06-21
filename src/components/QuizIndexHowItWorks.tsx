"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/components/motion/gsap";
import { ScrubText } from "@/components/motion/ScrubText";

/**
 * Desire beat for the quiz index. A short editorial chapter where the big mono
 * numeral counts 01 -> 04 as the reader scrolls (scrub), while a one-line
 * manifesto lights up word-by-word via ScrubText. Reduced-motion users get the
 * static, fully legible end-state (no pre-hiding).
 */
export function QuizIndexHowItWorks() {
  const scope = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = scope.current;
      const num = numRef.current;
      if (!el || !num || prefersReducedMotion()) return;

      const labels = ["01", "02", "03", "04"];
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=140%",
          scrub: 0.6,
          pin: true,
        },
      });

      labels.forEach((label, i) => {
        if (i === 0) {
          num.textContent = label;
          return;
        }
        tl.to(num, {
          duration: 0.25,
          ease: "power2.inOut",
          yPercent: -14,
          opacity: 0,
          onComplete: () => (num.textContent = label),
          onReverseComplete: () => (num.textContent = labels[i - 1]),
        }).to(num, {
          duration: 0.25,
          ease: "power2.out",
          yPercent: 0,
          opacity: 1,
        });
      });

      return () => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger === el) t.kill();
        });
      };
    },
    { scope }
  );

  return (
    <div
      ref={scope}
      className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-ink-900/60 px-6 py-20 text-center"
    >
      <div aria-hidden className="bg-matrix pointer-events-none absolute inset-0 opacity-[0.5]" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/10 blur-[120px]"
      />

      <span
        ref={numRef}
        aria-hidden
        className="font-mono text-[clamp(5rem,18vw,13rem)] font-semibold leading-none tracking-tightest text-volt-300 text-glow"
      >
        01
      </span>

      <ScrubText
        text="No skipping. No shortcuts. You attempt, you reveal, you grade, you repeat — until the answer arrives before the question is finished."
        className="mt-8 max-w-3xl font-display text-[clamp(1.35rem,3.4vw,2.4rem)] font-medium leading-[1.2] tracking-tight text-ink-100"
      />

      <p className="mt-6 max-w-xl text-sm leading-relaxed text-ink-400">
        Every topic ends only when its full exercise set is exhausted. That is how a quiz here
        works — and why it sticks.
      </p>
    </div>
  );
}
