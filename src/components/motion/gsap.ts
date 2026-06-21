"use client";

// Single place that registers GSAP plugins so every motion component shares
// one registration. Importing { gsap, ScrollTrigger } from here is enough.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  // next/font swaps the web font in AFTER first paint, and images decode late.
  // Both reflow the page, which leaves ScrollTrigger start/end positions stale
  // and can strand scroll reveals at opacity:0 (content present but invisible).
  // Recompute positions once the layout has actually settled.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  if ("fonts" in document) {
    document.fonts.ready.then(refresh);
  }
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger };
