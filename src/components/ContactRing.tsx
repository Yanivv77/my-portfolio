"use client";

/**
 * Client island, because WebGL and IntersectionObserver live in the browser:
 * brings the open ring to life as a 3D orbit of light (contact-ring-scene).
 *
 * - three.js is fetched only when the ring nears the screen, so it never
 *   weighs on the first load;
 * - it renders only while the ring is on screen;
 * - under reduced motion, or without WebGL, nothing loads and the CSS ring
 *   underneath stays as it is.
 *
 * Renders an empty host; the parent's data-gl flag lets CSS step its own
 * ring aside once the scene is drawing.
 */

import { useEffect, useRef } from "react";

import type { ContactRingScene } from "./contact-ring-scene";

function webglAvailable(): boolean {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function ContactRing() {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    const orb = el?.parentElement;
    if (!el || !orb) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!webglAvailable()) return;

    let scene: ContactRingScene | null = null;
    let loading = false;
    let visible = false;
    let gone = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible && !scene && !loading) {
          loading = true;
          void import("./contact-ring-scene").then(
            ({ createContactRingScene }) => {
              if (gone) return;
              scene = createContactRingScene(el, {
                coarse: matchMedia("(pointer: coarse)").matches,
              });
              orb.dataset.gl = "";
              if (visible) scene.start();
            },
          );
          return;
        }
        if (visible) scene?.start();
        else scene?.stop();
      },
      // Start loading a little before it scrolls in.
      { rootMargin: "200px 0px" },
    );
    io.observe(orb);

    return () => {
      gone = true;
      io.disconnect();
      scene?.dispose();
      delete orb.dataset.gl;
    };
  }, []);

  return <span ref={host} className="contact-gl" aria-hidden="true" />;
}
