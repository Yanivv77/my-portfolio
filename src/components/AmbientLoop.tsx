"use client";

/**
 * Client island for a decorative background loop (the browser APIs it needs:
 * IntersectionObserver, visibility, video). The server renders the still and
 * an empty, muted <video data-mp4 data-webm>; this only attaches sources and
 * plays while the loop is on screen and the tab is visible, then fades the
 * video in over the still on its first `playing`. Never under reduced motion
 * or Save-Data, and nothing loads before it scrolls near the viewport.
 */

import { useEffect, useRef } from "react";

// motion-id: ambient-loop
export function AmbientLoop() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = anchor.current?.closest<HTMLElement>("[data-ambient]");
    const video = host?.querySelector<HTMLVideoElement>("video");
    if (!host || !video) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;
    if (reduced || saveData) return;

    let inView = false;
    const sync = () => {
      if (!inView || document.hidden) {
        if (!video.paused) video.pause();
        return;
      }
      if (!video.dataset.ready) {
        video.dataset.ready = "1";
        for (const [type, src] of [
          ["video/webm", video.dataset.webm],
          ["video/mp4", video.dataset.mp4],
        ] as const) {
          if (!src) continue;
          const s = document.createElement("source");
          s.type = type;
          s.src = src;
          video.append(s);
        }
        video.addEventListener(
          "playing",
          () => host.setAttribute("data-playing", ""),
          { once: true },
        );
        video.load();
      }
      video.play().catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        sync();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  return <span ref={anchor} hidden />;
}
