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
 * - Autoplay: while the section fills the screen, each project holds
 *   `showcase.autoS` seconds, then the next comes in (the last wraps to the
 *   first); the active thumbnail's ring fills as the countdown. It holds
 *   while the pointer is over the copy or the thumbnails, while keyboard
 *   focus is inside, and while the tab is hidden; any manual switch restarts
 *   the countdown. One rAF loop, running only while the section is in view.
 * - The active scene's ambient loop (in its floating window) plays only
 *   while on screen, after the page has loaded.
 * - Under reduced motion or Save-Data nothing moves on its own: no autoplay,
 *   no loops.
 */

import { useEffect, useRef } from "react";

import { showcase } from "@/lib/motion-tokens";

// motion-id: showcase-scene, showcase-progress, showcase-rail, vt-portal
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
    // Where the progress values are read: the rail (its line) and the
    // thumbnails (the active ring).
    const rail = root.querySelector<HTMLElement>(".showcase-rail");
    const thumbNav = root.querySelector<HTMLElement>(".showcase-nav");
    let index = 0;
    let inView = false;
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
        `.scene-media[data-scene="${slug}"] .scene-window-video`,
      );

    const syncVideo = () => {
      for (const slug of slugs) {
        const v = videoOf(slug);
        if (!v) continue;
        // A loop the layout hides (a scene led by its product screen on wide
        // screens) is never loaded or played.
        if (v.checkVisibility?.() === false) {
          if (!v.paused) v.pause();
          continue;
        }
        const play =
          slug === slugs[index] &&
          motion &&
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
      shownAt = performance.now();
      resetCountdown();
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

    /** Scroll position at which scene `i` rests (the middle of its stretch). */
    const restTop = (i: number) => {
      const r = root.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      return window.scrollY + r.top + (run * i) / (n - 1);
    };

    // One scene per gesture: a fast flick inside the track moves on by one
    // scene, never past one (Siftt can't be skipped). Once the scroll goes
    // quiet it eases onto that scene's resting point; the pinned screen
    // doesn't move, so the settle is invisible except for the rail. Leaving
    // the track (past either end) is never held back.
    let rest = 0;
    let jumping = false;
    /** Where a thumbnail or the autoplay is taking the scroll: shown at once,
     * so the scenes in between never flash past on the way. */
    let target: number | null = null;
    let quiet: ReturnType<typeof setTimeout> | undefined;
    const QUIET_MS = 180;
    /** A scene on screen this long counts as seen, so a slow, continuous
     * scroll goes on to the next without having to stop. */
    const SEEN_MS = 900;
    let shownAt = 0;
    let lastY = window.scrollY;

    const settleScene = () => {
      if (!pinned()) return;
      const whole = progress();
      jumping = false;
      target = null;
      rest = index;
      if (whole <= 0 || whole >= 1) return;
      const top = restTop(index);
      if (Math.abs(top - window.scrollY) > 2)
        window.scrollTo({ top, behavior: motion ? "smooth" : "auto" });
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!pinned()) return;
        const r = root.getBoundingClientRect();
        const run = r.height - window.innerHeight;
        const whole = run > 0 ? Math.max(0, Math.min(1, -r.top / run)) : 0;
        const p = whole * (n - 1);
        const raw = Math.round(p);
        const inside = whole > 0 && whole < 1;
        // More than most of a scene in one frame is a jump (a link to #work,
        // Home/End), not a gesture: it lands where it lands.
        const y = window.scrollY;
        if (Math.abs(y - lastY) > (run / (n - 1)) * 0.75) jumping = true;
        lastY = y;
        if (performance.now() - shownAt > SEEN_MS) rest = index;
        show(
          target ??
            (inside && !jumping
              ? Math.max(rest - 1, Math.min(rest + 1, raw))
              : raw),
        );
        clearTimeout(quiet);
        quiet = setTimeout(settleScene, QUIET_MS);
        // The scroll rail's line of light, and its cue's exit at the end.
        // Each value goes on the one element that reads it, so a scroll
        // frame restyles a line and a ring, not the whole section.
        rail?.style.setProperty("--showcase-p", String(whole));
        root.toggleAttribute("data-last", index === n - 1);
        // While the section is pinned on screen (from its first frame to its
        // last), the header steps aside (globals.css).
        root.toggleAttribute(
          "data-inside",
          r.top <= 1 && r.bottom >= window.innerHeight - 1,
        );
      });
    };

    /** Show scene `i`: scroll to its resting point where the section pins
     * (one smooth jump, no stops on the way), switch directly where not. */
    const goTo = (i: number) => {
      if (!pinned()) return show(i);
      jumping = true;
      target = i;
      rest = i;
      window.scrollTo({
        top: restTop(i),
        behavior: motion ? "smooth" : "auto",
      });
    };

    // motion-id: showcase-progress. The countdown: one rAF loop that runs
    // only while the section is on screen and advances only while it holds
    // the screen and nobody is reading or choosing.
    const AUTO_MS = showcase.autoS * 1000;
    let elapsed = 0;
    let last = 0;
    let tick = 0;
    let focused = false;
    // The mouse's last position over the section (touch never holds).
    let px = -1;
    let py = -1;
    const resetCountdown = () => {
      elapsed = 0;
      if (motion) thumbNav?.style.setProperty("--scene-p", "0");
    };
    /** The section holds the screen: pinned and filling it, or (unpinned,
     * short screens) mostly in view. */
    const holdsScreen = () => {
      const r = (pinned() ? root : pin).getBoundingClientRect();
      if (pinned()) return r.top <= 1 && r.bottom >= window.innerHeight - 1;
      const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      return seen >= Math.min(r.height, window.innerHeight) * 0.6;
    };
    const step = (now: number) => {
      tick = requestAnimationFrame(step);
      const dt = last ? now - last : 0;
      last = now;
      if (overCopy() || focused || document.hidden || jumping) return;
      if (!holdsScreen()) return;
      elapsed += dt;
      thumbNav?.style.setProperty(
        "--scene-p",
        String(Math.min(1, elapsed / AUTO_MS)),
      );
      if (elapsed >= AUTO_MS) {
        resetCountdown();
        goTo((index + 1) % n);
      }
    };
    const runCountdown = (on: boolean) => {
      if (!motion || n < 2) return;
      if (on && !tick) {
        last = 0;
        tick = requestAnimationFrame(step);
      } else if (!on && tick) {
        cancelAnimationFrame(tick);
        tick = 0;
      }
    };

    // Reading the copy or choosing a thumbnail holds the countdown: the
    // pointer over the current scene's words or the thumbnails themselves
    // (not the case link's wide hit area over the window).
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
    };
    const onOut = () => {
      px = -1;
      py = -1;
    };
    const overCopy = () => {
      if (px < 0) return false;
      const zones = [
        thumbNav,
        ...root.querySelectorAll<HTMLElement>(
          ".scene-panel[data-on] :is(.scene-title, .scene-kicker, .scene-outcome, .scene-cta, .scene-metric)",
        ),
      ];
      return zones.some((z) => {
        if (!z) return false;
        const r = z.getBoundingClientRect();
        return px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
      });
    };
    // Keyboard focus anywhere inside holds it too (a mouse click that leaves
    // a button focused doesn't).
    const onFocusIn = (e: FocusEvent) => {
      focused = (e.target as Element).matches(":focus-visible");
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) focused = false;
    };

    // motion-id: vt-portal. Opening a case study from its scene: the new
    // page is revealed through a circle of light that grows out of the
    // scene's object (CSS reads --vt-x/--vt-y). Marked on <html> only for
    // this navigation, so every other page change keeps its own transition.
    let portalEnd: ReturnType<typeof setTimeout> | undefined;
    const openPortal = () => {
      if (!motion) return;
      const media = root.querySelector<HTMLElement>(".showcase-media");
      const r = (media ?? root).getBoundingClientRect();
      const html = document.documentElement;
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      // The circle is done once it reaches the farthest corner.
      const reach = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      html.style.setProperty("--vt-x", `${Math.round(x)}px`);
      html.style.setProperty("--vt-y", `${Math.round(y)}px`);
      html.style.setProperty("--vt-reach", `${Math.ceil(reach)}px`);
      html.dataset.vt = "portal";
      clearTimeout(portalEnd);
      portalEnd = setTimeout(() => delete html.dataset.vt, 2400);
    };

    const onClick = (e: Event) => {
      const target = e.target as Element;
      if (target.closest(".scene-link")) return openPortal();
      const btn = target.closest<HTMLElement>(".scene-thumb");
      if (!btn) return;
      const i = slugs.indexOf(btn.dataset.scene!);
      if (i === -1) return;
      // A manual choice restarts the countdown, even on the current scene.
      resetCountdown();
      goTo(i);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        runCountdown(inView);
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
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onOut);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => {
      isPinned = getComputedStyle(pin).position === "sticky";
      onScroll();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!loaded) window.addEventListener("load", onLoad, { once: true });
    io.observe(pin);
    resetCountdown();
    root.dataset.ready = "";
    onScroll();
    syncVideo();

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(tick);
      clearTimeout(settle);
      clearTimeout(quiet);
      // Not cleared on unmount: the navigation that unmounts this section is
      // the one the portal is for. The timer removes the mark afterwards.
      io.disconnect();
      root.removeEventListener("click", onClick);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  return <span ref={anchor} hidden />;
}
