/**
 * The palette: the only place a color value is written. OKLCH throughout.
 * CSS reads these through custom properties emitted by `colorCssVars` (set on
 * <html> in the layout, next to the motion vars); places that can't read CSS
 * (OG images, the browser theme color) take sRGB hex via `hex()`.
 *
 * "Clean instrument": deep blue-slate lit by slow fields of light (the aura),
 * cool near-white ink with cool greys under it, and one warm signal: the
 * orange accent (and the ring's light). Everything else stays cool, so the
 * warm things are the ones the eye finds. Teal means "a human is in the loop". Amber is reserved
 * for TODO highlights so they never read as part of the design.
 * Contrast is checked by scripts/check-tokens.mjs (AA for every text pair).
 */

type Oklch = readonly [l: number, c: number, h: number, alpha?: number];

export const palette = {
  // Deep blue ink, not black: the room the ring light glows in. One ink
  // family for the page, its surfaces, the sticky bars and the shader
  // aura's ground, so nothing sits on a slightly different blue.
  bg: [0.19, 0.04, 256],
  "bg-raise": [0.225, 0.04, 256],
  "bg-sunk": [0.16, 0.035, 256],
  // Sticky bars: solid. Any translucency let the headings scrolling under
  // them show through (0.86, then 0.95 were both still readable).
  "bg-glass": [0.19, 0.04, 256, 1],
  fg: [0.965, 0.006, 250],
  // Secondary and tertiary text, each a step under the one above.
  "fg-muted": [0.88, 0.012, 255],
  "fg-dim": [0.83, 0.014, 255],
  line: [0.965, 0.006, 250, 0.11],
  "line-strong": [0.965, 0.006, 250, 0.26],
  accent: [0.72, 0.17, 45],
  "accent-ink": [0.17, 0.008, 255],
  "accent-wash": [0.72, 0.17, 45, 0.16],
  teal: [0.76, 0.11, 170],
  "teal-wash": [0.76, 0.11, 170, 0.08],
  "teal-line": [0.76, 0.11, 170, 0.45],
  todo: [0.78, 0.13, 75, 0.7],
  "todo-ink": [0.86, 0.1, 80],
  "todo-wash": [0.78, 0.13, 75, 0.14],
  scrim: [0.13, 0.008, 255, 0.72],
  "scrim-strong": [0.13, 0.008, 255, 0.9],
  "on-scrim": [0.98, 0.004, 250],
  "on-scrim-line": [0.98, 0.004, 250, 0.24],
  shadow: [0.08, 0.01, 255, 0.55],
  /**
   * Home showcase and case pages: one world per case study, each a small
   * step of the page's own navy (deeper, as is, lighter) so the projects
   * differ without leaving the palette. Their glow is the one accent.
   */
  "world-estate": [0.175, 0.045, 262],
  "glow-estate": [0.72, 0.17, 45],
  "world-idearank": [0.21, 0.04, 248],
  "glow-idearank": [0.72, 0.17, 45],
  "world-form": [0.2, 0.042, 241],
  "glow-form": [0.72, 0.17, 45],
  "world-support": [0.19, 0.045, 255],
  "glow-support": [0.72, 0.17, 45],
  /** The UI's ring of light (portrait, thumbnails, rail, focus): the accent. */
  ring: [0.72, 0.17, 45],
  "ring-glow": [0.72, 0.17, 45, 0.16],
  /** The background shader's and contact orbit's warm light (WebGL only). */
  "ring-light": [0.86, 0.09, 70],
  /**
   * The aura: wide, slow fields of light behind every page. Warm is the ring
   * light spilling from the portrait; ember is the accent, low; the cool
   * field takes the color of the world in view.
   */
  "aura-warm": [0.74, 0.12, 62, 0.26],
  "aura-ember": [0.66, 0.17, 42, 0.2],
  "aura-support": [0.62, 0.13, 250, 0.34],
  "aura-estate": [0.6, 0.12, 262, 0.3],
  "aura-idearank": [0.64, 0.11, 242, 0.3],
  "aura-form": [0.63, 0.11, 235, 0.3],
  /**
   * The shader aura, the site's instrument (WebGL; the fields above are its
   * fallback). Its ground is the page ink (bg), so the hero, the sticky bars
   * and Selected work differ only in brightness. A pale steel light for the
   * lit rule and its marks; the light it casts starts cyan-white at the rule
   * and deepens to blue as it falls (steel there reads as fog). Alpha unused.
   */
  "aura-ground": [0.19, 0.04, 256],
  "aura-light": [0.86, 0.07, 235],
  "aura-cyan": [0.8, 0.09, 215],
  "aura-pool": [0.62, 0.13, 250],
  /**
   * A neutral of the ink's lightness: case pages fade their colour world
   * through it, so red never passes through plum on its way to the blue.
   */
  "ink-neutral": [0.19, 0, 0],
} as const satisfies Record<string, Oklch>;

export type ColorToken = keyof typeof palette;

export function css([l, c, h, a]: Oklch): string {
  return a === undefined
    ? `oklch(${l} ${c} ${h})`
    : `oklch(${l} ${c} ${h} / ${a})`;
}

/** OKLCH → linear sRGB → gamma-encoded sRGB channels (0–1, clamped). */
export function srgb([l, c, h]: Oklch): [number, number, number] {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr);
  const b = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  const enc = (x: number) => {
    const v = Math.min(1, Math.max(0, x));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  };
  return [enc(lin[0]!), enc(lin[1]!), enc(lin[2]!)];
}

/** Opaque sRGB hex of a token (alpha ignored), for OG images and theme-color. */
export function hex(token: ColorToken): string {
  return (
    "#" +
    srgb(palette[token])
      .map((v) =>
        Math.round(v * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export const colorCssVars = Object.fromEntries(
  Object.entries(palette).map(([k, v]) => [`--${k}`, css(v)]),
) as Record<`--${ColorToken}`, string>;
