/**
 * The background: light through the grid. The hairline under the header is a
 * louvre whose slats are the 12 columns; a light above the page, over the
 * page's subject (the portrait, or a case study's render), falls through it
 * as soft shafts in haze, warming as they reach the ring, and the ring's glow
 * answers. Dust drifts in the light.
 *
 * Calm on purpose: no pointer interaction. The light only breathes, slowly,
 * as if clouds passed the source.
 *
 * Intro: the slats ease open left to right over ~2 s, the light rises with
 * them, then the dust drifts in. Scroll: the light dims to a low ambience
 * past the first screen. Text: over every visible text block the light drops
 * to 22% (every text colour keeps AA, measured) and no dust shows there.
 */
import type { Concept } from "./runtime";

let srcX = -1;
let ringLit = -1;
let litRing: HTMLElement | null = null;

const FRAG = `
uniform float uSrcX;

// One layer of dust: motes on a jittered grid, drifting up and swaying,
// twinkling slowly. cell: grid size (px), keep: share of cells with a mote.
float dust(vec2 p, float s, float t, float cell, float keep, float size, float seed) {
  vec2 drift = vec2(sin(t * 0.07 + seed) * 14.0, t * 7.0) * s;
  vec2 g = (p + drift) / (cell * s);
  vec2 c = floor(g);
  vec2 r = hash22(c + seed);
  vec2 sway = vec2(sin(t * 0.4 + r.x * 6.3), cos(t * 0.3 + r.y * 6.3)) * 0.12;
  vec2 pos = (c + 0.12 + 0.76 * r + sway) * cell * s - drift;
  float rad = (0.45 + size * r.y) * s;
  float m = smoothstep(rad + 0.7 * s, rad - 0.3 * s, length(p - pos));
  float on = step(1.0 - keep, hash12(c * 1.7 + seed));
  float tw = 0.5 + 0.5 * sin(t * (0.5 + r.x) + r.y * 40.0);
  return m * on * (0.35 + 0.65 * tw);
}

// Each scattered layer sits on its own turned grid, so no rows or columns
// line up between (or within) layers and the spread reads as random.
vec2 turn(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

// Soft points of light: a few round glows on a large jittered grid, kept
// away from the cell edges so none is clipped, drifting and pulsing slowly.
float glints(vec2 p, float s, float t, float cell, float keep, float seed) {
  vec2 drift = vec2(sin(t * 0.05 + seed) * 22.0, t * 3.5) * s;
  vec2 g = (p + drift) / (cell * s);
  vec2 c = floor(g);
  vec2 r = hash22(c + seed);
  vec2 pos = (c + 0.25 + 0.5 * r) * cell * s - drift;
  float rad = (3.0 + 9.0 * r.y) * s;
  float d = length(p - pos);
  float m = exp(-(d * d) / (rad * rad)) + 0.6 * exp(-(d * d) / (1.2 * s * s));
  float on = step(1.0 - keep, hash12(c * 2.3 + seed));
  float pulse = 0.5 + 0.5 * sin(t * (0.18 + 0.25 * r.x) + r.y * 30.0);
  return m * on * (0.35 + 0.65 * pulse);
}

void main() {
  vec2 p = px();
  float s = uCol.w;
  float P = colPitch();
  float ox = uCol.x;
  float top = uCol.z;
  float H = uRes.y;
  float t = uTime;
  float y = max(p.y - top, 0.0);
  float below = smoothstep(-1.0 * s, 10.0 * s, p.y - top);
  // A point source above the screen; each pixel's ray back to it crosses the
  // louvre line at u. Shafts fan out from there.
  vec2 src = vec2(uSrcX, -1.1 * H);
  float u = src.x + (p.x - src.x) * (top - src.y) / max(p.y - src.y, 1.0);
  float k = (u - ox) / P;
  float fr = fract(k);
  float ci = floor(k);

  // Intro: the slats ease open left to right (0.2 s start, 0.6 s stagger
  // across the column, 1.4 s each), the light rising with them.
  float across = clamp((u - uCol.x) / (uCol.y - uCol.x), 0.0, 1.0);
  float t0 = clamp((uIntro - 0.2 - 0.6 * across) / 1.4, 0.0, 1.0);
  float open = t0 * t0 * t0 * (t0 * (t0 * 6.0 - 15.0) + 10.0);

  // Soft shafts: wide gaps, edges that blur quickly as they fall.
  float ap = 0.1 + 0.26 * open;
  float soft = (8.0 * s + y * 0.07) / P;
  float shaft = smoothstep(0.5 - ap - soft, 0.5 - ap + soft, fr)
    * smoothstep(0.5 + ap + soft, 0.5 + ap - soft, fr);
  // Each shaft breathes on its own slow clock, as if clouds passed.
  float breathe = 0.72 + 0.28 * vnoise(vec2(ci * 1.37 + uSeed, t * 0.06));
  // With a subject, the light is a beam centred on it, the same on both
  // sides (not clipped by the content column); without one, the column.
  float inside = uRingC.z > 0.5
    ? exp(-pow((p.x - uRingC.x) / (1.7 * uRingC.z), 2.0))
    : smoothstep(uCol.x - 40.0 * s, uCol.x + 80.0 * s, u)
      * smoothstep(uCol.y + 40.0 * s, uCol.y - 80.0 * s, u);
  float haze = fbm(vec2(p.x / (560.0 * s) + t * 0.012, p.y / (420.0 * s) - t * 0.02));
  haze = 0.55 + 0.7 * haze;
  float fall = exp(-y / (0.7 * H)) * smoothstep(1.0 * H, 0.55 * H, p.y);
  float scrolled = 1.0 - 0.8 * smoothstep(0.0, 0.9 * H, uScroll.x);
  // A haze bed between shafts, so the light reads as one soft fall, not stripes.
  float beam = mix(0.4, 1.0, shaft) * breathe;
  // Aimed at the subject: the shafts reaching it are brightest.
  float focusU = src.x + (uRingC.x - src.x) * (top - src.y) / max(uRingC.y - src.y, 1.0);
  if (uRingC.z < 0.5) focusU = uCol.x + 0.62 * (uCol.y - uCol.x);
  float aim = exp(-pow((u - focusU) / (1.5 * P), 2.0));
  beam *= mix(0.3, 1.0, aim);
  float dText = textDist(p);
  float txt = textMask(dText, 0.22, 90.0);
  float clearOfText = (txt - 0.22) / 0.78;
  float pageK = uPage < 0.5 ? 1.0 : 0.55;
  // The light ends at its subject.
  float past = uRingC.z > 0.5
    ? smoothstep(uRingC.y + 3.2 * uRingC.z, uRingC.y + 1.0 * uRingC.z, p.y) : 1.0;
  float vol = beam * inside * fall * haze * below * scrolled * open * pageK * past;

  // Near the ring the light warms.
  float hasRing = step(0.5, uRingC.z);
  float dr = length(p - uRingC.xy);
  float warm = hasRing * exp(-pow(dr / (uRingC.z * 1.4), 2.0));
  // Amber light: pale warm at the louvre, deepening toward the orange accent
  // as it falls.
  vec3 cool = mix(mix(uRingCol, uAccent, 0.55), mix(uAccent, uAccent * vec3(0.9, 0.55, 0.35), 0.35), smoothstep(0.0, 0.65 * H, y));
  float warmLine = hasRing * aim * smoothstep(0.0, max(uRingC.y - top, 1.0), y) * 0.45;
  vec3 lightCol = mix(cool, uRingCol, max(0.7 * warm, warmLine));

  // Dust: a fine, dense layer and a few larger motes, drifting in once the
  // light is up. Only in the aimed light around the subject, inside the
  // first screen's stage; nowhere else, never over text.
  float dustIn = smoothstep(1.2, 2.6, uIntro) * scrolled * pageK;
  float motes = dust(p, s, t, 15.0, 0.42, 0.7, 3.1) * 0.7
    + dust(p, s, t * 0.8, 34.0, 0.25, 1.3, 7.7);
  float inBeam = smoothstep(0.25, 0.7, aim);
  float onStage = smoothstep(uStage, uStage - 60.0 * s, p.y + uScroll.x);
  float lightAt = min(vol * 2.6, 0.16) * inBeam * onStage * smoothstep(0.4, 0.85, inside);
  float dustLum = motes * lightAt * dustIn * textMask(dText, 0.0, 40.0) * past;
  // And a sparse dust over the whole background, amber with some white,
  // randomly spread: each layer on its own turned grid (so nothing lines
  // up), few cells kept, wide jitter. Slow and smooth, like silk: a gentle
  // drift in a slightly different direction per layer, a slow twinkle, a
  // little parallax with the scroll; faint, never over text.
  vec2 pa = p + vec2(0.0, uScroll.x * 0.25);
  vec2 pg = p + vec2(0.0, uScroll.x * 0.12);
  float tm = t * 0.35;
  float ambientIn = smoothstep(1.6, 3.2, uIntro);
  float maskD = textMask(dText, 0.0, 36.0);
  float maskL = textMask(dText, 0.0, 70.0);
  float scatter = dust(turn(pa, 0.37), s, tm, 70.0, 0.3, 1.2, 11.3)
    + dust(turn(pa, -0.61), s, tm * 0.8, 140.0, 0.24, 1.9, 19.7) * 1.3;
  float ambientLum = scatter * 0.13 * ambientIn * maskD;
  // Plus a few soft round lights, far apart.
  float lights = glints(turn(pg, 0.83), s, tm, 220.0, 0.3, 4.1);
  float lightsLum = lights * 0.075 * ambientIn * maskL;
  // The white ones: their own layers and seeds, so the colours mix at random.
  float whiteDust = dust(turn(pa, -0.24), s, tm * 0.9, 90.0, 0.26, 1.0, 31.7);
  float whiteLights = glints(turn(pg, -0.95), s, tm * 0.85, 280.0, 0.3, 27.3);
  float whiteLum = (whiteDust * 0.11 * maskD + whiteLights * 0.05 * maskL) * ambientIn;

  // The louvre itself: a quiet 1px hairline, a touch brighter in the gaps.
  float rail = exp(-pow((p.y - top) / (0.55 * s), 2.0));
  float rf = fract((p.x - ox) / P);
  float railLit = smoothstep(0.5 - ap - 0.03, 0.5 - ap + 0.03, rf)
    * smoothstep(0.5 + ap + 0.03, 0.5 + ap - 0.03, rf);
  float railIn = smoothstep(uCol.x, uCol.x + 40.0 * s, p.x) * smoothstep(uCol.y, uCol.y - 40.0 * s, p.x);
  float railAim = mix(0.35, 1.0, exp(-pow((p.x - focusU) / (2.0 * P), 2.0)));

  vec3 col = uBase;
  col += uPool * exp(-y / (0.5 * H)) * 0.012;
  col += lightCol * vol * 0.1 * txt * (1.0 + clearOfText * 0.8 * warm);
  col += mix(uRingCol, uLight, 0.35) * dustLum;
  col += mix(uRingCol, uAccent, 0.7) * ambientLum;
  col += mix(uRingCol, uAccent, 0.5) * lightsLum;
  col += vec3(0.94, 0.95, 0.97) * whiteLum;
  col += uLight * rail * railIn * (0.04 + 0.12 * railLit * open * railAim);
  col *= vignette();
  outColor = finish(col);
}`;

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

const concept: Concept = {
  frag: FRAG,
  step: (f) => {
    // The source sits above the page's subject (or right of centre).
    srcX = f.ring[2] > 0 ? f.ring[0] : f.w * 0.62;
    // The ring's glow rises with the light, and fades on scroll.
    const lit =
      f.ring[2] > 0
        ? 0.45 *
          smooth(0.8, 2.2, f.intro) *
          (1 - smooth(0, 0.6 * f.h, f.scroll))
        : 0;
    // Written on the one element that shows it: on <html> every step would
    // restyle the whole page. A new page brings a new ring.
    const ring = document.querySelector<HTMLElement>(
      ".hero-portrait .portrait-ring",
    );
    if (ring !== litRing || Math.abs(lit - ringLit) > 0.01) {
      ringLit = lit;
      litRing = ring;
      ring?.style.setProperty("--ring-lit", lit.toFixed(3));
    }
  },
  update: (f) => {
    f.gl.uniform1f(f.u("uSrcX"), srcX);
  },
};
export default concept;
