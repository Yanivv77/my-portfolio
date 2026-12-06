"use client";

/**
 * motion-id: ring-handoff
 *
 * The signature moment. The hero portrait's ring of light and the ring around
 * each Selected work object are the same light; on scroll the ring leaves the
 * portrait, sweeps across, and lands on the first case study: around its
 * object's ring, or, where the product screen leads the scene, on the
 * rail's first stop.
 *
 * This component only measures: where the portrait ring sits at the top of
 * the page, and where the first scene draws its own ring once Selected work
 * pins. It hands those numbers to CSS, and a scroll timeline does the motion
 * (globals.css, `.ring-handoff`), on the compositor, with no scroll handler.
 * Client-only because it measures layout. Off on narrow screens, under
 * reduced motion and where scroll timelines aren't supported: the portrait
 * keeps its own ring there.
 */

import { useEffect, useRef } from "react";

/**
 * Where the first scene's ring sits inside its render (the support capsule
 * still, 1920×1080): center as fractions of the render's box, radius as a
 * fraction of its width. Measured from the image.
 */
const SCENE_RING = { x: 0.648, y: 0.484, r: 0.2266 };

export function RingHandoff() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !CSS.supports("animation-timeline: scroll()")) return;
    const root = document.documentElement;
    const wide = matchMedia("(min-width: 960px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const measure = () => {
      const ring = document.querySelector(".hero-portrait .portrait-ring");
      const show = document.querySelector("[data-showcase]");
      const pin = show?.querySelector(".showcase-pin");
      const still = show?.querySelector(".scene-media .scene-still");
      const stop = show?.querySelector(".showcase-rail-stop");
      const off = () => delete root.dataset.handoff;
      if (!wide.matches || reduced.matches || !ring || !show || !pin) {
        off();
        return;
      }
      const sy = scrollY;
      const r = ring.getBoundingClientRect();
      const p = pin.getBoundingClientRect();
      // Start: the portrait ring at scroll 0 (viewport = document there).
      const x0 = r.left;
      const y0 = r.top + sy;
      const d0 = r.width;
      // End: the scroll at which Selected work pins, and the landing ring's
      // center and size in the viewport then (offsets inside the pin don't
      // change while it's pinned). A scene shown as its render lands on the
      // render's own ring; a scene led by its product screen hides the
      // render, so the light lands on the rail's first stop, the ring that
      // marks that case study.
      const end = show.getBoundingClientRect().top + sy;
      const s = still?.getBoundingClientRect();
      const t = stop?.getBoundingClientRect();
      let cx: number, cy: number, d1: number;
      if (s && s.width > 0) {
        cx = s.left + s.width * SCENE_RING.x;
        cy = s.top - p.top + s.height * SCENE_RING.y;
        d1 = s.width * SCENE_RING.r * 2;
      } else if (t && t.width > 0) {
        cx = t.left + t.width / 2;
        cy = t.top - p.top + t.height / 2;
        d1 = t.width;
      } else {
        off();
        return;
      }
      const set = (k: string, v: number) => el.style.setProperty(k, `${v}`);
      set("--hx", x0);
      set("--hy", y0);
      set("--hd", d0);
      set("--hdx", cx - (x0 + d0 / 2));
      set("--hdy", cy - (y0 + d0 / 2));
      set("--hk", d1 / d0);
      set("--hend", end);
      root.dataset.handoff = "";
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    void document.fonts.ready.then(measure);
    wide.addEventListener("change", measure);
    reduced.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", measure);
      reduced.removeEventListener("change", measure);
      delete root.dataset.handoff;
    };
  }, []);

  return <span ref={ref} className="ring-handoff" aria-hidden="true" />;
}
