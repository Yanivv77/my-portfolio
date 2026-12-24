/**
 * Background shader runtime (drives ./light). One WebGL2 fullscreen pass,
 * optionally fed by a ping-pong simulation pass, with the inputs every concept
 * needs: time, an intro clock, the pointer (with a spring-smoothed copy and
 * velocity), scroll, the page's geometry (content column, header, headline,
 * portrait ring) and its colour world.
 *
 * Debug params (read from the URL): seed=<n>, skipIntro=1, t=<seconds>
 * (freeze the clock there: deterministic stills), cap=1 (preserveDrawingBuffer
 * for frame copies).
 */

import { palette, srgb } from "@/lib/color-tokens";

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
export const lin = (t: keyof typeof palette) =>
  srgb(palette[t]).map(toLinear) as [number, number, number];

export type Frame = {
  gl: WebGL2RenderingContext;
  u: (name: string) => WebGLUniformLocation | null;
  time: number;
  dt: number;
  intro: number; // seconds since the intro started (large when skipped)
  w: number;
  h: number;
  s: number; // canvas px per CSS px
  ring: [number, number, number]; // canvas px, y down; r = 0 when none
  head: [number, number, number, number];
  col: [number, number, number]; // left, right, header bottom
  ptr: [number, number, number]; // smoothed x, y (canvas px), presence
  scroll: number; // canvas px
  seed: number;
  moving: boolean;
};

export type Concept = {
  frag: string;
  /** Optional simulation pass (ping-pong), sampled in frag as uState. */
  sim?: { frag: string; scale: number };
  /** Per-frame CPU work, once per frame before any pass. */
  step?: (f: Frame) => void;
  /** Set extra uniforms (called for each program). */
  update?: (f: Frame) => void;
  /** Phones: draw still (true) or keep moving. */
  stillOnPhone?: boolean;
};

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/** Shared GLSL: uniforms and helpers every concept can use. */
export const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;      // seconds since intro start
uniform float uSeed;
uniform float uMotion;     // 0 still, 1 moving
uniform float uPhone;      // 1 on narrow screens
uniform vec4 uPointer;     // smoothed x, y (canvas px, y down), raw x, raw y
uniform vec3 uPointerV;    // smoothed velocity x, y (canvas px/s), presence 0..1
uniform vec2 uScroll;      // scroll (canvas px), scroll velocity (canvas px/s)
uniform float uScrollMax;  // max scroll (canvas px)
uniform vec4 uCol;         // content column left, right (canvas px), header bottom, scale
uniform vec4 uHead;        // headline box: left, top, right, bottom (canvas px, y down)
uniform vec3 uRingC;       // portrait ring centre x, y, radius (canvas px, y down); r=0 none
uniform vec2 uGrid;        // columns, gutter (canvas px)
uniform vec3 uBase;        // ground ink (linear)
uniform vec3 uWorld;       // world tint light colour (linear)
uniform float uWorldK;     // 0 home/about, 1 on a coloured case page
uniform float uPage;       // 0 home, 1 about, 2 case
uniform sampler2D uState;
uniform vec2 uStateRes;
uniform vec3 uLight;       // pale steel light
uniform vec3 uCyan;
uniform vec3 uPool;        // deep blue light
uniform vec3 uAccent;      // the orange accent
uniform vec3 uRingCol;     // the ring's warm light
uniform float uStage;      // first screen's visible stage bottom at scroll 0 (canvas px, y down)
uniform vec4 uText[24];    // visible text blocks (canvas px, y down)
uniform float uTextN;
out vec4 outColor;

