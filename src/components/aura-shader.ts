/**
 * The shader aura: one fullscreen WebGL2 pass behind every page, the site's
 * instrument (PRODUCT.md, principle 3). The site is hairline rules on a grid;
 * its background is one of those rules, lit, and made into a ruler. A 1px
 * rule of light just under the header spans exactly the content column, with
 * a mark under it at every inner column gutter (every third one longer; the
 * middle one on phones). A light hangs from the rule, cyan-white at the rule
 * and deepening to blue as it falls, and a faint floor light keeps the lower
 * page from going flat.
 *
 * The signal on the rule reads the grid. It moves on a critically damped
 * spring to a gutter, lands with a flare on that mark, holds and fades,
 * leaving a faint memory of where it last read; the marks it passes glow for
 * a few seconds, and the hanging light leans toward it. On desktop it
 * follows the pointer to the gutter beneath it; left alone, it reads a few
 * columns on its own every so often (in the left part of the grid, clear of
 * the portrait ring). Nothing is drawn while nothing moves. Never a loop
 * across the whole width (that reads as a loading bar), never a ring (the
 * portrait's ring is the page's one ring of light).
 *
 * One cool light on the page ink, no warm light (the ring keeps the warmth;
 * case pages tint it through their own colour layer, see globals.css). A
 * vignette darkens the edges and a fixed monochrome grain gives the ground a
 * surface and keeps its gradients from banding. The aura scrolls up with the
 * page, so the rule belongs to the top.
 *
 * Still on phones and under reduced motion: the marks at rest and a dim
 * resting spot, drawn only on resize. Paused in hidden tabs. Returns null
 * when WebGL2 is unavailable, and the CSS aura stays.
 */

import { type ColorToken, palette, srgb } from "@/lib/color-tokens";
import { aura } from "@/lib/motion-tokens";

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const linear = (token: ColorToken) => srgb(palette[token]).map(toLinear);

const between = ([lo, hi]: readonly [number, number]) =>
  lo + Math.random() * (hi - lo);

/** The most gutters the shader handles (12 columns). */
const MAX_GUTTERS = 13;

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec4 uRule;    // left, right, top (canvas px), canvas px per CSS px
uniform vec2 uSpot;    // the signal: x (canvas px), strength 0..1
uniform vec2 uGrid;    // content columns, gutter (canvas px)
uniform float uMotion; // 1 while the signal can move, 0 when the light is still
uniform float uDir;    // the signal's direction of travel, -1 or 1
uniform float uSpeed;  // the signal's speed, 0..1 (lengthens its tail)
uniform float uTicks[13]; // each mark's glow, 0..flare
uniform vec2 uFlash;   // the landing flash: x (canvas px), strength 0..1
uniform vec3 uPulse;   // the landing pulse: origin x, front radius (canvas px), strength
uniform vec2 uBeam;    // the beam's mark: x (canvas px), strength 0..1
uniform float uTinted; // 1 on a page whose colour world tints this layer
uniform float uClear;  // the empty band under the rule, above the page's first text (canvas px)
uniform vec3 uBase;
uniform vec3 uLight;
uniform vec3 uCyan;
uniform vec3 uPool;
uniform float uTime;   // seconds (still screens: a fixed moment)
uniform vec2 uField;   // the light field's centre x (canvas px), gather 0..1
uniform vec3 uWave;    // a landing's wave: x (canvas px), depth reached (canvas px), strength
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

