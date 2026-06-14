"use client";

import { useEffect } from "react";

import { prefersReducedMotion, setFlag } from "./_flags";

/**
 * Behavioral only — it never wraps content. Server-rendered elements carry
 * `.reveal` and are fully visible by default. This adds the hidden start state
 * (via a class on <html>) ONLY after confirming JS is live, then reveals on
 * intersection. Full motion → rise + fade; reduced motion → plain fade.
 * Nothing is ever gated behind a class that might not resolve: if anything
 * goes wrong the elements keep their visible default.
 */
export function RevealController() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    if (!("IntersectionObserver" in window) || els.length === 0) {
      setFlag("reveals", "none");
      return;
    }

    root.classList.add(reduced ? "reveal-fade" : "reveal-ready");
    setFlag("reveals", reduced ? "fade" : "transform");

    const reveal = (el: HTMLElement) =>
      el.setAttribute("data-revealed", "true");

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target as HTMLElement);
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );
    els.forEach((el) => io.observe(el));

    // Safety net: anything already within the viewport must show even if the
    // observer is throttled in a headless/background context.
    const safety = window.setTimeout(() => {
      els.forEach((el) => {
        if (el.getAttribute("data-revealed") === "true") return;
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
      });
    }, 1500);

    return () => {
      io.disconnect();
      window.clearTimeout(safety);
      root.classList.remove("reveal-ready", "reveal-fade");
    };
  }, []);

  return null;
}
