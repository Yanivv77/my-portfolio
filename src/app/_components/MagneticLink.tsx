"use client";

import { useRef, type ReactNode } from "react";

import { isFinePointer, prefersReducedMotion } from "./_flags";

/**
 * A primary action that leans toward the cursor and snaps back — the one
 * magnetic touch, reserved for the single CTA. Plain link under reduced motion
 * or coarse pointers. Always a real, keyboard-focusable anchor.
 */
export function MagneticLink({
  href,
  children,
  className,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isFinePointer()) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    el.style.setProperty("--mx", `${(e.clientX - cx) * 0.28}px`);
    el.style.setProperty("--my", `${(e.clientY - cy) * 0.22}px`);
  };
  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--mx", "0px");
    el.style.setProperty("--my", "0px");
  };

  return (
    <a
      ref={ref}
      href={href}
      className={`magnetic ${className ?? ""}`}
      aria-label={ariaLabel}
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      <span className="magnetic-inner">{children}</span>
    </a>
  );
}
