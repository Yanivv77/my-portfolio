"use client";

/**
 * Client island, because scroll position only exists in the browser: marks the
 * section-nav link for the section being read with aria-current="location",
 * and keeps that link centered when the bar scrolls sideways on phones.
 * Renders nothing; the links themselves are server HTML.
 */

import { useEffect } from "react";

/** The reading line: a section is current once its top has passed it. */
const LINE = 0.35;

export function SectionNavSpy({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const pairs: [HTMLElement, HTMLAnchorElement][] = [];
    for (const id of ids) {
      const section = document.getElementById(id)?.closest("section");
      const link = document.querySelector<HTMLAnchorElement>(
        `.section-nav a[href="#${id}"]`,
      );
      if (section && link) pairs.push([section, link]);
    }
    if (pairs.length === 0) return;

    let current: HTMLAnchorElement | null | undefined;
    const setActive = (active: HTMLAnchorElement | null) => {
      if (active === current) return;
      current = active;
      for (const [, link] of pairs) {
        if (link === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      // Phones: the bar scrolls sideways; bring the current link to its
      // middle (measured from real positions, clamped at both ends).
      const list = active?.closest("ol");
      if (active && list && list.scrollWidth > list.clientWidth) {
        const l = list.getBoundingClientRect();
        const a = active.getBoundingClientRect();
        const left =
          list.scrollLeft + (a.left - l.left) - (l.width - a.width) / 2;
        list.scrollTo({
          left: Math.max(0, Math.min(left, list.scrollWidth - l.width)),
        });
      }
    };

    // The current section is the last one whose top has passed the reading
    // line, so the tab changes as soon as the next section takes over the
    // screen, not when the previous one has fully left it. Above the first
    // section (the hero and demo) nothing is current.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * LINE;
      let active: HTMLAnchorElement | null = null;
      for (const [section, link] of pairs) {
        if (section.getBoundingClientRect().top <= line) active = link;
      }
      // Past the end of the last section: nothing is current.
      const last = pairs[pairs.length - 1]![0].getBoundingClientRect();
      if (last.bottom < line) active = null;
      setActive(active);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids]);

  return null;
}
