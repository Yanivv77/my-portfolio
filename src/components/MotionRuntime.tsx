"use client";

/**
 * Page-level motion, all of it off under prefers-reduced-motion:
 *  - Lenis smooth scroll (dynamic import, out of the initial bundle; native
 *    scrolling on touch devices).
 *  - A page opened by a link always starts at its top (also with reduced
 *    motion): smooth scroll still under way ends with the page it was on.
 *  - Scroll reveals: blocks that start below the fold fade up once when they
 *    are ~20% into the viewport. Content above the fold never animates, and
 *    nothing is hidden before this code runs (the pending state is set here,
 *    only on off-screen blocks).
 *  - One line-masked text reveal per viewport: headings marked
 *    `data-split-lines` (split-type by line + motion), once per element.
 * The hero headline is static on purpose: it is the LCP element.
 * `window.__motion` reports what actually ran (the Playwright gate reads it).
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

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
  ".other-row",
  'main [data-section]:not([data-section="hero"]):not([data-section="demo"])',
].join(", ");

/** Blocks with endless animations inside. */
const LOOPING_BLOCKS = ".showcase-pin, .contact-orb";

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
  const lenisRef = useRef<Lenis | null>(null);
  const shownPath = useRef(pathname);
  /** Where Back/Forward is heading: the browser restores that scroll. */
  const poppedTo = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      poppedTo.current = location.pathname;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Before paint, so the page transition captures the new page at its top.
  // Next leaves a slightly scrolled page where it is, and Lenis would carry
  // its momentum over from the previous page.
  useLayoutEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    const restoring = poppedTo.current === pathname;
    poppedTo.current = null;
    if (!restoring && !location.hash)
      window.scrollTo({ top: 0, behavior: "instant" });
    // Stopping is Lenis's public way to drop its target and velocity.
    lenisRef.current?.stop();
    lenisRef.current?.start();
    if (restoring || reducedMotion()) return;
    // The last of a wheel or trackpad flick made on the previous page ends
    // with it, instead of pushing the new page down as it fades in.
    const swallow = (event: WheelEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const options = { capture: true, passive: false };
    window.addEventListener("wheel", swallow, options);
    const release = () => window.removeEventListener("wheel", swallow, options);
    const timer = setTimeout(release, (duration.ui + duration.panel) * 1000);
    return () => {
      clearTimeout(timer);
      release();
    };
  }, [pathname]);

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
        anchors: true,
      });
      // Lenis's own loop (autoRaf) wakes the page on every screen refresh, for
      // as long as it is open. Driven here instead, only while it scrolls: a
      // wheel gesture or an anchor click starts it, reaching the target ends it.
      let raf = 0;
      /** One frame on this screen: the shortest seen since the last wake, so
       * it follows the window to a slower or faster screen. */
      const MAX_FRAME_MS = 1000 / 30;
      let frameMs = MAX_FRAME_MS;
      const learn = (ms: number) => {
        if (ms > 0) frameMs = Math.min(frameMs, ms);
      };
      // The first gesture has no scroll before it to learn from. A few frames,
      // because the page is still loading and some of them run long.
      let samples = 12;
      let before = 0;
      const sample = (now: number) => {
        if (before) learn(now - before);
        before = now;
        sampling = samples-- ? requestAnimationFrame(sample) : 0;
      };
      let sampling = requestAnimationFrame(sample);
      const tick = (now: number) => {
        learn(now - instance.time);
        instance.raf(now);
        raf =
          instance.isScrolling === "smooth" ? requestAnimationFrame(tick) : 0;
      };
      const wake = () => {
        raf ||= requestAnimationFrame((now) => {
          // The time asleep isn't scroll time: start one frame in.
          instance.time = now - frameMs;
          frameMs = MAX_FRAME_MS;
          instance.raf(now);
          raf = requestAnimationFrame(tick);
        });
      };
      instance.on("virtual-scroll", wake);
      document.addEventListener("click", wake);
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
      lenisRef.current = instance;
      s.lenis = true;
      destroy = () => {
        document.removeEventListener("click", onAnchorClick);
        document.removeEventListener("click", wake);
        cancelAnimationFrame(raf);
        cancelAnimationFrame(sampling);
        instance.destroy();
        lenisRef.current = null;
      };
    });
    return () => {
      cancelled = true;
      destroy?.();
      s.lenis = false;
    };
  }, []);

  // Endless animations stop while their block is off screen (globals.css,
  // [data-offscreen]): the browser recomputes them on every frame otherwise.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
      },
      { rootMargin: "100px" },
    );
    for (const el of document.querySelectorAll(LOOPING_BLOCKS)) io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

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
