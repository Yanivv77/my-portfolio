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
  /** Each project holds this long before the next one comes in on its own
   * (the active thumbnail's ring fills over it). */
  autoS: 8,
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
  /**
   * The shader aura, the site's instrument (WebGL, over the CSS fields).
   * The signal on the lit rule moves on a critically damped spring to a
   * column gutter, lands there with a flare on that mark, holds, and fades,
   * leaving a faint memory of where it last read.
   *
   * On its own: how many columns a reading crosses, the quiet between
   * readings, the wait before the first, how much of the grid (from the
   * left, clear of the portrait ring) they may cross, and the spring's
   * stiffness (rad/s; settles in about 4/ω seconds). Following the pointer
   * (desktop): a stiffer spring, how long the pointer must rest before the
   * signal fades, and how long after the pointer's last move readings on
   * its own resume. The signal's fade in, its brightness while gliding
   * (dimmer than its landing, so the landing is the beat), its hold after
   * landing, its fade out, and the glow it keeps on the last-read mark at
   * rest. The marks: the afterglow's time constant (visible ~3x that), the
   * landing flare, the memory left at the last mark, and the landing flash
   * (held near white, then a time constant to fade). The landing pulse: how
   * long its front takes to reach the rule's far end, and how strong it is
   * after a reading on its own and under a moving pointer (the sweep's
   * homecoming is full strength). How bright the beam
   * stays under the last-read mark at rest. Where the signal
   * rests when the light is still (phones, reduced motion), as a fraction of
   * the content column (snapped to the nearest mark), and how bright. The
   * calibration sweep (once per session, first load): when it starts, its
   * spring, its pause on the far mark, and where it lands (fraction of the
   * grid). The breath kept between the lowest light and the page's first
   * line of text (CSS pixels). The rule's gap below the header (CSS pixels),
   * the frame cap, and the resolution as a fraction of the device pixels
   * (whole, for a crisp 1px rule).
   */
  shader: {
    columns: [3, 4],
    quietS: [8, 12],
    firstS: 2,
    reach: 0.67,
    springAuto: 3.2,
    springPointer: 7,
    pointerRestS: 1.2,
    autoAfterPointerS: 5,
    fadeInS: 0.35,
    glideStrength: 0.55,
    holdS: 0.7,
    fadeOutS: 0.9,
    restSpot: 0.6,
    sweepAtS: 0.9,
    springSweep: 5.5,
    sweepHoldS: 0.12,
    sweepLandAt: 0.33,
    sweepTrail: 1,
    clearBreathPx: 8,
    // The light field: its frame rate while only it drifts, how quickly it
    // follows the signal or the pointer (time constant), the moment shown
    // on still screens, and how long a landing's wave takes to fall down it.
    fieldFps: 30,
    fieldEaseS: 0.9,
    fieldStillS: 12,
    waveS: 1.4,
    afterglowS: 1.1,
    flare: 2.5,
    memory: 0.6,
    flashHoldS: 0.55,
    flashS: 0.3,
    pulseS: 0.55,
    pulseAuto: 0.7,
    pulsePointer: 0.35,
    beamRest: 0.45,
    restAt: 0.4,
    restStrength: 0.3,
    ruleGapPx: 16,
    fps: 60,
    scale: 1,
  },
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
