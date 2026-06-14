"use client";

import { useEffect, useRef } from "react";

import type { Metric as MetricType } from "@/lib/projects";
import { prefersReducedMotion } from "./_flags";

function format(value: number, decimals = 0): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * A number that ticks into place when it enters view — a seam detail, not a
 * hero-metric template. SSR renders the final value, so it is correct with no
 * JS and for reduced-motion users; the count-up is pure enhancement.
 */
export function Metric({ metric }: { metric: MetricType }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefix = metric.prefix ?? "";
  const final = `${prefix}${format(metric.to, metric.decimals)}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const io = new IntersectionObserver(
      (entries, obs) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        obs.disconnect();

        const start = performance.now();
        const DUR = 1100;
        const ease = (t: number) => 1 - Math.pow(1 - t, 3);
        el.textContent = `${prefix}${format(0, metric.decimals)}`;
        const tick = (now: number) => {
          const p = Math.min((now - start) / DUR, 1);
          el.textContent = `${prefix}${format(metric.to * ease(p), metric.decimals)}`;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = final;
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [metric, final, prefix]);

  return (
    <span className="metric">
      <span className="metric-figure mono">
        <span ref={ref} aria-hidden="true">
          {final}
        </span>
        <span className="metric-unit" aria-hidden="true">
          {metric.unit}
        </span>
      </span>
      <span className="sr-only">
        {final} {metric.unit}, {metric.label}
      </span>
      <span className="metric-label" aria-hidden="true">
        {metric.label}
      </span>
    </span>
  );
}
