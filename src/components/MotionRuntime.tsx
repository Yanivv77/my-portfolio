"use client";

/**
 * Page-level motion, all of it off under prefers-reduced-motion:
 *  - Lenis smooth scroll (dynamic import, out of the initial bundle; native
 *    scrolling on touch devices).
 *  - Scroll reveals: blocks that start below the fold fade up once when they
 *    are ~20% into the viewport. Content above the fold never animates, and
 *    nothing is hidden before this code runs (the pending state is set here,
 *    only on off-screen blocks).
 *  - One line-masked text reveal per viewport: headings marked
 *    `data-split-lines` (split-type by line + motion), once per element.
 * The hero headline is static on purpose: it is the LCP element.
 * `window.__motion` reports what actually ran (the Playwright gate reads it).
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import {
  duration,
  easing,
  lenis as lenisTokens,
  reveal,
} from "@/lib/motion-tokens";

type MotionState = { reduced: boolean; lenis: boolean; split: boolean };

declare global {
  interface Window {
    __motion?: MotionState;
  }
}

/** Blocks that rise in on scroll. Kept here so markup stays motion-free. */
const REVEAL_BLOCKS = [
  ".cards > li",
  ".other-row",
  'main [data-section]:not([data-section="hero"]):not([data-section="demo"])',
].join(", ");

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function state(): MotionState {
  window.__motion ??= { reduced: reducedMotion(), lenis: false, split: false };
  return window.__motion;
}

const belowFold = (el: Element) =>
  el.getBoundingClientRect().top > window.innerHeight;

export function MotionRuntime() {
  const pathname = usePathname();

  // motion-id: lenis — smooth scroll, once per page load.
  useEffect(() => {
    const s = state();
    document.documentElement.dataset.motion = s.reduced ? "reduced" : "full";
    if (s.reduced) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const instance = new Lenis({
        lerp: lenisTokens.lerp,
        wheelMultiplier: lenisTokens.wheelMultiplier,
        autoRaf: true,
        anchors: true,
      });
      // Lenis smooth-scrolls same-page anchors but doesn't cancel the
      // browser's own instant jump, so both act on one click. Cancel the jump
      // (Lenis still scrolls: its listener sits on window, after this one),
      // then do what the jump would have: update the hash and move focus to
      // the target so keyboard users continue from there.
      const onAnchorClick = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        const link = (event.target as Element | null)?.closest?.("a[href]");
        if (!(link instanceof HTMLAnchorElement)) return;
        const url = new URL(link.href);
        if (
          !url.hash ||
          url.origin !== location.origin ||
          url.pathname !== location.pathname
        )
          return;
        const target = document.getElementById(
          decodeURIComponent(url.hash.slice(1)),
        );
        if (!target) return;
        event.preventDefault();
        history.pushState(null, "", url.hash);
        if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };
      document.addEventListener("click", onAnchorClick);
      s.lenis = true;
      destroy = () => {
        document.removeEventListener("click", onAnchorClick);
        instance.destroy();
      };
    });
    return () => {
      cancelled = true;
      destroy?.();
      s.lenis = false;
    };
  }, []);

  // motion-id: scroll-reveal — re-armed on each navigation.
  useEffect(() => {
    const s = state();
    if (s.reduced || !pathname) return;
    const pending = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_BLOCKS),
    ).filter((el) => !el.dataset.reveal && belowFold(el));
    if (pending.length === 0) return;

    const show = (el: HTMLElement) => {
      el.dataset.reveal = "in";
      io.unobserve(el);
    };
    // "20% in view": the block's top has crossed 80% of the viewport height.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) show(e.target as HTMLElement);
      },
      { rootMargin: `0px 0px -${reveal.at * 100}% 0px` },
    );
    for (const el of pending) {
      el.dataset.reveal = "pending";
      io.observe(el);
    }
    // Keyboard focus never lands on something still faded out.
    const onFocus = (event: FocusEvent) => {
      const block = (event.target as Element | null)?.closest?.<HTMLElement>(
        '[data-reveal="pending"]',
      );
      if (block) show(block);
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      document.removeEventListener("focusin", onFocus);
      // Anything still waiting shows at once (e.g. on navigation away).
      for (const el of pending)
        if (el.dataset.reveal === "pending") el.dataset.reveal = "in";
    };
  }, [pathname]);

  // motion-id: line-reveal — line-masked headings, re-armed on navigation.
  useEffect(() => {
    const s = state();
    if (s.reduced || !pathname) return;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-split-lines]:not([data-split-done])",
      ),
    ).filter(belowFold);
    if (targets.length === 0) return;
    let cancelled = false;
    let io: IntersectionObserver | undefined;

    void Promise.all([import("split-type"), import("motion")]).then(
      ([{ default: SplitType }, { animate, stagger }]) => {
        if (cancelled) return;
        io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const el = entry.target as HTMLElement;
              io?.unobserve(el);
              const split = new SplitType(el, {
                types: "lines",
                lineClass: "split-line",
              });
              const lines = split.lines ?? [];
              s.split = true;
              el.dataset.splitDone = "";
              // Each line rises out of its own clipped mask.
              for (const line of lines) {
                const mask = document.createElement("span");
                mask.className = "split-mask";
                line.replaceWith(mask);
                mask.append(line);
              }
              void animate(
                lines,
                { transform: ["translateY(105%)", "translateY(0%)"] },
                {
                  duration: duration.reveal,
                  ease: [...easing.out],
                  delay: stagger(reveal.lineStagger),
                },
              ).finished.then(() => {
                // Back to plain text, so later resizes re-wrap naturally.
                split.revert();
              });
            }
          },
          { rootMargin: `0px 0px -${reveal.at * 100}% 0px` },
        );
        for (const el of targets) io.observe(el);
      },
    );
    return () => {
      cancelled = true;
      io?.disconnect();
    };
  }, [pathname]);

  return null;
}
