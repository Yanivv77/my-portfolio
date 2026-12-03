"use client";

/**
 * Client island for Selected work (the browser APIs it needs: scroll
 * position, IntersectionObserver, visibility, video). It never renders
 * content: the server HTML already holds every scene, with the first one on.
 *
 * - Scroll drives the scenes. The section is a tall track with a sticky
 *   screen inside (CSS); while it is pinned, each stretch of scroll shows the
 *   next case study, and after the last one the page scrolls on. Native
 *   scroll throughout: nothing is intercepted.
 * - Thumbnails jump the scroll to their scene (or switch it directly where
 *   the section isn't pinned, e.g. short phones).
 * - The active scene's ambient loop plays only while on screen, after the
 *   page has loaded. Pause stops it (WCAG 2.2.2). Never under reduced motion
 *   or Save-Data.
 */

import { useEffect, useRef } from "react";

// motion-id: showcase-scene, showcase-progress, showcase-rail
export function ShowcaseController() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>("[data-showcase]");
    const pin = root?.querySelector<HTMLElement>(".showcase-pin");
    if (!root || !pin) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;
    const motion = !reduced && !saveData;

    const thumbs = Array.from(
      root.querySelectorAll<HTMLElement>(".scene-thumb[data-scene]"),
    );
    const slugs = thumbs.map((el) => el.dataset.scene!);
    const worlds = new Map(
      thumbs.map((b) => [b.dataset.scene!, b.dataset.world]),
    );
    const n = slugs.length;
    let index = 0;
    let inView = false;
    let paused = false;
    let loaded = document.readyState === "complete";
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    /** Quiet time after a scene switch before its loop starts. */
    const SETTLE_MS = 400;

    // Whether the section pins depends only on the viewport (a media query),
    // so read it once and again on resize, never per scroll frame.
    let isPinned = getComputedStyle(pin).position === "sticky";
    const pinned = () => isPinned;

    const videoOf = (slug: string) =>
      root.querySelector<HTMLVideoElement>(
        `.scene-media[data-scene="${slug}"] .scene-video`,
      );

    const syncVideo = () => {
      for (const slug of slugs) {
        const v = videoOf(slug);
        if (!v) continue;
        const play =
          slug === slugs[index] &&
          motion &&
          !paused &&
          loaded &&
          inView &&
          !document.hidden;
        if (!play) {
          if (!v.paused) v.pause();
          continue;
        }
        if (!v.dataset.ready) {
          v.dataset.ready = "1";
          for (const [type, src] of [
            ["video/webm", v.dataset.webm],
            ["video/mp4", v.dataset.mp4],
          ] as const) {
            if (!src) continue;
            const source = document.createElement("source");
            source.type = type;
            source.src = src;
            v.append(source);
          }
          v.addEventListener(
            "playing",
            () => v.closest(".scene-media")?.setAttribute("data-playing", ""),
            { once: true },
          );
          v.load();
        }
        v.play().catch(() => {});
      }
    };

    const show = (next: number) => {
      if (next === index) return;
      index = Math.max(0, Math.min(n - 1, next));
      const slug = slugs[index]!;
      const world = worlds.get(slug);
      if (world) root.dataset.world = world;
      for (const el of root.querySelectorAll<HTMLElement>("[data-scene]")) {
        const on = el.dataset.scene === slug;
        if (el.classList.contains("scene-thumb")) {
          el.setAttribute("aria-pressed", String(on));
          continue;
        }
        el.toggleAttribute("data-on", on);
        // Copy rises in only on a switch, never on first paint.
        el.toggleAttribute("data-enter", on);
        if (el.classList.contains("scene-panel")) el.inert = !on;
      }
      // The outgoing loop stops now; the incoming one starts only once the
      // scroll settles, so loading and decoding never compete with scrolling.
      for (const s of slugs) {
        const v = videoOf(s);
        if (v && !v.paused) v.pause();
      }
      clearTimeout(settle);
      settle = setTimeout(syncVideo, SETTLE_MS);
    };

    /** 0 at the top of the track, 1 when its last scene is reached. */
    const progress = () => {
      const r = root.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      return run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pinned()) return;
        const whole = progress();
        const p = whole * (n - 1);
        show(Math.round(p));
        // The scroll rail's line of light, and its cue's exit at the end.
        root.style.setProperty("--showcase-p", String(whole));
        root.toggleAttribute("data-last", index === n - 1);
        // The active ring fills as its scene's stretch of scroll is used.
        root.style.setProperty("--scene-p", String(p - Math.floor(p) || 1));
      });
    };

    const pauseBtn = root.querySelector<HTMLButtonElement>(".scene-pause");
    const setPaused = (on: boolean) => {
      paused = on;
      // The visible label swaps (Pause ↔ Play); it is also the button's name.
      if (pauseBtn) pauseBtn.dataset.state = on ? "paused" : "playing";
      syncVideo();
    };

    const onClick = (e: Event) => {
      const target = e.target as Element;
      if (target.closest(".scene-pause")) return setPaused(!paused);
      const btn = target.closest<HTMLElement>(".scene-thumb");
      if (!btn) return;
      const i = slugs.indexOf(btn.dataset.scene!);
      if (i === -1) return;
      if (!pinned()) return show(i);
      // Scroll to the middle of that scene's stretch of the track.
      const r = root.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      window.scrollTo({
        top: window.scrollY + r.top + (run * i) / (n - 1),
        behavior: motion ? "smooth" : "auto",
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        syncVideo();
      },
      { threshold: 0 },
    );

    const onVisibility = () => syncVideo();
    const onLoad = () => {
      loaded = true;
      syncVideo();
    };

    root.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => {
      isPinned = getComputedStyle(pin).position === "sticky";
      onScroll();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    io.observe(pin);
    // Pause only means something when the loops play.
    if (pauseBtn) pauseBtn.hidden = !motion;
    root.dataset.ready = "";
    onScroll();
    syncVideo();

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      io.disconnect();
      root.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return <span ref={anchor} hidden />;
}
