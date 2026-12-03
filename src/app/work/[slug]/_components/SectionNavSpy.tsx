"use client";

/**
 * Client island, because scroll position only exists in the browser: marks the
 * section-nav link for the first section in the upper 60% of the viewport with
 * aria-current="location", and keeps that link visible when the bar scrolls
 * sideways on phones. Renders nothing; the links themselves are server HTML.
 */

import { useEffect } from "react";

export function SectionNavSpy({ ids }: { ids: readonly string[] }) {
  useEffect(() => {
    const links = new Map<Element, HTMLAnchorElement>();
    for (const id of ids) {
      const heading = document.getElementById(id);
      const section = heading?.closest("section");
      const link = document.querySelector<HTMLAnchorElement>(
        `.section-nav a[href="#${id}"]`,
      );
      if (section && link) links.set(section, link);
    }
    if (links.size === 0) return;

    const setActive = (active: HTMLAnchorElement | null) => {
      for (const link of links.values()) {
        if (link === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      const list = active?.closest("ol");
      if (active && list && list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: active.offsetLeft - 16 });
      }
    };

    // Sections overlapping a band from just under the sticky bars down to 60%
    // of the screen (so the first section is marked as soon as the bar sticks
    // above it). The first of them, in page order, is "current", so a short
    // section stays current when its heading was just jumped to.
    const order = [...links.keys()];
    const inBand = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target);
          else inBand.delete(e.target);
        }
        const first = order.find((s) => inBand.has(s));
        setActive(first ? (links.get(first) ?? null) : null);
      },
      { rootMargin: "-136px 0px -40% 0px" },
    );
    for (const section of links.keys()) io.observe(section);
    return () => io.disconnect();
  }, [ids]);

  return null;
}
