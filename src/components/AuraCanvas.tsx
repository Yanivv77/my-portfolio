"use client";

/**
 * Client island for the background light (it needs a canvas and WebGL). The
 * server renders the CSS aura around it; this starts the shader (./bg/light,
 * loaded on its own so it never weighs on first paint), which marks the aura
 * data-shader once its first frame is drawn so the CSS fields can step
 * aside. Without WebGL2 (or on a software GPU) the aura is marked
 * data-noshader and the still CSS version of the light shows instead.
 */

import { useEffect, useRef } from "react";

import { runConcept } from "./bg/runtime";

// motion-id: aura-shader
export function AuraCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>(".aura");
    if (!canvas || !host) return;
    let stop: (() => void) | null = null;
    let dead = false;
    void import("./bg/light").then(async ({ default: light }) => {
      if (dead) return;
      const started = await runConcept("light", light, canvas, host);
      if (dead) return started?.();
      stop = started;
      if (!stop) host.setAttribute("data-noshader", "");
    });
    return () => {
      dead = true;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="aura-canvas" />;
}
