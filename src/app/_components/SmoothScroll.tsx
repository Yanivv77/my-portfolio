"use client";

import { useEffect } from "react";
import Lenis from "lenis";

import { prefersReducedMotion, setFlag } from "./_flags";

/**
 * Smoothed scrolling for full-motion users. Lenis smooths the wheel without
 * ever hijacking or blocking scroll — native scroll position still advances,
 * keyboard PageDown / Space / arrows still work, and we never call stop().
 * Removed entirely under prefers-reduced-motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) {
      setFlag("smoothScroll", false);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      // never smooth touch — it fights the user's finger
      syncTouch: false,
    });

    const w = window as Window & { __lenis?: Lenis };
    w.__lenis = lenis;
    setFlag("smoothScroll", true);

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete w.__lenis;
      setFlag("smoothScroll", false);
    };
  }, []);

  return null;
}
