"use client";

import { useEffect, useRef } from "react";

import { setFlag } from "./_flags";

/**
 * THE SIGNATURE. A wordmark that the system renders and the system moves.
 *
 *  - It sets its own width axis so the name fills the viewport exactly, and
 *    re-fits on resize. Type that measures itself against the screen.
 *  - It breathes: scroll velocity compresses the width + weight axes in real
 *    time, then it eases back to its resting, settled state. Something static
 *    type cannot do.
 *  - Intro: it expands from condensed into place once — the mechanic, previewed.
 *  - Reduced motion / no JS: it is simply there, at rest. Still excellent.
 *
 * Everything else on the page whispers so this can be the one loud thing.
 */

const REST_WDTH = 125;
const MIN_WDTH = 100; // gentle compression floor — calmer breathing
const REST_WGHT = 660;
const MIN_WGHT = 560;
// fill less of the width on big screens → more air, a calmer composition
const fillFor = (w: number) => (w >= 1024 ? 0.66 : w >= 640 ? 0.82 : 0.92);
const VELOCITY_MIN_VW = 768; // velocity breathing is off below this width

export function KineticName({ text }: { text: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const elRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const el = elRef.current;
    if (!wrap || !el) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let wdth = reduced ? REST_WDTH : 86;
    let wght = reduced ? REST_WGHT : 520;
    const apply = () => {
      el.style.setProperty("--wdth", wdth.toFixed(1));
      el.style.setProperty("--wght", wght.toFixed(0));
    };
    apply();

    // Measure the intrinsic TEXT width (a Range), not the block's width —
    // the heading fills its column, so scrollWidth would lie.
    const textWidth = () => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    };

    // — Fit the name to the viewport width at the resting axis. —
    const fit = () => {
      const prevWdth = el.style.getPropertyValue("--wdth");
      el.style.setProperty("--wdth", String(REST_WDTH));
      el.style.fontSize = "100px";
      // two refining passes — glyph advance isn't perfectly linear in size
      for (let i = 0; i < 2; i++) {
        const measured = textWidth();
        if (!measured) break;
        const target = wrap.clientWidth * fillFor(window.innerWidth);
        const next = parseFloat(el.style.fontSize) * (target / measured);
        el.style.fontSize = `${next.toFixed(2)}px`;
      }
      el.style.setProperty("--wdth", prevWdth || String(wdth));
    };

    let ro: ResizeObserver | null = null;
    const ready = () => {
      fit();
      // opacity is owned by CSS (html.js fade-in) so the name is never gated
      // behind JS that might fail; here we only handle sizing + axis motion.
      ro = new ResizeObserver(() => fit());
      ro.observe(wrap);
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(ready);
    } else {
      ready();
    }

    // — Reduced motion stops here: sized, settled, no scroll reaction. —
    if (reduced) {
      el.style.setProperty("--wdth", String(REST_WDTH));
      el.style.setProperty("--wght", String(REST_WGHT));
      setFlag("velocity", false);
      return () => ro?.disconnect();
    }

    // Velocity breathing is a desktop affordance — off on small viewports so
    // the layout stays calm and deliberate there.
    setFlag("velocity", window.innerWidth >= VELOCITY_MIN_VW);

    // — Intro: expand from condensed into the resting axis, once. —
    const introStart = performance.now();
    const INTRO_MS = 1150;
    const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

    // — Scroll-velocity breathing. —
    let lastScroll = window.scrollY;
    let vel = 0; // smoothed
    let introDone = false;
    let raf = 0;

    const frame = (now: number) => {
      // velocity (exponential moving average of scroll delta)
      const y = window.scrollY;
      const delta = y - lastScroll;
      lastScroll = y;
      vel += (Math.abs(delta) - vel) * 0.18;
      // gate velocity off on small viewports (re-checked live for resizes)
      const v =
        window.innerWidth >= VELOCITY_MIN_VW ? Math.min(vel / 55, 1) : 0;

      if (!introDone) {
        const p = easeOutExpo((now - introStart) / INTRO_MS);
        const introWdth = 86 + (REST_WDTH - 86) * p;
        const introWght = 520 + (REST_WGHT - 520) * p;
        // blend toward velocity reaction as the intro completes
        wdth = introWdth - (REST_WDTH - MIN_WDTH) * v * p;
        wght = introWght - (REST_WGHT - MIN_WGHT) * v * p;
        if (p >= 1) introDone = true;
      } else {
        const targetWdth = REST_WDTH - (REST_WDTH - MIN_WDTH) * v;
        const targetWght = REST_WGHT - (REST_WGHT - MIN_WGHT) * v;
        // ease toward target so it settles, never snaps
        wdth += (targetWdth - wdth) * 0.12;
        wght += (targetWght - wght) * 0.12;
      }
      apply();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [text]);

  return (
    <div ref={wrapRef} className="kinetic-wrap">
      <h1 ref={elRef} className="kinetic-name" aria-label={text}>
        {text}
      </h1>
    </div>
  );
}
