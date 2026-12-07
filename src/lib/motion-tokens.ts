/**
 * The only motion values the site uses. CSS reads the same numbers through the
 * custom properties emitted by `motionCssVars` (set on <html> in the layout),
 * so JS and CSS motion can't drift apart.
 */

export const duration = {
  /** Press, toggle, icon swap. */
  micro: 0.12,
  /** Hover, tooltip, a trace line typing in. */
  ui: 0.2,
  /** Drawer, card expand. */
  panel: 0.28,
  /** Scroll-in of large text and media. */
  reveal: 0.6,
} as const;

export const easing = {
  /** Default for anything entering. */
  out: [0.22, 1, 0.36, 1],
  /** Panels and sheets. */
  drawer: [0.32, 0.72, 0, 1],
  /** Slow ambient pulses (the portrait's ring light): symmetric. */
  breathe: [0.45, 0, 0.55, 1],
} as const;

/** One breath of the portrait's ring light. */
export const breatheS = 6;

/** One orbit of the light around the About link's edge (constant speed). */
export const orbitS = 7;

export const spring = {
  ui: { type: "spring", stiffness: 400, damping: 32, bounce: 0 },
} as const;

/** The AI Customer Support case's decision replay ("Watch it decide"). */
export const trace = {
  /** Gap between lines when the recording has no timings. */
  stepMs: 650,
  /** Clamp on real recorded gaps so the loop stays watchable. */
  minStepMs: 280,
  maxStepMs: 1400,
  /** Hold on the finished run before looping. */
  holdMs: 3200,
} as const;

/** Scroll reveals and the line-masked heading reveal. */
export const reveal = {
  /** Fraction of the viewport a block must clear before it reveals. */
  at: 0.08,
  /** How far a block rises as it fades in. */
  rise: "20px",
  /** Between lines of a split heading. */
  lineStagger: 0.05,
} as const;

/** Selected work: one case study per scene, driven by scroll. */
export const showcase = {
  /** Crossfade between scenes (media, color world, copy). */
  sceneS: 0.9,
  /** Copy lines rise in after the media, staggered. */
  copyStaggerS: 0.06,
  /** How far the copy rises when a scene enters. */
  rise: "14px",
} as const;

/** Opening a case study from Selected work: the circle of light. */
export const portal = {
  /** The circle grows from the object to the far corner. */
  s: 1.1,
  /** Slow start so the circle is seen opening, then it sweeps out. */
  ease: [0.7, 0, 0.25, 1],
} as const;

/**
 * The aura behind every page: each field of light drifts on its own slow
 * period (unrelated lengths, so the pattern never visibly repeats), and the
 * cool field changes color with the world in view.
 */
export const aura = {
  driftS: [23, 31, 37],
  worldS: 1.6,
} as const;

/** Selected work: one rise (or fall) of a product screen floating. */
export const floatS = 4;

/** Exits run ~20% faster than entrances. */
export const exitFactor = 0.8;

export const lenis = {
  lerp: 0.1,
  wheelMultiplier: 1,
} as const;

const bezier = (e: readonly number[]) => `cubic-bezier(${e.join(", ")})`;

export const motionCssVars = {
  "--dur-micro": `${duration.micro}s`,
  "--dur-ui": `${duration.ui}s`,
  "--dur-panel": `${duration.panel}s`,
  "--dur-reveal": `${duration.reveal}s`,
  "--dur-ui-exit": `${duration.ui * exitFactor}s`,
  "--reveal-rise": reveal.rise,
  "--dur-scene": `${showcase.sceneS}s`,
  "--stagger-copy": `${showcase.copyStaggerS}s`,
  "--scene-rise": showcase.rise,
  /** Reduced motion: keyframes jump to their end state. */
  "--dur-instant": "0.01ms",
  "--ease-out": bezier(easing.out),
  "--ease-drawer": bezier(easing.drawer),
  "--ease-breathe": bezier(easing.breathe),
  "--dur-breathe": `${breatheS}s`,
  "--dur-orbit": `${orbitS}s`,
  "--dur-portal": `${portal.s}s`,
  "--ease-portal": bezier(portal.ease),
  "--dur-drift-1": `${aura.driftS[0]}s`,
  "--dur-drift-2": `${aura.driftS[1]}s`,
  "--dur-drift-3": `${aura.driftS[2]}s`,
  "--dur-world": `${aura.worldS}s`,
  "--dur-float": `${floatS}s`,
} as const;
