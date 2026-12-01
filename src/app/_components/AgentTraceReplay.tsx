"use client";

/**
 * Replays the server-rendered agent trace line by line. Client-only because
 * it needs IntersectionObserver, visibilitychange, timers and hover/focus.
 *
 * The HTML arrives in its final state (every line visible), so the trace is
 * complete without JS and under reduced motion. Only after hydration, and
 * only when motion is allowed, does this mark the panel `data-replaying`,
 * which hands line visibility to `data-shown` (CSS does the animating).
 * It runs only while on screen, the tab is visible and nobody is hovering or
 * focused inside it; pausing freezes the current frame.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

import { trace as tokens } from "@/lib/motion-tokens";

export function AgentTraceReplay({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [replaying, setReplaying] = useState(false);

  // motion-id: trace-replay, trace-toggle
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const steps = Array.from(
      root.querySelectorAll<HTMLElement>("[data-line], [data-result]"),
    );
    if (steps.length === 0) return;
    const status = root.querySelector<HTMLElement>("[data-trace-status]");

    // Gap before each step: the recorded delta when known, else a constant.
    const stamp = (el?: HTMLElement) =>
      el?.dataset.t ? Number(el.dataset.t) : undefined;
    const gaps = steps.map((el, i) => {
      const t = stamp(el);
      const prev = stamp(steps[i - 1]);
      if (t === undefined || prev === undefined) return tokens.stepMs;
      return Math.min(tokens.maxStepMs, Math.max(tokens.minStepMs, t - prev));
    });

    let next = 0;
    let timer: number | undefined;
    let inView = false;
    let held = false; // hover or focus inside
    let stopped = false; // the visitor pressed Pause
    const toggle = toggleRef.current;

    const setStatus = (s: "running" | "paused" | "done") => {
      root.dataset.state = s;
      if (status)
        status.textContent =
          s === "paused" ? "Paused" : s === "done" ? "Done" : "Replaying";
    };

    const reset = () => {
      for (const el of steps) delete el.dataset.shown;
      next = 0;
    };

    const tick = () => {
      timer = undefined;
      if (next < steps.length) {
        steps[next]!.dataset.shown = "";
        next++;
        if (next === steps.length) setStatus("done");
        schedule(next < steps.length ? gaps[next]! : tokens.holdMs);
      } else {
        reset();
        setStatus("running");
        schedule(gaps[0]!);
      }
    };

    const schedule = (ms: number) => {
      if (timer === undefined && running()) timer = window.setTimeout(tick, ms);
    };

    const running = () => inView && !held && !stopped && !document.hidden;

    const update = () => {
      if (running()) {
        if (next < steps.length) setStatus("running");
        else setStatus("done");
        schedule(next < steps.length ? gaps[next]! : tokens.holdMs);
      } else {
        if (timer !== undefined) window.clearTimeout(timer);
        timer = undefined;
        if (held || stopped) setStatus("paused");
      }
    };

    // An explicit Pause/Play for the loop (it runs longer than 5 s).
    const onToggle = () => {
      stopped = !stopped;
      if (toggle) {
        toggle.textContent = stopped ? "Play replay" : "Pause replay";
      }
      if (stopped) setStatus("paused");
      update();
    };
    toggle?.addEventListener("click", onToggle);

    // Take over from the static final state: start from an empty panel.
    reset();
    root.dataset.replaying = "";
    setStatus("running");
    setReplaying(true);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        update();
      },
      { threshold: 0.25 },
    );
    io.observe(root);

    const hold = () => {
      held = true;
      update();
    };
    const release = () => {
      held = root.matches(":hover") || root.contains(document.activeElement);
      update();
    };
    root.addEventListener("pointerenter", hold);
    root.addEventListener("pointerleave", release);
    root.addEventListener("focusin", hold);
    // Focus moves after focusout fires; check where it landed a frame later.
    const onFocusOut = () => requestAnimationFrame(release);
    root.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", update);

    return () => {
      io.disconnect();
      if (timer !== undefined) window.clearTimeout(timer);
      root.removeEventListener("pointerenter", hold);
      root.removeEventListener("pointerleave", release);
      root.removeEventListener("focusin", hold);
      root.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", update);
      toggle?.removeEventListener("click", onToggle);
      delete root.dataset.replaying;
      delete root.dataset.state;
      for (const el of steps) delete el.dataset.shown;
    };
  }, []);

  return (
    // Focusable so keyboard users can pause it (focus holds the replay).
    <figure
      ref={ref}
      className="trace"
      data-trace=""
      tabIndex={0}
      aria-label={label}
    >
      {children}
      {/* Present from the first render (so the effect can wire it), shown
          only while the replay runs. */}
      <button
        ref={toggleRef}
        type="button"
        className="trace-toggle"
        hidden={!replaying}
      >
        Pause replay
      </button>
    </figure>
  );
}
