"use client";

/**
 * Client island for Watch it decide (needs clicks, timers and an
 * IntersectionObserver). It never renders content: every run is already in
 * the server HTML, finished.
 *
 * - Picking an email shows its run and replays it: the email lands, each
 *   step lights up and "thinks" briefly before its result shows, then the
 *   outcome rises in. The first run replays once when the section comes
 *   into view.
 * - Reduced motion: runs switch instantly, already finished.
 * - The outcome is announced to screen readers when a run finishes.
 */

import { useEffect, useRef } from "react";

import { trace } from "@/lib/motion-tokens";

// motion-id: replay-run
export function AgentReplayController() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>("[data-replay]");
    if (!root) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const picks = Array.from(
      root.querySelectorAll<HTMLButtonElement>(".replay-pick"),
    );
    const runs = Array.from(root.querySelectorAll<HTMLElement>(".run"));
    const live = root.querySelector<HTMLElement>("[data-replay-live]");
    let timers: ReturnType<typeof setTimeout>[] = [];
    let played = false;

    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };

    const finish = (run: HTMLElement) => {
      run.removeAttribute("data-replaying");
      run.dataset.step = "done";
      const title = run.querySelector(".run-outcome-title")?.textContent;
      if (live && title) live.textContent = `${title}.`;
    };

    const play = (run: HTMLElement) => {
      clear();
      const parts = Array.from(run.querySelectorAll<HTMLElement>("[data-at]"));
      parts.forEach((p) => {
        p.removeAttribute("data-shown");
        p.removeAttribute("data-done");
      });
      if (reduced) return finish(run);
      run.dataset.replaying = "";
      run.dataset.step = "0";
      if (live) live.textContent = "";
      let t = 120;
      for (const p of parts) {
        const isStep = p.classList.contains("run-step");
        timers.push(setTimeout(() => (p.dataset.shown = ""), t));
        // A step "thinks" (its ring pulses) before its result shows.
        t += isStep ? trace.stepMs : trace.minStepMs;
        timers.push(setTimeout(() => (p.dataset.done = ""), t));
        t += trace.minStepMs;
      }
      timers.push(setTimeout(() => finish(run), t));
    };

    const select = (id: string) => {
      picks.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.case === id)),
      );
      let current: HTMLElement | undefined;
      for (const r of runs) {
        const on = r.dataset.case === id;
        r.toggleAttribute("data-on", on);
        r.hidden = !on;
        if (on) current = r;
      }
      if (!current) return;
      play(current);
      // Stacked layout (phones): the run is below the list, so bring its
      // top into view; the replay plays where the visitor can see it.
      const top = current.getBoundingClientRect().top;
      if (top > window.innerHeight * 0.55 || top < 0) {
        const header =
          document.querySelector<HTMLElement>(".site-header")?.offsetHeight ??
          0;
        window.scrollTo({
          top: window.scrollY + top - header - 16,
          behavior: reduced ? "auto" : "smooth",
        });
      }
    };

    const onClick = (e: Event) => {
      const btn = (e.target as Element).closest<HTMLButtonElement>(
        ".replay-pick",
      );
      if (!btn?.dataset.case) return;
      played = true;
      select(btn.dataset.case);
    };

    // The first run replays once, when most of the stage is on screen.
    const stage = root.querySelector(".replay-stage");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || played) return;
        played = true;
        io.disconnect();
        const first = runs.find((r) => r.hasAttribute("data-on"));
        if (first) play(first);
      },
      { threshold: 0.45 },
    );
    if (stage && !reduced) io.observe(stage);

    root.addEventListener("click", onClick);
    root.dataset.ready = "";
    return () => {
      clear();
      io.disconnect();
      root.removeEventListener("click", onClick);
    };
  }, []);

  return <span ref={anchor} hidden />;
}
