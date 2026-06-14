"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";

import { setFlag } from "./_flags";

const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

// Hydration-safe read of the motion preference (no setState-in-effect).
function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

/**
 * The hero atmosphere — a slow liquid-light loop (Nano Banana still → Veo,
 * 1080p). The file is a baked PING-PONG (forward + reverse) so it loops with no
 * reset or jump. A generated still is always present as a next/image poster
 * (the no-JS / reduced-motion / pre-load frame); the video fades in over it
 * under full motion. mp4 (sharp h264) first so real browsers get the clean
 * source; webm is the fallback. Quiet, subordinate to the type.
 */
export function HeroMedia() {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFlag("heroVideo", !reduced);
  }, [reduced]);

  return (
    <div className="hero-media" aria-hidden="true">
      <Image
        src="/hero-still.jpg"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="hero-media-img"
      />
      {!reduced && (
        <video
          className={`hero-video ${ready ? "is-ready" : ""}`}
          autoPlay
          muted
          loop
          playsInline
          poster="/hero-still.jpg"
          onCanPlay={() => setReady(true)}
        >
          <source src="/hero-loop.mp4" type="video/mp4" />
          <source src="/hero-loop.webm" type="video/webm" />
        </video>
      )}
    </div>
  );
}