// Smooth value noise, for the haze in the light field.
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i + 0.37);
  float b = hash(i + vec2(1.37, 0.37));
  float c = hash(i + vec2(0.37, 1.37));
  float d = hash(i + 1.37);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 encode(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055,
             step(vec3(0.0031308), c));
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = fc / uRes;
  float aspect = uRes.x / uRes.y;
  float s = uRule.w;
  float x = fc.x;
  float xl = uRule.x;
  float xr = uRule.y;
  float len = xr - xl;
  float dy = (uRes.y - fc.y) - uRule.z; // > 0 below the rule
  float below = max(dy, 0.0);
  // Light only hangs downward from the rule: nothing rises into the header.
  float under = smoothstep(-3.0 * s, 12.0 * s, dy);
  float wide = smoothstep(0.7, 1.2, aspect);
  // The rule's last 80px at each end, where no signal or mark may sit.
  float ends = smoothstep(xl, xl + 80.0 * s, x) * smoothstep(xr, xr - 80.0 * s, x);

  // Along the rule: exactly the content column, like the page's own rules,
  // with only a short fade inside its edges.
  float along = smoothstep(xl, xl + 16.0 * s, x) * smoothstep(xr, xr - 16.0 * s, x);

  // The signal: a tight bright core with a tail behind it that lengthens
  // with its speed, so its direction reads at a glance.
  float ds = x - uSpot.x;
  float ahead = ds * uDir;
  float tailLen = (50.0 + 260.0 * uSpeed) * s;
  float tail = ahead < 0.0 ? exp(ahead / tailLen) : exp(-pow(ahead / (40.0 * s), 2.0));
  float spot = uSpot.y * ends
    * (0.85 * exp(-pow(ds / (70.0 * s), 2.0)) + 0.4 * tail);

  // A 1px core (the rule sits on a pixel centre) and a short soft glow,
  // mostly below it, as light falling from a strip.
  float core = exp(-pow(dy / (0.6 * s), 2.0));
  float halo = dy > 0.0 ? exp(-dy / (4.0 * s)) : exp(dy / (0.8 * s));

  // The page's columns: the nearest gutter centre (or content edge).
  float cols = uGrid.x;
  float gap = uGrid.y;
  float cw = (len - (cols - 1.0) * gap) / cols;
  float g = 1e5;
  float gx = xl;
  int gi = 0;
  for (int k = 0; k <= 12; k++) {
    float fk = float(k);
    if (fk > cols) break;
    float b = k == 0 ? xl : (fk == cols ? xr : xl + fk * cw + (fk - 0.5) * gap);
    if (abs(x - b) < g) { g = abs(x - b); gx = b; gi = k; }
  }
  float inside = step(xl, x) * step(x, xr);

  // The ruler: a mark under the rule at every inner gutter, a touch above
  // the rule's resting brightness; every third one longer (the middle one on
  // a 4-column phone). The signal lights the marks it reaches; a lit mark
  // drops a plumb line of light below it (longer the brighter it glows), and
  // the one it lands on flashes near white and stretches.
  // Nothing drawn below the rule may reach the page's first line of text:
  // plumb lines and the beam end inside the empty band above it.
  float clear = smoothstep(uClear, uClear - 10.0 * s, below);

  // The column's two ends carry caps, like the ends of a scale; inner marks
  // keep clear of the rule's last 80px.
  bool cap = gi == 0 || float(gi) == cols;
  float majorEvery = cols >= 9.0 ? 3.0 : 2.0;
  bool major = cap || mod(float(gi), majorEvery) < 0.5;
  float glowK = uTicks[gi];
  float flashHere = uFlash.y * exp(-pow((gx - uFlash.x) / (2.0 * s), 2.0));
  // The landing pulse: a front running out along the rule from the landing
  // to both ends; each mark it reaches lengthens and brightens briefly, as
  // the ruler registers the reading.
  float pulseHit = uPulse.z * uMotion
    * exp(-pow((abs(gx - uPulse.x) - uPulse.y) / (34.0 * s), 2.0));
  // A landing drops its mark long (as long as the empty band allows), and
  // the passing pulse stretches the others well past rest.
  float markLen = min(
    ((major ? 26.0 : 14.0) + 64.0 * min(glowK / 1.5, 1.0)) * s
      * (1.0 + 1.0 * flashHere + 1.4 * pulseHit),
    uClear);
  float mark = exp(-pow(g / (0.6 * s), 2.0)) * inside
    * smoothstep(0.0, 2.0 * s, dy) * smoothstep(markLen, markLen * 0.55, below)
    * (cap ? 1.0 : smoothstep(xl, xl + 80.0 * s, gx) * smoothstep(xr, xr - 80.0 * s, gx));
  // The landing flash blooms a little around its mark.
  float bloom = exp(-g / (1.6 * s)) * inside * smoothstep(0.0, 2.0 * s, dy)
    * smoothstep(markLen, markLen * 0.4, below) * flashHere;
  float approach = uSpot.y * uMotion * exp(-pow((gx - uSpot.x) / (40.0 * s), 2.0));
  // On a narrow screen the ruler is the whole instrument (it never moves),
  // so it rests brighter.
  float restMark = mix(1.6, 1.0, wide);
  float markLit = (major ? 0.06 : 0.045) * restMark + 0.06 * max(approach, glowK)
    + 1.1 * flashHere + 0.35 * pulseHit;

  // The beam: a narrow cone of light falling from the signal (or, at rest,
  // from the mark it last read), narrow at the rule, widening as it falls,
  // soft-sided and never reaching the next gutter, ending above the text.
  float bx = x - uBeam.x;
  float beamW = min(0.12 * (cw + gap) + below * 0.35, 0.4 * (cw + gap));
  float beam = uBeam.y * exp(-pow(bx / beamW, 2.0))
    * exp(-below / (60.0 * s)) * clear * under;

  // The landing flash along the rule: a full column either side, held, with
  // a white-hot core about 100px wide; and the pulse's front running along.
  float flashRule = uFlash.y * exp(-pow((x - uFlash.x) / (cw + gap), 2.0));
  float flashCore = uFlash.y * exp(-pow((x - uFlash.x) / (50.0 * s), 2.0));
  float pulseRule = uPulse.z * uMotion
    * exp(-pow((abs(x - uPulse.x) - uPulse.y) / (44.0 * s), 2.0));

  // The broad light the page sits in: under the left of the column, ending
  // before its right third (the portrait's side), falling from the top of
  // the screen (not from the rule, so the header band above the rule isn't
  // a darker step, and the rule floats in the light instead of reading as
  // the header's border), cyan-white high up and deepening to blue.
  float fromTop = uRes.y - fc.y;
  float hangX = exp(-pow((x - (xl + 0.33 * len)) / (0.36 * len), 2.0));
  float hangY = exp(-fromTop / (0.48 * uRes.y));
  float hang = hangX * hangY;
  vec3 hangColor = mix(uCyan, uPool, smoothstep(0.0, 0.4 * uRes.y, fromTop));

  // On a tinted page the world takes the light's hue (and a low-chroma
  // world, like teal, swallows it), so the rule keeps the home page's
  // contrast to its ground: a floor, not a flourish.
  float lift = 1.0 + 2.0 * uTinted;

  // The light field: the instrument's light filling the first screen. A
  // wide fall of light hangs from the rule across the content column and
  // down most of the screen, like light from a strip lamp through haze:
  // faint vertical streaks drift slowly across it, and a slow haze moves
  // inside it. It gathers (narrows, brightens) toward the signal or the
  // pointer, and each landing sends a soft wave down it from that column.
  // Capped so every text colour keeps its contrast over it.
  float fieldW = mix(0.44, 0.3, uField.y) * len;
  float fieldX = exp(-pow((x - uField.x) / fieldW, 2.0));
  // It falls from the rule and ends, well before the lower sections, on a
  // soft horizon of its own rather than a flat fade.
  float fieldY = exp(-below / (0.42 * uRes.y)) * smoothstep(0.0, 50.0 * s, dy)
    * smoothstep(0.72 * uRes.y, 0.5 * uRes.y, below);
  float fieldFloor = exp(-pow((below - 0.5 * uRes.y) / (26.0 * s), 2.0));
  // Streaks: a few smooth, slow shafts (sums of slow sines: no plateaus or
  // edges anywhere), about 3% contrast.
  float streak = 0.5
    + 0.25 * sin(x / (88.0 * s) + uTime * 0.21)
    + 0.17 * sin(x / (37.0 * s) - uTime * 0.13 + 1.3)
    + 0.08 * sin(x / (19.0 * s) + uTime * 0.07 + 2.1);
  float haze = 0.6 * vnoise(vec2(x / (420.0 * s), below / (300.0 * s) - uTime * 0.04))
    + 0.4 * vnoise(vec2(x / (210.0 * s) + uTime * 0.02, below / (170.0 * s)));
  float field = fieldX * fieldY * (0.6 + 0.4 * streak)
    * (0.65 + 0.5 * haze) * (1.0 + 0.35 * uField.y)
    + 0.35 * fieldX * fieldFloor;
  float wave = uWave.z * uMotion
    * exp(-pow((below - uWave.y) / (80.0 * s), 2.0))
    * exp(-pow((x - uWave.x) / (1.6 * (cw + gap)), 2.0)) * under;
  vec3 fieldColor = mix(mix(uCyan, uLight, 0.3), uPool,
    smoothstep(0.0, 0.55 * uRes.y, below));

  vec3 col = uBase;
  // On a narrow screen the cool light is kept as strong as on desktop, so
  // the warm glows of the nav button and the portrait ring don't turn the
  // top of the screen grey. (The broad light now only joins the header band
  // to the field; the field carries the screen.)
  col += hangColor * hang * 0.022 * mix(1.6, 1.0, wide);
  col += fieldColor * (field * 0.075 + wave * 0.06) * mix(0.7, 1.0, wide);
  col += uCyan * beam * 0.1 * mix(0.8, 1.0, wide);
  // A cool horizon rising from the bottom edge, widest left of centre, so
  // the lower page has depth instead of flat ink; under each landing's
  // column it brightens briefly, so the reading still registers after the
  // rule has scrolled away.
  float horizon = exp(-pow((uv.x - 0.45) * aspect / 0.85, 2.0)) * exp(-uv.y / 0.2);
  float horizonPulse = uPulse.z * uMotion * exp(-uv.y / 0.12)
    * exp(-pow((x - uPulse.x) / (1.2 * (cw + gap)), 2.0));
  col += uPool * (horizon * 0.075 + horizonPulse * 0.05) * mix(0.5, 1.0, wide);
  // The flash runs white-hot: the light's colour toward white.
  vec3 hot = mix(uLight, vec3(1.0), 0.6);
  col += (uLight * markLit * mark + hot * (0.4 * bloom + 0.6 * flashHere * mark)) * lift;
  col += uLight * along * lift
    * (core * (0.03 * restMark + 0.42 * spot + 0.45 * flashRule + 0.3 * pulseRule)
       + halo * (0.005 + 0.07 * spot + 0.08 * flashRule + 0.04 * pulseRule));
  col += hot * along * lift * (core * 0.5 + halo * 0.08) * flashCore;
  // Vignette: the edges a few levels darker than the middle.
  vec2 v = (uv - vec2(0.5, 0.55)) * vec2(1.0, 1.1);
  col *= 1.0 - 0.22 * smoothstep(0.3, 0.85, length(v));

  // Fixed monochrome grain, about two levels each way: a surface, no bands.
  float n = hash(fc) - 0.5;
  outColor = vec4(encode(max(col, 0.0)) + n * (4.5 / 255.0), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
  gl.deleteShader(s);
  return null;
}

