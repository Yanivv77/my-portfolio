/**
 * Concept C, "contour" (a loss landscape). Hairline contour lines of a slowly
 * shifting terrain, the way a model's loss surface is drawn. Its deepest
 * basin sits under the portrait ring. On arrival the contours draw in from
 * the basin outward, then a small signal runs gradient descent from the
 * page's top-left down the slope and settles in the basin, and the basin's
 * contours answer with a ripple. Every so often a new descent starts from an
 * edge. The pointer raises a soft hill the contours bend around; scrolling
 * moves the terrain with depth.
 */
import type { Concept, Frame } from "./runtime";

type Well = [x: number, y: number, sigma: number, amp: number];
let wells: Well[] = [];
const trail: number[] = [];
let tr = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  startAt: 1.4,
  done: false,
  doneAt: -1,
  run: 0,
};

const MAXP = 48;

function layout(f: Frame): Well[] {
  const { w, h } = f;
  const [rx, ry, rr] = f.ring;
  const cx = rr > 0 ? rx : w * 0.72;
  const cy = rr > 0 ? ry : h * 0.42;
  const t = f.time * 0.03;
  const sy = -f.scroll * 0.55;
  return [
    [cx, cy + sy, h * 0.42, -1.0],
    [
      w * (0.22 + 0.03 * Math.sin(t)),
      h * (0.78 + 0.03 * Math.cos(t * 1.3)) + sy,
      h * 0.26,
      -0.5,
    ],
    [w * (0.45 + 0.04 * Math.cos(t * 0.7)), h * 0.18 + sy, h * 0.2, 0.42],
    [w * 0.08, h * 0.35 + sy, h * 0.24, 0.3],
    [w * (0.55 + 0.03 * Math.sin(t * 0.9)), h * 1.25 + sy, h * 0.3, -0.6],
  ];
}

function grad(x: number, y: number, ws: Well[]): [number, number] {
  let gx = 0;
  let gy = 0;
  for (const [wx, wy, s, a] of ws) {
    const dx = x - wx;
    const dy = y - wy;
    const e = a * Math.exp(-(dx * dx + dy * dy) / (2 * s * s));
    gx += (-dx / (s * s)) * e;
    gy += (-dy / (s * s)) * e;
  }
  return [gx, gy];
}

function restart(f: Frame, first: boolean) {
  const r = ((tr.run * 9301 + 49297 + f.seed * 233) % 233280) / 233280;
  tr = {
    x: first ? f.w * 0.06 : f.w * (r < 0.5 ? 0.04 : 0.5 + r * 0.4),
    y: first ? f.h * 0.12 : r < 0.5 ? f.h * (0.2 + r) : f.h * 0.96,
    vx: 0,
    vy: 0,
    startAt: f.intro + (first ? 0 : 0),
    done: false,
    doneAt: -1,
    run: tr.run + 1,
  };
  trail.length = 0;
}

