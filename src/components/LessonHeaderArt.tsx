"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./motion/gsap";

/**
 * Decorative, art-directed side image for the lesson header (Artistic Asymmetry).
 * Uses GSAP image-scale-fade: the picsum image starts slightly enlarged + dim and
 * settles to rest as the header scrolls, so it reads as cinematic art rather than a
 * stock photo. Purely chrome — never wraps the readable prose body.
 *
 * Accessible by default: the image is aria-hidden, and when reduced-motion is on we
 * early-return so the final resting state is shown immediately (no transform).
 */
export function LessonHeaderArt({ seed }: { seed: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const img = el.querySelector("img");
      if (!img) return;

      // Entrance: scale + fade in from a slightly larger, dimmer state.
      gsap.fromTo(
        img,
        { scale: 1.18, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.4, ease: "power3.out" }
      );

      // Gentle parallax drift on scroll for depth.
      gsap.to(img, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      return () => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger === el) t.kill();
        });
      };
    },
    { scope: ref }
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://picsum.photos/seed/${encodeURIComponent(seed)}/1600/1200`}
        alt=""
        className="h-full w-full object-cover grayscale contrast-125 mix-blend-luminosity opacity-[0.16] will-change-transform"
      />
      {/* Dark radial wash so the image dissolves into the ink surface */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_15%,transparent,rgba(8,9,14,0.55)_55%,rgba(8,9,14,0.95))]" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-transparent" />
    </div>
  );
}