export function startAuraShader(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
): (() => void) | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPos");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uRes = u("uRes");
  const uRule = u("uRule");
  const uSpot = u("uSpot");
  const uGrid = u("uGrid");
  const uDir = u("uDir");
  const uSpeed = u("uSpeed");
  const uTicks = u("uTicks");
  const uFlash = u("uFlash");
  const uPulse = u("uPulse");
  const uBeam = u("uBeam");
  const uTime = u("uTime");
  const uField = u("uField");
  const uWave = u("uWave");
  const uTinted = u("uTinted");
  const uClear = u("uClear");
  gl.uniform3fv(u("uBase"), linear("aura-ground"));
  gl.uniform3fv(u("uLight"), linear("aura-light"));
  gl.uniform3fv(u("uCyan"), linear("aura-cyan"));
  gl.uniform3fv(u("uPool"), linear("aura-pool"));

  const cfg = aura.shader;
  const moving =
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !window.matchMedia("(max-width: 759px)").matches;
  const follows =
    moving && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  gl.uniform1f(u("uMotion"), moving ? 1 : 0);
  gl.uniform1f(uDir, 1);

  // The rule spans the content column (the header's shell, inside its
  // gutters), just below the header; the gutters are the page's own grid
  // (tokens.css: 12 columns, or 4 on phones). All in canvas pixels.
  let gutters: number[] = [];
  let restX = 0;
  let scale = 1;
  let ruleTopCss = 0;

  // The empty band under the rule: down to the first line of text on the
  // page (minus a breath), so nothing drawn below the rule reaches it.
  const measureClear = () => {
    const main = document.querySelector("main");
    let clear = 120;
    if (main) {
      const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        range.selectNodeContents(n);
        const box = range.getBoundingClientRect();
        if (box.height === 0 || box.bottom <= ruleTopCss) continue;
        clear = box.top - ruleTopCss - cfg.clearBreathPx;
        break;
      }
    }
    gl.uniform1f(uClear, Math.max(8, Math.min(clear, 300)) * scale);
  };

  const placeRule = () => {
    scale = canvas.width / Math.max(1, canvas.clientWidth);
    const shell = document.querySelector<HTMLElement>(".site-header-inner");
    const header = document.querySelector<HTMLElement>(".site-header");
    let left = canvas.clientWidth * 0.08;
    let right = canvas.clientWidth * 0.92;
    if (shell) {
      const box = shell.getBoundingClientRect();
      const style = getComputedStyle(shell);
      left = box.left + parseFloat(style.paddingLeft);
      right = box.right - parseFloat(style.paddingRight);
    }
    // On a pixel centre, so the 1px rule draws as one row, not two.
    ruleTopCss = (header?.offsetHeight ?? 0) + cfg.ruleGapPx;
    const top = Math.round(ruleTopCss * scale) + 0.5;
    const xl = left * scale;
    const xr = right * scale;
    gl.uniform4f(uRule, xl, xr, top, scale);

    const root = getComputedStyle(document.documentElement);
    const cols = Math.min(
      parseInt(root.getPropertyValue("--grid-cols"), 10) || 12,
      MAX_GUTTERS - 1,
    );
    const gapValue = root.getPropertyValue("--grid-gap").trim();
    const gap =
      (gapValue.endsWith("rem")
        ? parseFloat(gapValue) * parseFloat(root.fontSize)
        : parseFloat(gapValue) || 0) * scale;
    gl.uniform2f(uGrid, cols, gap);

    const cw = (xr - xl - (cols - 1) * gap) / cols;
    const before = gutters.length;
    gutters = Array.from({ length: cols + 1 }, (_, k) =>
      k === 0 ? xl : k === cols ? xr : xl + k * cw + (k - 0.5) * gap,
    );
    // The resting spot sits on the inner mark nearest restAt.
    const want = xl + (xr - xl) * cfg.restAt;
    restX = gutters
      .slice(1, -1)
      .reduce(
        (a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a),
        want,
      );
    measureClear();
    // The grid changed shape: start the signal over from rest.
    if (before !== gutters.length) {
      sig.x = restX;
      sig.v = 0;
      sig.at = -1;
      sig.memory = -1;
      ticks.fill(0);
    }
  };

  const resize = () => {
    // Still (phones, reduced motion) it draws once, so it can afford the
    // full device pixels for a crisp rule; moving, it caps at 1.5.
    const dpr = Math.min(window.devicePixelRatio || 1, moving ? 1.5 : 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr * cfg.scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr * cfg.scale));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    placeRule();
  };

  // The signal: where it is, how fast, which gutter it is heading for, how
  // bright, and what it is doing. Each mark's glow, and the mark it last
  // landed on (its memory).
  type Phase = "idle" | "moving" | "landed";
  const sig = {
    x: 0,
    v: 0,
    at: -1,
    strength: moving ? 0 : cfg.restStrength,
    phase: "idle" as Phase,
    landedAt: 0,
    byPointer: false,
    fast: false,
    sweeping: false,
    memory: -1,
    // Further gutters to read after this landing (the calibration sweep).
    queue: [] as number[],
  };
  const ticks = new Float32Array(MAX_GUTTERS);
  let pointerAt = -Infinity;
  // The landing flash: where, when, and how strong now.
  let flash = 0;
  let flashX = 0;
  let flashAt = -Infinity;
  // The landing pulse: where it started, when, and how strong.
  let pulseX = 0;
  let pulseAt = -Infinity;
  let pulseA = 0;
  let pulse = 0;
  // The light field: its centre and gather ease toward the signal or the
  // pointer; its clock runs while motion is allowed.
  let pointerX = -1;
  let fieldX = -1;
  let fieldG = 0;
  let clock = cfg.fieldStillS;
  let quiet = 0;
  let raf = 0;
  let last = 0;
  let shown = false;

  const glowing = () =>
    flash > 0.01 ||
    pulse > 0.01 ||
    ticks.some((t, k) => t > (k === sig.memory ? cfg.memory : 0) + 0.01);

  const goTo = (k: number, byPointer: boolean, fast = false) => {
    if (k === sig.at && sig.phase !== "idle") return;
    sig.at = k;
    sig.byPointer = byPointer;
    sig.fast = fast;
    sig.phase = "moving";
    kick();
  };

  // Once per session, on the first visit's first moments: the instrument
  // calibrates. The signal sweeps the whole rule, lighting every mark in
  // turn, then comes back to land over the hero. After that it reads
  // quietly.
  const sweep = () => {
    quiet = 0;
    const lastInner = gutters.length - 2;
    if (lastInner < 2) return;
    const land = Math.max(
      1,
      Math.round((gutters.length - 1) * cfg.sweepLandAt),
    );
    sig.x = gutters[1] ?? restX;
    sig.v = 0;
    sig.phase = "idle";
    sig.at = -1;
    sig.strength = 0;
    sig.queue = [land];
    sig.sweeping = true;
    goTo(lastInner, false, true);
  };

  // On its own: from where it last landed, a few columns, within reach.
  const readOnItsOwn = () => {
    quiet = 0;
    if (performance.now() - pointerAt < cfg.autoAfterPointerS * 1000) {
      scheduleReading(cfg.autoAfterPointerS);
      return;
    }
    const n = Math.round((gutters.length - 1) * cfg.reach);
    if (n < 2) return;
    const span = Math.min(
      n - 1,
      Math.round(between([cfg.columns[0], cfg.columns[1]])),
    );
    const from =
      sig.memory >= 1 && sig.memory <= n
        ? sig.memory
        : 1 + Math.floor(Math.random() * n);
    const dir =
      from + span <= n && (from - span < 1 || Math.random() < 0.5) ? 1 : -1;
    sig.x = gutters[from] ?? restX;
    sig.v = 0;
    sig.phase = "idle";
    sig.at = -1;
    goTo(from + dir * span, false);
  };
  const scheduleReading = (seconds: number) => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(readOnItsOwn, seconds * 1000);
  };

  // Following the pointer: the gutter beneath it (inner gutters only).
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || gutters.length < 3) return;
    pointerAt = performance.now();
    const px = (e.clientX - canvas.getBoundingClientRect().left) * scale;
    pointerX = px;
    let best = 1;
    for (let k = 2; k < gutters.length - 1; k++)
      if (
        Math.abs(px - (gutters[k] ?? 0)) < Math.abs(px - (gutters[best] ?? 0))
      )
        best = k;
    // The visitor takes over (from a sweep, too).
    sig.queue = [];
    sig.sweeping = false;
    // From rest, it sets out from where it last landed.
    if (sig.phase === "idle") {
      sig.x = gutters[sig.memory] ?? gutters[best] ?? restX;
      sig.v = 0;
    }
    goTo(best, true);
    scheduleReading(cfg.autoAfterPointerS);
  };

  const frame = (now: number) => {
    raf = 0;
    if (document.hidden) return;
    // While the signal works it draws at full rate; while only the field
    // drifts, at a calmer rate.
    const active = sig.phase !== "idle" || glowing();
    const rate = active ? cfg.fps : cfg.fieldFps;
    if (last && now - last < 1000 / rate - 2) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    resize();
    if (moving) clock += dt;

    // The marks' glow fades; the last-landed mark keeps a faint memory.
    const decay = Math.exp(-dt / cfg.afterglowS);
    for (let k = 0; k < ticks.length; k++) {
      const floor = k === sig.memory ? cfg.memory : 0;
      ticks[k] = Math.max(floor, (ticks[k] ?? 0) * decay);
    }

    // At rest the signal sits, dim, on the mark it last read (never parked
    // at nothing); before its first reading, and on still screens, at the
    // resting spot.
    const memX = gutters[sig.memory];
    let x = memX ?? restX;
    let strength = !moving
      ? cfg.restStrength
      : memX === undefined
        ? 0
        : cfg.restSpot;
    let speed = 0;
    if (moving && sig.phase !== "idle") {
      const target = gutters[sig.at] ?? sig.x;
      const w = sig.fast
        ? cfg.springSweep
        : sig.byPointer
          ? cfg.springPointer
          : cfg.springAuto;
      const prevX = sig.x;
      // A critically damped spring: no overshoot, no wobble.
      sig.v += (w * w * (target - sig.x) - 2 * w * sig.v) * dt;
      sig.x += sig.v * dt;
      if (Math.abs(sig.v) > 1) gl.uniform1f(uDir, Math.sign(sig.v));
      speed = Math.min(1, Math.abs(sig.v) / (1400 * scale));

      // Light every mark it crosses.
      const lo = Math.min(prevX, sig.x) - 1;
      const hi = Math.max(prevX, sig.x) + 1;
      gutters.forEach((gx, k) => {
        if (gx >= lo && gx <= hi)
          // The calibration sweep leaves a trail of lit marks behind it,
          // never as long as the mark it lands on.
          ticks[k] = Math.max(
            ticks[k] ?? 0,
            sig.fast ? cfg.sweepTrail : Math.max(sig.strength, 0.6),
          );
      });

      if (sig.phase === "moving") {
        // Gliding it runs dimmer than its landing, so the landing is the
        // beat a glance catches.
        sig.strength = Math.min(
          cfg.glideStrength,
          sig.strength + dt / cfg.fadeInS,
        );
        if (
          Math.abs(target - sig.x) < 0.75 * scale &&
          Math.abs(sig.v) < 8 * scale
        ) {
          // Landed: full brightness, the mark flares and flashes, and the
          // signal remembers it.
          sig.x = target;
          sig.v = 0;
          sig.phase = "landed";
          sig.landedAt = now;
          sig.memory = sig.at;
          sig.strength = 1;
          ticks[sig.at] = cfg.flare;
          flashAt = now;
          flashX = target;
          // And a pulse runs out along the rule: strongest when the first
          // visit's sweep comes home, softest under a moving pointer.
          pulseAt = now;
          pulseX = target;
          pulseA = sig.sweeping
            ? sig.queue.length === 0
              ? 1
              : cfg.pulseAuto
            : sig.byPointer
              ? cfg.pulsePointer
              : cfg.pulseAuto;
          if (sig.queue.length === 0) sig.sweeping = false;
        }
      } else if (
        sig.queue.length > 0 &&
        (now - sig.landedAt) / 1000 > cfg.sweepHoldS
      ) {
        // The sweep goes on to its next reading.
        goTo(sig.queue.shift() ?? sig.at, false);
      } else {
        // Holds after landing, and while a pointer it follows is still
        // moving; then settles to its resting glow on that mark.
        const held = (now - sig.landedAt) / 1000 < cfg.holdS;
        const followed =
          sig.byPointer && (now - pointerAt) / 1000 < cfg.pointerRestS;
        if (!held && !followed)
          sig.strength = Math.max(
            cfg.restSpot,
            sig.strength - dt / cfg.fadeOutS,
          );
        if (sig.strength <= cfg.restSpot) {
          sig.phase = "idle";
          sig.at = -1;
          if (!sig.byPointer) scheduleReading(between(cfg.quietS));
        }
      }
      x = sig.x;
      strength = sig.strength;
    }
    // The beam hangs from the signal, wherever it is (at rest, the mark it
    // last read; still screens, the resting spot).
    const beamA = Math.max(
      strength,
      memX === undefined ? (moving ? 0 : cfg.restStrength) : cfg.beamRest,
    );
    // The landing flash: held near white, then a quick fade.
    const sinceFlash = (now - flashAt) / 1000;
    flash =
      sinceFlash < cfg.flashHoldS
        ? 1
        : Math.exp(-(sinceFlash - cfg.flashHoldS) / cfg.flashS);
    if (flash < 0.01) flash = 0;
    // The pulse's front reaches the rule's far end in pulseS and fades as
    // it goes.
    const sincePulse = (now - pulseAt) / 1000;
    const ruleLen = (gutters[gutters.length - 1] ?? 0) - (gutters[0] ?? 0);
    pulse =
      sincePulse < cfg.pulseS ? pulseA * (1 - sincePulse / cfg.pulseS) : 0;
    const pulseR = (sincePulse / cfg.pulseS) * ruleLen;
    // The wave a landing sends down the field, reaching the lower page in
    // waveS and fading as it goes.
    const waveDepth = (sincePulse / cfg.waveS) * canvas.height * 0.75;
    const wave =
      sincePulse < cfg.waveS ? pulseA * (1 - sincePulse / cfg.waveS) : 0;

    // The field gathers toward a recently moved pointer, else the working
    // signal, else rests over the mark last read (or the resting spot).
    const pointerLive =
      follows &&
      pointerX >= 0 &&
      (now - pointerAt) / 1000 < cfg.pointerRestS * 2;
    // Toward the signal (which always lands on a mark), so the field's
    // brightest point is never beside its own tick; the pointer only
    // gathers it (the signal is already heading to the pointer's gutter).
    const want = x;
    const gather = pointerLive ? 1 : Math.max(strength, moving ? 0 : 0.3);
    const ease = 1 - Math.exp(-dt / cfg.fieldEaseS);
    fieldX = fieldX < 0 || !moving ? want : fieldX + (want - fieldX) * ease;
    fieldG = !moving ? gather : fieldG + (gather - fieldG) * ease;

    gl.uniform1f(uTime, clock);
    gl.uniform2f(uField, fieldX, fieldG);
    gl.uniform3f(uWave, pulseX, waveDepth, wave);
    gl.uniform2f(uSpot, x, strength);
    gl.uniform1f(uSpeed, speed);
    gl.uniform1fv(uTicks, ticks);
    gl.uniform2f(uFlash, flashX, flash);
    gl.uniform3f(uPulse, pulseX, pulseR, pulse);
    gl.uniform2f(uBeam, x, beamA);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!shown) {
      shown = true;
      host.setAttribute("data-shader", "");
    }
    // While motion is allowed the field keeps drifting; still screens draw
    // only when something changes.
    if (moving || sig.phase !== "idle" || glowing())
      raf = requestAnimationFrame(frame);
    else last = 0;
  };
  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(kick);
  ro.observe(canvas);

  // Pages with a colour world (case studies) tint this layer; the layout
  // persists across client navigation, so watch for the world to change.
  const tint = () => {
    gl.uniform1f(uTinted, document.querySelector("main[data-world]") ? 1 : 0);
    // A new page has a new first line of text.
    if (gutters.length) measureClear();
    kick();
  };
  const mo = new MutationObserver(tint);
  mo.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-world"],
  });
  tint();

  const lost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = 0;
    window.clearTimeout(quiet);
    host.removeAttribute("data-shader");
  };
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", kick);
  if (follows)
    window.addEventListener("pointermove", onPointer, { passive: true });
  kick();
  if (moving) {
    // The calibration sweep, once per session; otherwise the first reading.
    let swept = true;
    try {
      swept = sessionStorage.getItem("aura-swept") === "1";
      sessionStorage.setItem("aura-swept", "1");
    } catch {
      // Storage unavailable: no sweep.
    }
    window.clearTimeout(quiet);
    quiet = window.setTimeout(
      swept ? readOnItsOwn : sweep,
      (swept ? cfg.firstS : cfg.sweepAtS) * 1000,
    );
  }

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(quiet);
    ro.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    document.removeEventListener("visibilitychange", kick);
    window.removeEventListener("pointermove", onPointer);
    mo.disconnect();
    host.removeAttribute("data-shader");
  };
}
