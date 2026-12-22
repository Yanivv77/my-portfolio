"use client";

/**
 * Client island for a case-study demo recording. `preload="none"` means no
 * video bytes move until it's on screen; then it plays muted while visible and
 * pauses when scrolled away. Under reduced motion it never autoplays and the
 * button becomes the only way to start it. The transcript (text alternative)
 * is server rendered next to it and linked with aria-describedby.
 *
 * The poster is passed in as server-rendered children (a prioritized,
 * responsive next/image) rather than the `poster` attribute, which can't be
 * responsive and is discovered late. The video sits on top, transparent until
 * its first frame actually plays.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

export function DemoVideo({
  mp4,
  webm,
  width,
  height,
  title,
  describedBy,
  children,
}: {
  mp4: string;
  webm?: string;
  width: number;
  height: number;
  title: string;
  describedBy: string;
  /** The poster image, rendered underneath the video. */
  children: ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);

  // motion-id: demo-video
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && !userPaused.current) {
          v.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          v.pause();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play();
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  return (
    <>
      <div
        className="demo-frame"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <div className="demo-poster" aria-hidden="true">
          {children}
        </div>
        <video
          ref={ref}
          className="demo-video"
          data-started={started ? "" : undefined}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="none"
          aria-label={title}
          aria-describedby={describedBy}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onPlaying={() => setStarted(true)}
        >
          {webm ? <source src={webm} type="video/webm" /> : null}
          <source src={mp4} type="video/mp4" />
        </video>
      </div>
      {/* Under the frame, not on it: over the recording it covered the
        product's own controls. */}
      <div className="demo-bar">
        <button type="button" className="video-toggle" onClick={toggle}>
          {paused ? "Play demo" : "Pause demo"}
        </button>
      </div>
    </>
  );
}
