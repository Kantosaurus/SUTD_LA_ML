"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "./gsap";

/**
 * Scroll-reveal wrapper. Content fades + rises into place as it enters the
 * viewport. With `stagger`, its direct children animate in sequence instead.
 *
 * Uses IntersectionObserver (not ScrollTrigger) to fire the reveal: IO observes
 * real viewport intersection, so it is immune to the stale-position problems
 * that strand content at opacity:0 when web fonts swap in late or a pinned
 * section sits above. The initial hidden state is set inside useGSAP's layout
 * effect (before paint) so there is no flash; reduced-motion users and the
 * no-JS case keep content fully visible.
 */
export function Reveal({
  as,
  children,
  className,
  delay = 0,
  y = 28,
  stagger = false,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  stagger?: boolean;
  /** Accepted for call-site compatibility; IO uses rootMargin instead. */
  start?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      const targets = stagger ? Array.from(el.children) : el;
      gsap.set(targets, { opacity: 0, y });

      let revealed = false;
      const reveal = () => {
        if (revealed) return;
        revealed = true;
        gsap.to(targets, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power3.out",
          delay,
          stagger: stagger ? 0.06 : 0,
        });
      };

      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            reveal();
            io.disconnect();
          }
        },
        // Fire a touch before fully in view; threshold 0 so tall blocks count.
        { rootMargin: "0px 0px -8% 0px", threshold: 0 }
      );
      io.observe(el);

      return () => io.disconnect();
    },
    { scope: ref, dependencies: [stagger, y, delay] }
  );

  const Tag = (as ?? "div") as ElementType;
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
