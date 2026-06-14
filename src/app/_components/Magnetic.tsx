"use client";

import { useRef, type ReactNode } from "react";

/**
 * Pointer-magnetic wrapper. On pointer move it nudges its child toward the
 * cursor by `strength` of the offset, snapping back on leave. Transform is
 * written straight to the node (no React state, no effect) so it's cheap and
 * sidesteps the compiler's set-state-in-effect rules. Honors reduced motion by
 * reading the global motion flag set by SiteMotion. Pointer-only by nature, so
 * touch devices simply never trigger it.
 */
export function Magnetic({
  children,
  className = "",
  strength = 0.3,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || window.__motion?.reduced) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };

  const reset = () => {
    const el = ref.current;
    if (el) el.style.transform = "";
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className}`}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </span>
  );
}
