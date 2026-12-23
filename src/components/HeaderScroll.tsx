"use client";

/**
 * Header state on scroll, as an attribute on <html> (CSS does the rest):
 * data-scrolled once the page is 8px down, which turns the bar solid with
 * its hairline. The bar itself stays put on every page (sticky); only the
 * pinned Selected work section asks it to step aside, on the way down
 * (ShowcaseController, CSS).
 * Client-only because scroll position only exists in the browser. Renders
 * nothing; one passive listener, work batched to animation frames.
 */

import { useEffect } from "react";

const SCROLLED_AT = 8;

export function HeaderScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const update = () => {
      frame = 0;
      root.toggleAttribute("data-scrolled", window.scrollY > SCROLLED_AT);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      root.removeAttribute("data-scrolled");
    };
  }, []);

  return null;
}