float sdBox(vec2 p, vec4 b) {
  vec2 c = (b.xy + b.zw) * 0.5; vec2 e = (b.zw - b.xy) * 0.5;
  vec2 d = abs(p - c) - e;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
// 0 over the first screen's copy, 1 clear of it.
float copyGuard(vec2 p, float floor_) {
  if (uHead.z <= uHead.x) return 1.0;
  return mix(floor_, 1.0, smoothstep(0.0, 48.0 * uCol.w, sdBox(p, uHead + vec4(-16.0, -12.0, 16.0, 12.0) * uCol.w)));
}
// Distance to the nearest visible text block. Walks every block, so take it
// once per pixel and pass it to each textMask.
float textDist(vec2 p) {
  float d = 1e6;
  for (int i = 0; i < 24; i++) {
    if (float(i) >= uTextN) break;
    d = min(d, sdBox(p, uText[i]));
  }
  return d;
}
// floor_ over any visible text block (with a soft margin), 1 clear of text.
float textMask(float d, float floor_, float margin) {
  return mix(floor_, 1.0, smoothstep(0.0, margin * uCol.w, d));
}
// The column pitch (column + gutter) and the lattice origin on a gutter centre.
float colPitch() {
  float len = uCol.y - uCol.x;
  float cw = (len - (uGrid.x - 1.0) * uGrid.y) / uGrid.x;
  return cw + uGrid.y;
}
float gutterX0() { return uCol.x - uGrid.y * 0.5; }
float vignette() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 v = (uv - vec2(0.5, 0.55)) * vec2(1.0, 1.1);
  return 1.0 - 0.22 * smoothstep(0.3, 0.85, length(v));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i), b = hash12(i + vec2(1, 0));
  float c = hash12(i + vec2(0, 1)), d = hash12(i + vec2(1, 1));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
