"use client";

/**
 * Motion authority. Decides full vs reduced motion (mirrored to
 * html[data-motion] + window.__motion), and runs the scroll-reveal observer.
 * Reveals are visible-by-default in the CSS until this sets data-motion, so the
 * page is safe with JS disabled and with prefers-reduced-motion.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type MotionState = {
  reduced: boolean;
  reveals: "lift" | "fade";
  smoothScroll: boolean;
};

declare global {
  interface Window {
    __motion?: MotionState;
  }
}

export function SiteMotion() {
  const pathname = usePathname();

  // Reveal observer — re-scans on route change so new content reveals too.
  useEffect(() => {
    if (!pathname) return;
    const root = document.documentElement;
    if (!root.dataset.motion) {
      root.dataset.motion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches
        ? "reduced"
        : "full";
    }
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-reveal]:not([data-revealed])",
      ),
    );
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealed = "true";
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    for (const el of targets) io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  // Motion mode + smooth-scroll flag.
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const reduced = mq.matches;
      root.dataset.motion = reduced ? "reduced" : "full";
      root.dataset.smooth = reduced ? "off" : "on";
      window.__motion = {
        reduced,
        reveals: reduced ? "fade" : "lift",
        smoothScroll: !reduced,
      };
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return null;
}
