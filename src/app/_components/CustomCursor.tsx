"use client";

import { useEffect } from "react";

import { isFinePointer, prefersReducedMotion, setFlag } from "./_flags";

const INTERACTIVE = "a, button, [data-cursor], [role='button']";

/**
 * A precise instrument, not a gimmick: an instant inner dot (where the system
 * thinks you are) trailed by a lerping ring (where you're going) that opens
 * over anything interactive. Decorative and inert — pointer-events: none,
 * aria-hidden, outside the React tree. Off under reduced motion or coarse
 * pointers; the native cursor returns untouched.
 */
export function CustomCursor() {
  useEffect(() => {
    if (prefersReducedMotion() || !isFinePointer()) {
      setFlag("cursor", false);
      return;
    }

    const root = document.documentElement;
    const ring = document.createElement("div");
    const dot = document.createElement("div");
    ring.className = "cursor-ring";
    dot.className = "cursor-dot";
    ring.setAttribute("aria-hidden", "true");
    dot.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    root.classList.add("cursor-hidden");
    setFlag("cursor", true);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.setProperty("--x", `${mx}px`);
      dot.style.setProperty("--y", `${my}px`);
      if (!visible) {
        visible = true;
        root.classList.add("cursor-on");
      }
    };
    const onOver = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.(INTERACTIVE)) ring.classList.add("is-active");
    };
    const onOut = (e: Event) => {
      const t = e.target as Element | null;
      if (t?.closest?.(INTERACTIVE)) ring.classList.remove("is-active");
    };
    const onLeave = () => {
      visible = false;
      root.classList.remove("cursor-on");
    };
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.setProperty("--x", `${rx}px`);
      ring.style.setProperty("--y", `${ry}px`);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ring.remove();
      dot.remove();
      root.classList.remove("cursor-hidden", "cursor-on");
      setFlag("cursor", false);
    };
  }, []);

  return null;
}
