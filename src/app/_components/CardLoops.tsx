"use client";

/**
 * Client island for the case cards' hover loops (pointer events and video).
 * A card whose teaser is a render carries its scene loop in
 * `data-loop-mp4/webm`; on hover the loop is created once, plays and fades
 * in over the still, and pauses when the pointer leaves. Fine pointers only,
 * never under reduced motion or Save-Data. Renders nothing.
 */

import { useEffect } from "react";

// motion-id: card-loop
export function CardLoops() {
  useEffect(() => {
    const ok =
      window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches &&
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData !== true;
    if (!ok) return;

    const mediaOf = (t: EventTarget | null) =>
      (t as Element | null)
        ?.closest?.("[data-case-card]")
        ?.querySelector<HTMLElement>(".card-media[data-loop-mp4]") ?? null;

    const onOver = (e: PointerEvent) => {
      const media = mediaOf(e.target);
      if (!media) return;
      let video = media.querySelector<HTMLVideoElement>("video");
      if (!video) {
        video = document.createElement("video");
        video.className = "card-loop";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.tabIndex = -1;
        video.setAttribute("aria-hidden", "true");
        for (const [type, src] of [
          ["video/webm", media.dataset.loopWebm],
          ["video/mp4", media.dataset.loopMp4],
        ] as const) {
          if (!src) continue;
          const s = document.createElement("source");
          s.type = type;
          s.src = src;
          video.append(s);
        }
        video.addEventListener("playing", () =>
          media.setAttribute("data-playing", ""),
        );
        media.append(video);
      }
      video.play().catch(() => {});
    };

    const onOut = (e: PointerEvent) => {
      const media = mediaOf(e.target);
      if (!media) return;
      const card = media.closest("[data-case-card]");
      if (card?.contains(e.relatedTarget as Node | null)) return;
      media.removeAttribute("data-playing");
      media.querySelector("video")?.pause();
    };

    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return null;
}
