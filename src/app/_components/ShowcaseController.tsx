"use client";

/**
 * Client island for Selected work (the browser APIs it needs: scroll
 * position, IntersectionObserver, visibility). It never renders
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
 *   the countdown. One rAF loop, running only while it counts.
 * - Each window shows its site's first page, then the second (CSS). The
 *   first scene waits for the section to be on screen (`data-seen`).
 * - The window leans toward the mouse.
 * - The site header steps aside while the section is pinned, and returns as
 *   soon as the reader scrolls up (`data-inside`, `data-up`; globals.css).
 *   The section's own scrolling (settling, autoplay, thumbnails) never
 *   brings it in or sends it away.
 * - Under reduced motion or Save-Data nothing moves on its own: no autoplay.
 */

import { useEffect, useRef } from "react";

import { showcase } from "@/lib/motion-tokens";

/** What a reader scrolls with: wheel, touch, keys, the scrollbar. */
const readerInputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/** The endless animations inside a scene (its window's float, its dust). */
const loops = (scene: Element) =>
  scene
    .getAnimations({ subtree: true })
    .filter(
      (a): a is CSSAnimation =>
        a instanceof CSSAnimation &&
        a.effect?.getTiming().iterations === Infinity,
    );
const loopKey = (a: CSSAnimation) =>
  `${a.animationName} ${(a.effect as KeyframeEffect).pseudoElement}`;

/** A scene out of sight holds its loops still (globals.css). Coming in, it
 * takes them up where the leaving scene's are, so both windows float as one. */
