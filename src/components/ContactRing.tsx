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

function webgl(canvas: HTMLCanvasElement) {
  try {
    return canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return null;
  }
}

export function ContactRing() {
  const host = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    const orb = el?.parentElement;
    if (!el || !orb) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let scene: ContactRingScene | null = null;
    let loading = false;
    let ready = false;
    let visible = false;
    let gone = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (visible && !loading) {
          loading = true;
          const canvas = document.createElement("canvas");
          const gl = webgl(canvas);
          if (!gl) return;
          void import("./contact-ring-scene").then(
            async ({ createContactRingScene }) => {
              if (gone) return;
              scene = createContactRingScene(el, canvas, gl, {
                coarse: matchMedia("(pointer: coarse)").matches,
              });
              try {
                await scene.ready;
              } catch {
                // The CSS ring stays.
                if (!gone) scene.dispose();
                scene = null;
                return;
              }
              if (gone) return;
              ready = true;
              orb.dataset.gl = "";
              if (visible) scene.start();
            },
          );
          return;
        }
        if (!ready) return;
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