const FRAG = `
uniform vec4 uWells[5];
uniform vec2 uTrail[${MAXP}];
uniform float uTrailN;
uniform vec3 uHeadPt;   // tracer x, y, strength
uniform vec2 uSettle;   // time since settle (s), strength
float height(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < 5; i++) {
    vec2 d = p - uWells[i].xy;
    h += uWells[i].w * exp(-dot(d, d) / (2.0 * uWells[i].z * uWells[i].z));
  }
  // The pointer raises a soft hill.
  vec2 q = p - uPointer.xy;
  float ph = 90.0 * uCol.w;
  h += 0.28 * uPointerV.z * exp(-dot(q, q) / (2.0 * ph * ph));
  h += 0.09 * (fbm(p / (340.0 * uCol.w) + uTime * 0.02) - 0.5);
  return h;
}
float segD(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float t = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-3), 0.0, 1.0);
  return length(pa - ba * t);
}
void main() {
  vec2 p = px();
  float s = uCol.w;
  float h = height(p);
  float n = h * 16.0;
  float fw = fwidth(n);
  float d = abs(fract(n + 0.5) - 0.5) / max(fw, 1e-4);
  float line = 1.0 - smoothstep(0.35, 1.25, d);
  float idx = floor(n + 0.5);
  float major = abs(mod(idx, 5.0)) < 0.5 ? 1.0 : 0.0;
  // Draw-in: from the basin (lowest) outward.
  float level = -1.05 + uIntro * 0.75;
  float drawn = smoothstep(level, level - 0.06, h);
  // Deeper contours a little brighter.
  float depth = clamp(-h, 0.0, 1.0);
  float a = (0.07 + 0.07 * major) * (0.7 + 0.6 * depth);
  // Settle ripple: a bright band running up the basin's contours.
  float rip = uSettle.y * exp(-pow((h - (-1.0 + uSettle.x * 0.45)) / 0.05, 2.0)) * exp(-uSettle.x / 1.4);
  a += rip * 0.35 * line;
  // The headline sits clear: lines dim over it.
  float guard = copyGuard(p, 0.35);
  vec3 col = uBase;
  col += uLight * line * a * drawn * guard;
  // Faint shading: the basin holds a little light.
  col += uPool * smoothstep(-0.2, -1.0, h) * 0.03;
  // The descent's trail and its signal.
  float td = 1e5;
  int N = int(uTrailN);
  for (int i = 1; i < ${MAXP}; i++) {
    if (i >= N) break;
    td = min(td, segD(p, uTrail[i - 1], uTrail[i]));
  }
  float trailL = exp(-pow(td / (0.9 * s), 2.0)) * uHeadPt.z;
  col += uAccent * trailL * 0.22;
  float hd = length(p - uHeadPt.xy);
  col += mix(uAccent, vec3(1.0), 0.35) * (exp(-pow(hd / (2.2 * s), 2.0)) * 1.2 + exp(-hd / (14.0 * s)) * 0.12) * uHeadPt.z;
  col *= vignette();
  outColor = finish(col);
}`;

let settleAt = -100;
let headStrength = 0;

const concept: Concept = {
  frag: FRAG,
  step: (f) => {
    wells = layout(f);
    if (tr.run === 0) restart(f, true);
    if (f.intro < tr.startAt) {
      headStrength = 0;
      return;
    }
    // Deterministic stills: replay the descent to the frozen moment.
    const steps = f.moving ? 1 : 0;
    const integrate = (dt: number) => {
      const [gx, gy] = grad(tr.x, tr.y, wells);
      const k = 2.6e5 * f.s;
      tr.vx = tr.vx * Math.exp(-dt / 0.5) - gx * k * dt;
      tr.vy = tr.vy * Math.exp(-dt / 0.5) - gy * k * dt;
      tr.x += tr.vx * dt;
      tr.y += tr.vy * dt;
      const last: [number, number] | null = trail.length
        ? [trail[trail.length - 2]!, trail[trail.length - 1]!]
        : null;
      if (!last || Math.hypot(tr.x - last[0], tr.y - last[1]) > 14 * f.s) {
        trail.push(tr.x, tr.y);
        if (trail.length > MAXP * 2) trail.splice(0, 2);
      }
      const v = Math.hypot(tr.vx, tr.vy);
      if (!tr.done && f.intro - tr.startAt > 0.8 && v < 25 * f.s) {
        tr.done = true;
        tr.doneAt = f.intro;
        settleAt = f.intro;
      }
    };
    if (steps) integrate(f.dt);
    else if (!tr.done)
      for (let i = 0; i < 400 && !tr.done; i++) integrate(1 / 60);
    const since = tr.done ? f.intro - tr.doneAt : 0;
    headStrength =
      Math.min(1, (f.intro - tr.startAt) / 0.3) *
      (tr.done ? Math.exp(-since / 2.5) : 1);
    if (tr.done && since > 9 && f.moving) restart(f, false);
  },
  update: (f) => {
    const { gl, u } = f;
    gl.uniform4fv(u("uWells"), wells.flat());
    const arr = new Float32Array(MAXP * 2);
    arr.set(trail.slice(0, MAXP * 2));
    gl.uniform2fv(u("uTrail"), arr);
    gl.uniform1f(u("uTrailN"), trail.length / 2);
    gl.uniform3f(u("uHeadPt"), tr.x, tr.y, headStrength);
    gl.uniform2f(u("uSettle"), f.intro - settleAt, settleAt > 0 ? 1 : 0);
  },
};
export default concept;