function matchLoops(leaving: Element, coming: Element) {
  const at = new Map(loops(leaving).map((a) => [loopKey(a), a.currentTime]));
  for (const a of loops(coming)) {
    const time = at.get(loopKey(a));
    if (time != null) a.currentTime = time;
  }
}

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
    // Where the progress values are read: the rail (its line) and the
    // thumbnails (the active ring).
    const rail = root.querySelector<HTMLElement>(".showcase-rail");
    const thumbNav = root.querySelector<HTMLElement>(".showcase-nav");
    const rings = thumbs.map((el) =>
      el.querySelector<SVGElement>(".scene-ring"),
    );
    const stage = root.querySelector<HTMLElement>(".showcase-media");
    let index = 0;
    let frame = 0;

    // Whether the section pins depends only on the viewport (a media query),
    // so read it once and again on resize, never per scroll frame.
    let isPinned = getComputedStyle(pin).position === "sticky";
    const pinned = () => isPinned;

    const show = (next: number) => {
      if (next === index) return;
      index = Math.max(0, Math.min(n - 1, next));
      shownAt = performance.now();
      resetCountdown();
      const slug = slugs[index]!;
      const leaving = root.querySelector(".scene-media[data-on]");
      const world = worlds.get(slug);
      if (world) root.dataset.world = world;
      for (const el of root.querySelectorAll<HTMLElement>("[data-scene]")) {
        const on = el.dataset.scene === slug;
        if (el.classList.contains("scene-thumb")) {
          el.setAttribute("aria-pressed", String(on));
          continue;
        }
        // The outgoing window stays on its page until it has faded out.
        if (el.classList.contains("scene-media"))
          el.toggleAttribute("data-out", !on && el.hasAttribute("data-on"));
        el.toggleAttribute("data-on", on);
        // Copy rises in only on a switch, never on first paint.
        el.toggleAttribute("data-enter", on);
        if (el.classList.contains("scene-panel")) el.inert = !on;
      }
      const coming = root.querySelector(".scene-media[data-on]");
      if (leaving && coming) matchLoops(leaving, coming);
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
    // scene, never past one (the middle one can't be skipped). Once the scroll goes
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
    /** Where the section is scrolling itself, until it gets there or the
     * reader takes over. */
    let ownTop: number | null = null;
    /** Where the reader's current scroll direction started. */
    let turnY = lastY;
    const TURN_PX = 8;
    const onReaderInput = () => {
      ownTop = null;
    };
    const trackDirection = (y: number) => {
      const up = root.hasAttribute("data-up");
      // Still going the same way, or not the reader: the turn moves along.
      if (ownTop !== null || (up ? y < turnY : y > turnY)) turnY = y;
      else if (Math.abs(y - turnY) >= TURN_PX) {
        turnY = y;
        root.toggleAttribute("data-up", !up);
      }
      if (ownTop !== null && Math.abs(y - ownTop) <= 2) ownTop = null;
    };

    const settleScene = () => {
      if (!pinned()) return;
      // A jump that is slow to start, or was cut short, still goes where it
      // was sent, unless the reader has scrolled since.
      if (target !== null && ownTop !== null) return goTo(target);
      const whole = progress();
      jumping = false;
      target = null;
      rest = index;
      nextStep();
      if (whole <= 0 || whole >= 1) return;
      const top = restTop(index);
      if (Math.abs(top - window.scrollY) > 2) {
        ownTop = top;
        window.scrollTo({ top, behavior: motion ? "smooth" : "auto" });
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        nextStep();
        trackDirection(window.scrollY);
        if (!pinned()) {
          root.removeAttribute("data-inside");
          return;
        }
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
        // last), the header steps aside on the way down (globals.css).
        root.toggleAttribute(
          "data-inside",
          r.top <= 1 && r.bottom >= window.innerHeight - 1,
        );
        // Resting on its first frame, where "See my work" lands: on wide
        // screens the header stays until the reader goes on.
        root.toggleAttribute("data-start", Math.abs(r.top) < TURN_PX);
      });
    };

    /** Show scene `i`: scroll to its resting point where the section pins
     * (one smooth jump, no stops on the way), switch directly where not. */
    const goTo = (i: number) => {
      if (!pinned()) return show(i);
      jumping = true;
      target = i;
      rest = i;
      const top = restTop(i);
      ownTop = Math.abs(top - window.scrollY) > 2 ? top : null;
      if (ownTop !== null)
        window.scrollTo({ top, behavior: motion ? "smooth" : "auto" });
      clearTimeout(quiet);
      quiet = setTimeout(settleScene, QUIET_MS);
    };

    // motion-id: showcase-progress. The countdown: one rAF loop that runs
    // only while the section holds the screen and nobody is reading or
    // choosing. The rest of the time it sleeps: whatever can start it again
    // (scroll, pointer, focus, resize, tab) wakes it, and a slow check
    // catches the rest (e.g. a layout change above the section).
    const ASLEEP_MS = 250;
    /** Between steps, so a fast screen gets about 60 a second, not 144: the
     * ring moves under half a pixel each time. (60 Hz: every frame.) */
    const NAP_MS = 1000 / 60 - 9;
    let inView = false;
    let asleep: ReturnType<typeof setTimeout> | undefined;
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
      if (motion) rings[index]?.style.setProperty("--scene-p", "0");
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
      tick = 0;
      const held = holdsScreen();
      if (held) root.dataset.seen = "";
      if (!held || jumping || focused || document.hidden || overCopy()) {
        last = 0;
        asleep = setTimeout(nextStep, ASLEEP_MS);
        return;
      }
      asleep = setTimeout(nextStep, NAP_MS);
      const dt = last ? now - last : 0;
      last = now;
      elapsed += dt;
      rings[index]?.style.setProperty(
        "--scene-p",
        String(Math.min(1, elapsed / AUTO_MS)),
      );
      if (elapsed >= AUTO_MS) {
        resetCountdown();
        goTo((index + 1) % n);
      }
    };
    /** The next look: now (scroll, pointer, focus…) or after a nap. */
    const nextStep = () => {
      clearTimeout(asleep);
      if (inView && !tick) tick = requestAnimationFrame(step);
    };
    const runCountdown = (on: boolean) => {
      if (!motion || n < 2) return;
      inView = on;
      if (on) return nextStep();
      clearTimeout(asleep);
      cancelAnimationFrame(tick);
      tick = 0;
      last = 0;
    };

    // Reading the copy or choosing a thumbnail holds the countdown: the
    // pointer over the current scene's words or the thumbnails themselves
    // (not the case link's wide hit area over the window).
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      nextStep();
      if (motion && !lean) lean = requestAnimationFrame(leanStage);
    };
    const onOut = () => {
      px = -1;
      py = -1;
      nextStep();
      if (motion && !lean) lean = requestAnimationFrame(leanStage);
    };
    // motion-id: scene-artifact. The window leans toward the pointer (-1 to 1
    // each way from the middle of the screen; CSS eases it), and back to rest
    // when it leaves.
    let lean = 0;
    const leanStage = () => {
      lean = 0;
      const away = px < 0;
      const x = away ? 0 : (px / window.innerWidth) * 2 - 1;
      const y = away ? 0 : (py / window.innerHeight) * 2 - 1;
      stage?.style.setProperty("--mx", x.toFixed(3));
      stage?.style.setProperty("--my", y.toFixed(3));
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
      nextStep();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) focused = false;
      nextStep();
    };

    // Time spent in another tab doesn't count.
    const onVisibility = () => {
      last = 0;
      nextStep();
    };

    const onFaded = (e: TransitionEvent) => {
      const el = e.target as Element;
      if (e.propertyName === "opacity" && el.matches(".scene-media[data-out]"))
        el.removeAttribute("data-out");
    };

    const onClick = (e: Event) => {
      const target = e.target as Element;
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
        runCountdown(!!entry?.isIntersecting);
      },
      { threshold: 0 },
    );

    root.addEventListener("click", onClick);
    root.addEventListener("transitionend", onFaded);
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onOut);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    for (const type of readerInputs)
      window.addEventListener(type, onReaderInput, {
        capture: true,
        passive: true,
      });
    const onResize = () => {
      isPinned = getComputedStyle(pin).position === "sticky";
      onScroll();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    io.observe(pin);
    resetCountdown();
    root.dataset.ready = "";
    if (motion) root.dataset.play = "";
    onScroll();

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(tick);
      cancelAnimationFrame(lean);
      clearTimeout(quiet);
      clearTimeout(asleep);
      io.disconnect();
      root.removeEventListener("click", onClick);
      root.removeEventListener("transitionend", onFaded);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", onScroll);
      for (const type of readerInputs)
        window.removeEventListener(type, onReaderInput, { capture: true });
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <span ref={anchor} hidden />;
}