vec3 encode(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
// y-down pixel coordinate, like the DOM
vec2 px() { return vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y); }
float grain() { return (hash12(gl_FragCoord.xy) - 0.5) * (4.0 / 255.0); }
vec4 finish(vec3 col) { return vec4(encode(max(col, 0.0)) + grain(), 1.0); }
`;

const SIM_VERT = VERT;

/**
 * A linked program, or null if it failed. The driver compiles in the
 * background: asking for any result before it is done would freeze the page
 * until then, so this polls for "done" first (where the browser can say).
 */
async function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, vs] as const,
    [gl.FRAGMENT_SHADER, fs] as const,
  ].map(([type, src]) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
    return sh;
  });
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)
  )
    await new Promise((done) => setTimeout(done, 10));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error(
      gl.getProgramInfoLog(p),
      ...shaders.map((sh) => gl.getShaderInfoLog(sh)),
    );
    return null;
  }
  return p;
}

const WORLDS: Record<string, keyof typeof palette> = {
  estate: "glow-estate",
  form: "glow-form",
  idearank: "glow-idearank",
  support: "glow-support",
};

declare global {
  interface Window {
    __bg?: { frames: number; gpuMs: number[]; concept: string };
  }
}

export async function runConcept(
  name: string,
  concept: Concept,
  canvas: HTMLCanvasElement,
  host: HTMLElement,
): Promise<(() => void) | null> {
  const q = new URLSearchParams(location.search);
  const seed = Number(q.get("seed") ?? 1);
  const skipIntro = q.get("skipIntro") === "1";
  const freeze = q.has("t") ? Number(q.get("t")) : null;
  const cap = q.get("cap") === "1";

  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: cap,
    powerPreference: "high-performance",
    // No GPU (software WebGL): every frame would run on the main thread, so
    // don't start; the CSS light is the background there.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info
    ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
    : "";
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return null;
  const floatOk = !!gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("OES_texture_float_linear");

  const [main, sim] = await Promise.all([
    program(gl, VERT, HEAD + concept.frag),
    concept.sim ? program(gl, SIM_VERT, HEAD + concept.sim.frag) : null,
  ]);
  if (!main) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Ping-pong state for the sim pass.
  type Target = { tex: WebGLTexture; fb: WebGLFramebuffer };
  let targets: Target[] = [];
  let sw = 0;
  let sh = 0;
  const makeTargets = (w: number, h: number) => {
    targets.forEach((t) => {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fb);
    });
    targets = [0, 1].map(() => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        floatOk ? gl.RGBA16F : gl.RGBA8,
        w,
        h,
        0,
        gl.RGBA,
        floatOk ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0,
      );
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb };
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    sw = w;
    sh = h;
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 759px)").matches;
  const moving =
    !reduced && !(phone && concept.stillOnPhone) && freeze === null;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const uniCache = new Map<
    WebGLProgram,
    Map<string, WebGLUniformLocation | null>
  >();
  const uOf = (p: WebGLProgram) => (n: string) => {
    let m = uniCache.get(p);
    if (!m) uniCache.set(p, (m = new Map()));
    if (!m.has(n)) m.set(n, gl.getUniformLocation(p, n));
    return m.get(n)!;
  };

  // Inputs.
  const ptr = { x: -1, y: -1, sx: -1, sy: -1, vx: 0, vy: 0, on: 0, at: -1e9 };
  let scrollY = window.scrollY;
  let scrollV = 0;
  let lastScroll = scrollY;
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    if (ptr.sx < 0) {
      ptr.sx = ptr.x;
      ptr.sy = ptr.y;
    }
    ptr.at = performance.now();
    if (moving) kick();
  };
  const onLeave = () => (ptr.at = -1e9);

  let geo = {
    xl: 0,
    xr: 0,
    hb: 0,
    head: [0, 0, 0, 0],
    ring: [0, 0, 0],
    cols: 12,
    gap: 24,
    world: [0, 0, 0] as number[],
    worldK: 0,
    page: 0,
    smax: 1,
    stage: 900,
  };
  // Every visible text block on the page (canvas px, y down), merged, so any
  // concept can keep its light off text on every page, not just the hero.
  const MAX_TEXT = 24;
  const textRects = new Float32Array(MAX_TEXT * 4);
  let textN = 0;
  const TEXT_SEL =
    "main :is(h1,h2,h3,h4,p,li,dt,dd,blockquote,figcaption,.btn,label), footer :is(p,a,li)";
  const measureText = () => {
    const cr = canvas.getBoundingClientRect();
    const rs: number[][] = [];
    for (const el of Array.from(document.querySelectorAll(TEXT_SEL))) {
      const b = el.getBoundingClientRect();
      if (
        b.width === 0 ||
        b.height === 0 ||
        b.bottom < 0 ||
        b.top > innerHeight
      )
        continue;
      const r = [b.left, b.top - cr.top, b.right, b.bottom - cr.top];
      // Merge into an overlapping or near-touching rect.
      const near = rs.find(
        (q) =>
          r[0]! < q[2]! + 24 &&
          r[2]! > q[0]! - 24 &&
          r[1]! < q[3]! + 24 &&
          r[3]! > q[1]! - 24,
      );
      if (near) {
        near[0] = Math.min(near[0]!, r[0]!);
        near[1] = Math.min(near[1]!, r[1]!);
        near[2] = Math.max(near[2]!, r[2]!);
        near[3] = Math.max(near[3]!, r[3]!);
      } else rs.push(r);
    }
    textN = Math.min(rs.length, MAX_TEXT);
    for (let i = 0; i < textN; i++)
      textRects.set(
        rs[i]!.map((v) => v * dpr),
        i * 4,
      );
  };

  const measure = () => {
    const cr = canvas.getBoundingClientRect();
    const shell = document.querySelector<HTMLElement>(".site-header-inner");
    const header = document.querySelector<HTMLElement>(".site-header");
    let xl = cr.width * 0.08;
    let xr = cr.width * 0.92;
    if (shell) {
      const b = shell.getBoundingClientRect();
      const st = getComputedStyle(shell);
      xl = b.left + parseFloat(st.paddingLeft);
      xr = b.right - parseFloat(st.paddingRight);
    }
    const hb = header?.getBoundingClientRect().bottom ?? 56;
    // The first screen's copy block: the headline and its text siblings.
    const h1 = document.querySelector("main h1");
    let hr:
      | { left: number; top: number; right: number; bottom: number }
      | undefined;
    for (const el of Array.from(h1?.parentElement?.children ?? [])) {
      if (
        el.matches("img, picture, video, canvas, figure") ||
        el.querySelector("img, video, canvas")
      )
        continue;
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0 || b.top > innerHeight) continue;
      hr = hr
        ? {
            left: Math.min(hr.left, b.left),
            top: Math.min(hr.top, b.top),
            right: Math.max(hr.right, b.right),
            bottom: Math.max(hr.bottom, b.bottom),
          }
        : { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
    }
    // Where the first opaque section starts (the stage ends there).
    const panel = document.querySelector(".showcase");
    const stageB = panel
      ? panel.getBoundingClientRect().top - cr.top
      : cr.height;
    // The page's focal object: its portrait ring (home, About), else the
    // case study's hero render.
    const ring =
      document.querySelector("main .portrait-ring") ??
      document.querySelector(
        "main[data-world] :is(.cs-hero img, .cs-visual img, figure img)",
      );
    const rr = ring?.getBoundingClientRect();
    const root = getComputedStyle(document.documentElement);
    const cols = parseInt(root.getPropertyValue("--grid-cols"), 10) || 12;
    const gv = root.getPropertyValue("--grid-gap").trim();
    const gap = gv.endsWith("rem")
      ? parseFloat(gv) * parseFloat(root.fontSize)
      : parseFloat(gv) || 0;
    const w =
      document.querySelector<HTMLElement>("main[data-world]")?.dataset.world;
    const wk = w && w !== "support" ? WORLDS[w] : undefined;
    geo = {
      xl,
      xr,
      hb: hb - cr.top,
      head: hr
        ? [hr.left, hr.top - cr.top, hr.right, hr.bottom - cr.top]
        : [0, 0, 0, 0],
      ring:
        rr && rr.width > 0
          ? [
              rr.left + rr.width / 2,
              rr.top - cr.top + rr.height / 2,
              rr.width / 2,
            ]
          : [0, 0, 0],
      cols,
      gap,
      world: lin(wk ?? "aura-light"),
      worldK: wk ? 1 : 0,
      page:
        location.pathname === "/"
          ? 0
          : location.pathname.startsWith("/work")
            ? 2
            : 1,
      smax: Math.max(1, document.documentElement.scrollHeight - innerHeight),
      stage: Math.min(stageB + scrollY, cr.height),
    };
  };

  let dpr = 1;
  const resize = () => {
    // Moving, the soft light doesn't need retina pixels: capped at 1.25x
    // (~0.3 ms a frame on an RTX 3070 at 1440x900@2x; an integrated GPU,
    // ~8-10x slower, stays near the 3 ms budget). A still frame draws once,
    // so it can afford the full 2x.
    dpr = Math.min(devicePixelRatio || 1, moving ? 1.25 : 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (concept.sim) {
      const tw = Math.max(1, Math.round(w * concept.sim.scale));
      const th = Math.max(1, Math.round(h * concept.sim.scale));
      if (tw !== sw || th !== sh) makeTargets(tw, th);
    }
  };

  const start = performance.now();
  const introStart = skipIntro ? start - 600_000 : start;
  let last = 0;
  let raf = 0;
  let nap: ReturnType<typeof setTimeout> | undefined;
  /** Idle, the light draws at 30 fps. */
  const IDLE_MS = 1000 / 30;
  let frames = 0;
  let shown = false;
  let measured = 0;
  let warmed = false;
  window.__bg = { frames: 0, gpuMs: [], concept: name };

  const colors = {
    uBase: lin("aura-ground"),
    uLight: lin("aura-light"),
    uCyan: lin("aura-cyan"),
    uPool: lin("aura-pool"),
    uAccent: lin("accent"),
    uRingCol: lin("ring-light"),
  };

  const common = (p: WebGLProgram, t: number, intro: number) => {
    const u = uOf(p);
    const s = dpr;
    gl.uniform2f(u("uRes"), canvas.width, canvas.height);
    gl.uniform1f(u("uTime"), t);
    gl.uniform1f(u("uIntro"), intro);
    gl.uniform1f(u("uSeed"), seed);
    gl.uniform1f(u("uMotion"), moving ? 1 : 0);
    gl.uniform1f(u("uPhone"), phone ? 1 : 0);
    gl.uniform4f(u("uPointer"), ptr.sx * s, ptr.sy * s, ptr.x * s, ptr.y * s);
    gl.uniform3f(u("uPointerV"), ptr.vx * s, ptr.vy * s, ptr.on);
    gl.uniform2f(u("uScroll"), scrollY * s, scrollV * s);
    gl.uniform1f(u("uScrollMax"), geo.smax * s);
    gl.uniform4f(u("uCol"), geo.xl * s, geo.xr * s, geo.hb * s, s);
    const [a, b, c, d] = geo.head;
    gl.uniform4f(u("uHead"), a! * s, b! * s, c! * s, d! * s);
    const [rx, ry, rr] = geo.ring;
    gl.uniform3f(u("uRingC"), rx! * s, ry! * s, rr! * s);
    gl.uniform2f(u("uGrid"), geo.cols, geo.gap * s);
    for (const [name, rgb] of Object.entries(colors))
      gl.uniform3fv(u(name), rgb);
    gl.uniform3fv(u("uWorld"), geo.world);
    gl.uniform1f(u("uWorldK"), geo.worldK);
    gl.uniform1f(u("uPage"), geo.page);
    gl.uniform2f(u("uStateRes"), sw, sh);
    gl.uniform1f(u("uStage"), geo.stage * s);
    gl.uniform4fv(u("uText"), textRects);
    gl.uniform1f(u("uTextN"), textN);
  };

  const frame = (now: number) => {
    raf = 0;
    if (document.hidden) return;
    // Idle mode: once the intro is over and nothing is being touched, only
    // slow haze drifts, so draw at 30 fps (IDLE_MS); far below the first screen the
    // light is a faint, settled ambience, so stop until something changes
    // (scroll, pointer, resize and visibility all wake it).
    const settled =
      (now - introStart) / 1000 > 3 && ptr.on < 0.02 && Math.abs(scrollV) < 5;
    if (moving && settled && last) {
      if (window.scrollY > innerHeight * 1.2 && window.scrollY === lastScroll) {
        last = 0;
        return;
      }
      if (now - last < IDLE_MS - 2) {
        raf = requestAnimationFrame(frame);
        return;
      }
    }
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    resize();
    if (now - measured > 250) {
      measure();
      measureText();
      measured = now;
    } else if (window.scrollY !== lastScroll) measureText();

    // Pointer: critically damped follow, velocity, presence.
    const live = fine && now - ptr.at < 1500;
    ptr.on += ((live ? 1 : 0) - ptr.on) * (1 - Math.exp(-dt / 0.35));
    if (ptr.sx >= 0) {
      const k = 1 - Math.exp(-dt / 0.12);
      const nx = ptr.sx + (ptr.x - ptr.sx) * k;
      const ny = ptr.sy + (ptr.y - ptr.sy) * k;
      const vk = 1 - Math.exp(-dt / 0.1);
      ptr.vx += ((nx - ptr.sx) / dt - ptr.vx) * vk;
      ptr.vy += ((ny - ptr.sy) / dt - ptr.vy) * vk;
      ptr.sx = nx;
      ptr.sy = ny;
    }
    scrollY = window.scrollY;
    const sv = (scrollY - lastScroll) / dt;
    lastScroll = scrollY;
    scrollV += (sv - scrollV) * (1 - Math.exp(-dt / 0.15));

    // Still (reduced motion, or a still phone concept): one designed frame,
    // the settled scene, never a moment caught mid-intro.
    const t = freeze ?? (moving ? (now - start) / 1000 : 12);
    const intro = freeze ?? (moving ? (now - introStart) / 1000 : 600);
    const f: Frame = {
      gl,
      u: () => null,
      time: t,
      dt,
      intro,
      w: canvas.width,
      h: canvas.height,
      s: dpr,
      ring: [geo.ring[0]! * dpr, geo.ring[1]! * dpr, geo.ring[2]! * dpr],
      head: geo.head.map((v) => v * dpr) as Frame["head"],
      col: [geo.xl * dpr, geo.xr * dpr, geo.hb * dpr],
      ptr: [ptr.sx * dpr, ptr.sy * dpr, ptr.on],
      scroll: scrollY * dpr,
      seed,
      moving,
    };

    const simStep = (tt: number, ii: number, dd: number) => {
      if (!sim || !concept.sim) return;
      const [a, b] = targets as [Target, Target];
      gl.useProgram(sim);
      common(sim, tt, ii);
      f.u = uOf(sim);
      concept.update?.(f);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a.tex);
      gl.uniform1i(f.u("uState"), 0);
      gl.uniform1f(f.u("uDt"), dd);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.viewport(0, 0, sw, sh);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      targets = [b, a];
    };
    // A still frame of a simulated concept: replay the sim up to that moment
    // (once), so stills match what a visitor sees at time t.
    if ((!moving || skipIntro) && sim && !warmed) {
      warmed = true;
      const end = freeze ?? 8;
      for (let k = 0; k * (1 / 60) < end; k++) {
        const tt = k / 60;
        simStep(tt, tt, 1 / 60);
      }
    }
    concept.step?.(f);
    if (moving) simStep(t, intro, dt);
    gl.useProgram(main);
    common(main, t, intro);
    f.u = uOf(main);
    concept.update?.(f);
    if (sim) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets[0]!.tex);
      gl.uniform1i(f.u("uState"), 0);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames++;
    window.__bg!.frames = frames;

    if (!shown) {
      shown = true;
      host.setAttribute("data-shader", "");
    }
    // Between idle frames, sleep until just before the next one is due: asking
    // for every screen refresh would wake the whole page each time. Counted
    // from this frame's start, so the time spent drawing isn't added on top.
    if (moving && settled)
      nap = setTimeout(kick, now + IDLE_MS - 5 - performance.now());
    else if (moving) raf = requestAnimationFrame(frame);
  };
  let stopped = false;
  const kick = () => {
    if (stopped) return;
    clearTimeout(nap);
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const ro = new ResizeObserver(() => {
    measured = 0;
    kick();
  });
  ro.observe(canvas);
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  addEventListener("scroll", kick, { passive: true });
  document.addEventListener("visibilitychange", kick);
  const mo = new MutationObserver(() => {
    measured = 0;
    kick();
  });
  mo.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-world"],
    childList: true,
  });
  // Draw first after the page has painted (no LCP cost).
  const idle =
    window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
  idle(() => kick());

  // ?bench=1: time 120 full-screen draws, each waited out with gl.finish,
  // and report the average GPU+driver cost per frame in window.__bg.gpuMs.
  if (q.get("bench") === "1")
    setTimeout(() => {
      // Batches of 60 draws, one wait each (a single draw is below the
      // timer's resolution); the per-draw cost of the best and median batch.
      const ms: number[] = [];
      for (let b = 0; b < 5; b++) {
        gl.finish();
        const a = performance.now();
        for (let i = 0; i < 60; i++) gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        ms.push((performance.now() - a) / 60);
      }
      ms.sort((x, y) => x - y);
      window.__bg!.gpuMs = [ms[0]!, ms[2]!];
    }, 4000);

  return () => {
    stopped = true;
    clearTimeout(nap);
    cancelAnimationFrame(raf);
    ro.disconnect();
    mo.disconnect();
    removeEventListener("pointermove", onPointer);
    document.removeEventListener("pointerleave", onLeave);
    removeEventListener("scroll", kick);
    document.removeEventListener("visibilitychange", kick);
    host.removeAttribute("data-shader");
  };
}
