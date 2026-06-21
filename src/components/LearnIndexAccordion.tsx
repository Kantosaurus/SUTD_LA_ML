"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import type { ManifestEntry } from "@/content/types";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";

/**
 * Horizontal hover-expand accordion. One vertical slice per topic; hovering /
 * focusing a slice expands it to reveal a filtered editorial image, the title,
 * covers, and a mono index. Slices are gapless and interlock (flex-1 collapsed,
 * grow on active) so there are never empty cells.
 *
 * Reduced-motion: GSAP intro is skipped (content is visible by default), and the
 * expand transition is driven by flex-basis with CSS, which the system already
 * neutralises via prefers-reduced-motion on transitions where set globally; we
 * also early-return the GSAP reveal.
 */
export function LearnIndexAccordion({ topics }: { topics: ManifestEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      gsap.from(el.querySelectorAll("[data-slice]"), {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: el, start: "top 82%" },
      });
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      className="flex h-[26rem] w-full flex-col gap-2 overflow-hidden rounded-3xl sm:h-[30rem] sm:flex-row sm:gap-0"
      onMouseLeave={() => setActive(0)}
    >
      {topics.map((t, i) => {
        const idx = String(t.id).padStart(2, "0");
        const isActive = active === i;
        return (
          <Link
            key={t.slug}
            href={`/learn/${t.slug}`}
            data-slice
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            aria-label={`${t.title} — ${t.covers}`}
            className={[
              "group relative flex min-h-[3.5rem] items-end overflow-hidden",
              "border border-white/5 bg-ink-850 outline-none",
              "transition-[flex-grow,flex-basis] duration-700 ease-out",
              "first:rounded-t-3xl last:rounded-b-3xl sm:first:rounded-l-3xl sm:first:rounded-t-none sm:last:rounded-r-3xl sm:last:rounded-b-none",
              "focus-visible:ring-2 focus-visible:ring-volt-300/70",
              isActive ? "flex-[6]" : "flex-[1]",
            ].join(" ")}
          >
            {/* Editorial image — sophisticated filters so it reads as art */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <img
                src={`https://picsum.photos/seed/la-${t.slug}/1200/1400`}
                alt=""
                aria-hidden
                className={[
                  "h-full w-full object-cover",
                  "grayscale contrast-125 mix-blend-luminosity",
                  "transition duration-300 ease-out-strong",
                  isActive
                    ? "scale-105 opacity-70"
                    : "scale-100 opacity-25 group-hover:opacity-40",
                ].join(" ")}
              />
              {/* dark radial + bottom wash so type stays legible */}
              <span className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent,rgba(8,9,14,0.55))]" />
              <span className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent" />
            </span>

            {/* Collapsed rail label (vertical mono numeral) */}
            <span
              className={[
                "absolute left-1/2 top-5 -translate-x-1/2 font-mono text-sm font-semibold tabular-nums",
                "transition-opacity duration-300",
                isActive ? "opacity-0" : "opacity-60 group-hover:text-volt-300",
              ].join(" ")}
            >
              {idx}
            </span>

            {/* Expanded content */}
            <span
              className={[
                "relative z-10 w-[14rem] max-w-[80vw] p-5 sm:p-6",
                "transition-opacity duration-500",
                isActive ? "opacity-100 delay-150" : "opacity-0",
              ].join(" ")}
            >
              <span className="block font-mono text-xs tracking-wide text-volt-300">
                {idx} / {t.time}
              </span>
              <span className="mt-2 block font-display text-2xl font-semibold leading-tight tracking-tight text-ink-50">
                {t.title}
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-300">
                {t.covers}
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-ink-200">
                Read lesson
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
                  &rarr;
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
