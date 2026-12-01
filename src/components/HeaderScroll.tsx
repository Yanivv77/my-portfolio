"use client";

/**
 * Header behavior on scroll, as attributes on <html> (CSS does the rest):
 *  - data-scrolled once the page is 8px down: the hairline under the bar.
 *  - data-header="hidden" while scrolling down past the header, "shown" on
 *    any scroll up. Never hidden at the top, while focus is inside the
 *    header, or under reduced motion.
 * Client-only because scroll position only exists in the browser. Renders
 * nothing; one passive listener, work batched to animation frames.
 */

import { useEffect } from "react";

const SCROLLED_AT = 8;
/** Ignore jitter smaller than this before flipping direction. */
const SLACK = 6;

// motion-id: header-hide
export function HeaderScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      root.toggleAttribute("data-scrolled", y > SCROLLED_AT);
      if (reduced || !header) return;
      const focusInside = header.contains(document.activeElement);
      if (y <= header.offsetHeight || focusInside || y < last - SLACK) {
        root.dataset.header = "shown";
      } else if (y > last + SLACK) {
        root.dataset.header = "hidden";
      }
      if (Math.abs(y - last) > SLACK) last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onFocus = () => {
      root.dataset.header = "shown";
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    header?.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      header?.removeEventListener("focusin", onFocus);
      delete root.dataset.header;
      root.removeAttribute("data-scrolled");
    };
  }, []);

  return null;
}
