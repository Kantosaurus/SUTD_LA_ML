import type { CSSProperties, ReactNode } from "react";

/**
 * Pure-CSS infinite marquee. Renders the children twice and slides the track
 * by exactly one copy's width, so the loop is seamless. No JS, no GSAP.
 * Pauses on hover; respects reduced-motion via the global CSS guard.
 */
export function Marquee({
  children,
  reverse = false,
  duration = "42s",
  className = "",
}: {
  children: ReactNode;
  reverse?: boolean;
  duration?: string;
  className?: string;
}) {
  return (
    <div className={`marquee-mask overflow-hidden ${className}`}>
      <div
        className={`flex w-max ${reverse ? "animate-marquee-reverse" : "animate-marquee"} hover:[animation-play-state:paused]`}
        style={{ "--marquee-duration": duration } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
