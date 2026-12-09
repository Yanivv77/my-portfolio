"use client";

/**
 * Client island for the shader aura (it needs a canvas and WebGL). The
 * server renders the CSS aura around it; this starts the shader, which marks
 * the aura data-shader once its first frame is drawn so the CSS fields can
 * step aside. Without WebGL2 nothing changes and the CSS aura stays.
 *
 * Prototype tournament: ?bg=<id> runs a background concept from ./bg instead.
 */

import { useEffect, useRef } from "react";

import { startAuraShader } from "./aura-shader";
import { concepts } from "./bg";
import { runConcept } from "./bg/runtime";

// motion-id: aura-shader
export function AuraCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>(".aura");
    if (!canvas || !host) return;
    // The louvre light is the site's background; ?bg=<id> previews another
    // concept, and ?bg=ruler the previous lit-rule shader.
    const id = new URLSearchParams(location.search).get("bg") ?? "louvre2";
    const load = concepts[id];
    // Without WebGL2 the CSS aura is the background (see globals.css).
    const fallBack = () => host.setAttribute("data-noshader", "");
    if (!load) {
      const stop = startAuraShader(canvas, host);
      if (!stop) fallBack();
      return stop ?? undefined;
    }
    let stop: (() => void) | null = null;
    let dead = false;
    host.dataset.bg = id ?? "";
    void load().then((c) => {
      if (dead) return;
      stop = runConcept(id!, c, canvas, host);
      if (!stop) fallBack();
    });
    return () => {
      dead = true;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="aura-canvas" />;
}
