"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Fades children in (opacity 0 → 1) after `delay`. prefers-reduced-motion is
 * handled in CSS (the `.js-fade` rule forces opacity:1 / no transition), so this
 * only ever schedules the one state change inside a timer.
 */
export function FadeIn({
  children,
  delay = 0,
  duration = 1000,
  className = "",
  style,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`js-fade ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transitionProperty: "opacity",
        transitionTimingFunction: "ease",
        transitionDuration: `${duration}ms`,
        willChange: "opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
