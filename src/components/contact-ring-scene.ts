/**
 * The open ring, in WebGL: the site's ring of light as a 3D orbit. A fine
 * line of warm light, two comets chasing round it in opposite directions
 * (the second in the accent), a drift of light specks along the orbit and a
 * faint core that breathes. It moves with physics: the tilt swings toward
 * the pointer on a spring (one soft overshoot), scrolling gives the orbit a
 * push that friction eases away, and a bead near the pointer leans toward
 * it and grows, then springs back.
 * The AI models ride the orbit as beads of light, each logo in a small
 * dark disc edged in the ring's light, always facing the viewer and dimming
 * as it passes behind.
 *
 * Plain three.js (r187), loaded only when the contact block comes into view
 * (ContactRing.tsx). Colors come from the palette; every number below is
 * geometry or timing local to this one scene.
 */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Timer,
  Vector3,
  CanvasTexture,
  WebGLRenderer,
} from "three";

import { aiLogos } from "@/lib/ai-logos";
import { hex } from "@/lib/color-tokens";

export type ContactRingScene = {
  /** Compiled, with its first frame drawn. */
  ready: Promise<void>;
  start: () => void;
  stop: () => void;
  dispose: () => void;
};

/** Radius of the ring in scene units; everything else is sized from it. */
const R = 0.82;
const SPECKS = 900;

const OUTPUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

export function createContactRingScene(
  host: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  { coarse }: { coarse: boolean },
): ContactRingScene {
  const renderer = new WebGLRenderer({ canvas, context });
  // Reading a shader's log waits for the driver; only useful while developing.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, 5);

  const ring = new Color(hex("ring"));
  const accent = new Color(hex("accent"));
  const cool = new Color(hex("fg"));

  // The orbit: everything that tilts lives in one group.
  const orbit = new Group();
  scene.add(orbit);

  // 1. The ring: a thin line of light with a soft halo, and two comets
  //    whose tails fade behind them, drawn in the fragment shader.
  const ringGeo = new RingGeometry(R - 0.09, R + 0.09, 256, 1);
  const ringMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRadius: { value: R },
      uRing: { value: ring },
      uAccent: { value: accent },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRadius;
      uniform vec3 uRing;
      uniform vec3 uAccent;
      varying vec2 vPos;
      const float TAU = 6.28318530718;

      // How far behind a comet's head this angle is (0 at the head).
      float behind(float head, float a) {
        return mod(head - a, TAU);
      }

      void main() {
        float r = length(vPos);
        float a = atan(vPos.y, vPos.x);
        float d = abs(r - uRadius);

        float line = exp(-pow(d / 0.006, 2.0));
        float halo = exp(-d / 0.035);

        float t1 = behind(uTime * 0.9, a);
        float t2 = behind(-uTime * 0.55 + 3.14159, -a);
        float c1 = exp(-t1 * 2.2);
        float c2 = exp(-t2 * 3.0);

        vec3 color = uRing * (line * 0.45 + halo * 0.08);
        color += uRing * (line * 1.6 + halo * 0.5) * c1;
        color += uAccent * (line * 1.2 + halo * 0.35) * c2;

        float alpha = clamp(max(max(color.r, color.g), color.b), 0.0, 1.0);
        gl_FragColor = vec4(color, alpha);
        ${OUTPUT}
      }
    `,
  });
  orbit.add(new Mesh(ringGeo, ringMat));

  // 2. Specks of light drifting along the orbit, twinkling.
  const positions = new Float32Array(SPECKS * 3);
  const seeds = new Float32Array(SPECKS * 4);
  for (let i = 0; i < SPECKS; i++) {
    // Most specks hug the ring; a few wander inside it.
    const inner = Math.random() < 0.2;
    const spread = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const radius = inner ? R * (0.35 + Math.random() * 0.6) : R + spread * 0.12;
    seeds.set(
      [
        Math.random() * Math.PI * 2, // angle
        radius,
        (0.04 + Math.random() * 0.16) * (Math.random() < 0.5 ? -1 : 1), // speed
        Math.random(), // seed
      ],
      i * 4,
    );
    positions.set([0, 0, (Math.random() - 0.5) * 0.08], i * 3);
  }
  const speckGeo = new BufferGeometry();
  speckGeo.setAttribute("position", new BufferAttribute(positions, 3));
  speckGeo.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  const speckMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: renderer.getPixelRatio() },
      uRing: { value: ring },
      uCool: { value: cool },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uScale;
      attribute vec4 aSeed;
      varying float vTwinkle;
      varying float vMix;
      void main() {
        float angle = aSeed.x + uTime * aSeed.z;
        float radius = aSeed.y + sin(uTime * 0.6 + aSeed.w * 6.2831) * 0.015;
        vec3 p = vec3(cos(angle) * radius, sin(angle) * radius, position.z);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float s = sin(uTime * (1.2 + aSeed.w * 2.0) + aSeed.w * 40.0);
        vTwinkle = 0.25 + 0.75 * s * s;
        vMix = aSeed.w;
        gl_PointSize = (1.4 + aSeed.w * 2.2) * uScale * (5.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uRing;
      uniform vec3 uCool;
      varying float vTwinkle;
      varying float vMix;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float soft = smoothstep(0.5, 0.0, d);
        vec3 color = mix(uRing, uCool, step(0.8, vMix) * 0.6);
        float alpha = soft * vTwinkle * 0.7;
        gl_FragColor = vec4(color * alpha, alpha);
        ${OUTPUT}
      }
    `,
  });
  orbit.add(new Points(speckGeo, speckMat));

  // 3. The core: a faint warm light at the center, breathing.
  const coreGeo = new PlaneGeometry(R * 1.6, R * 1.6);
  const coreMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uRing: { value: ring } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uRing;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(1.0 - d, 0.0), 2.4);
        float breathe = 0.75 + 0.25 * sin(uTime * 1.05);
        float alpha = glow * 0.16 * breathe;
        gl_FragColor = vec4(uRing * alpha, alpha);
        ${OUTPUT}
      }
    `,
  });
  const core = new Mesh(coreGeo, coreMat);
  scene.add(core);

  // 4. The AI models as beads on the ring: each logo drawn once into a
  //    small canvas (a dark disc, a ring-light edge, the mark in the ink),
  //    then shown as a sprite that rides the orbit.
  const BEAD_PX = 128;
  const BEAD = 0.26;
  const beads = aiLogos.map((logo) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = BEAD_PX;
    const ctx = canvas.getContext("2d")!;
    const c = BEAD_PX / 2;
    ctx.beginPath();
    ctx.arc(c, c, c - 3, 0, Math.PI * 2);
    ctx.fillStyle = hex("bg-raise");
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = hex("ring");
    ctx.stroke();
    const mark = BEAD_PX * 0.5;
    ctx.translate(c - mark / 2, c - mark / 2);
    ctx.scale(mark / 24, mark / 24);
    ctx.fillStyle = hex("fg");
    ctx.fill(new Path2D(logo.path), "evenodd");
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    const material = new SpriteMaterial({
      map,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const sprite = new Sprite(material);
    sprite.renderOrder = 2;
    orbit.add(sprite);
    return { sprite, material, map };
  });
  const at = new Vector3();
  const onScreen = new Vector3();
  const ahead = new Vector3();

  // ---------- physics ----------
  // Everything that moves has mass: damped springs, stepped at a fixed
  // small interval so they behave the same at any frame rate.
  type Spring = { x: number; v: number };
  const STEP = 1 / 120;
  const pull = (s: Spring, to: number, k: number, c: number, h: number) => {
    s.v += (k * (to - s.x) - c * s.v) * h;
    s.x += s.v * h;
  };
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));

  // The tilt swings toward the pointer like a gyroscope: a spring a little
  // under critical damping, so it overshoots once, softly, and settles.
  // Laid back about 63 degrees: a wide, level ellipse.
  const BASE_X = -1.1;
  const tiltX: Spring = { x: BASE_X, v: 0 };
  const tiltY: Spring = { x: 0, v: 0 };
  const target = { x: BASE_X, y: 0 };
  const pointer = { x: 0, y: 0, on: false };
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const nx = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2;
    const ny = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2;
    target.y = clamp(nx, -1, 1) * 0.18;
    target.x = BASE_X + clamp(ny, -1, 1) * 0.22;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.on = true;
  };
  const onLeave = () => {
    pointer.on = false;
  };
  if (!coarse) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  // The orbit has momentum: scrolling gives it a push, friction brings it
  // back to its resting drift.
  const SPIN = 0.12;
  let spin = SPIN;
  let phase = 0;
  let lastY = window.scrollY;
  const onScroll = () => {
    spin += clamp((window.scrollY - lastY) * 0.004, -0.5, 0.5);
    spin = clamp(spin, -2, 2);
    lastY = window.scrollY;
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  // Each bead keeps its place on the ring with a spring (an offset along
  // the ring) and answers the pointer with another (how much it grows).
  const beadState = beads.map(() => ({
    lean: { x: 0, v: 0 } as Spring,
    grow: { x: 0, v: 0 } as Spring,
  }));
  /** How close, in CSS px, the pointer must come to draw a bead. */
  const REACH = 90;

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const timer = new Timer();
  timer.connect(document);

  const frame = () => {
    timer.update();
    const t = timer.getElapsed();
    const dt = Math.min(timer.getDelta(), 0.05);
    ringMat.uniforms.uTime!.value = t;
    speckMat.uniforms.uTime!.value = t;
    coreMat.uniforms.uTime!.value = t;
    const steps = Math.max(1, Math.ceil(dt / STEP));
    const h = dt / steps;
    for (let s = 0; s < steps; s++) {
      pull(tiltX, target.x, 22, 5.2, h);
      pull(tiltY, target.y, 22, 5.2, h);
    }
    // Friction returns the spin to its drift; the phase integrates it.
    spin += (SPIN - spin) * (1 - Math.exp(-dt * 1.2));
    phase += spin * dt;
    // No roll: the ellipse stays level; its light and beads do the moving.
    orbit.rotation.set(tiltX.x, tiltY.x, 0);
    orbit.updateMatrixWorld();

    // Only read layout when a pointer is there to answer.
    const box = pointer.on ? renderer.domElement.getBoundingClientRect() : null;
    const toPx = (v: Vector3) => {
      v.project(camera);
      return {
        x: box!.left + ((v.x + 1) / 2) * box!.width,
        y: box!.top + ((1 - v.y) / 2) * box!.height,
      };
    };
    beads.forEach(({ sprite, material }, i) => {
      const st = beadState[i]!;
      const a = phase + (i / beads.length) * Math.PI * 2 + st.lean.x;
      // Each bead floats a little off the ring's plane, on its own rhythm.
      const bob = Math.sin(t * 0.7 + i * 1.7) * 0.05;
      sprite.position.set(Math.cos(a) * R, Math.sin(a) * R, bob);
      sprite.getWorldPosition(at);

      // The pointer draws a bead: the nearer it is, the more the bead leans
      // along the ring toward it and grows; let go, and it springs back.
      let near = 0;
      let lean = 0;
      if (pointer.on) {
        const p = toPx(onScreen.copy(at));
        ahead.set(Math.cos(a + 0.05) * R, Math.sin(a + 0.05) * R, bob);
        const q = toPx(orbit.localToWorld(ahead));
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        near = Math.max(0, 1 - Math.hypot(dx, dy) / REACH);
        lean = near * 0.14 * Math.sign((q.x - p.x) * dx + (q.y - p.y) * dy);
      }
      for (let s = 0; s < steps; s++) {
        pull(st.lean, lean, 30, 7, h);
        pull(st.grow, near, 40, 8, h);
      }

      // Depth, kept subtle: beads behind stay clear (80%), those in front are
      // full strength and a touch larger.
      const front = clamp((at.z + R) / (2 * R), 0, 1);
      const g = Math.max(0, st.grow.x);
      material.opacity = clamp(0.8 + 0.2 * front + g * 0.2, 0, 1);
      const size = BEAD * (0.9 + 0.15 * front) * (1 + 0.3 * g);
      sprite.scale.set(size, size, 1);
    });
    renderer.render(scene, camera);
  };

  // The shaders compile in the background (drawing at once would freeze the
  // scroll until they're done); the CSS ring stands in until then.
  let disposed = false;
  const ready = renderer.compileAsync(scene, camera).then(() => {
    // One still frame right away, so the ring is there before it moves.
    if (!disposed) frame();
  });

  return {
    ready,
    start: () => renderer.setAnimationLoop(frame),
    stop: () => renderer.setAnimationLoop(null),
    dispose: () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      timer.dispose();
      for (const g of [ringGeo, speckGeo, coreGeo]) g.dispose();
      for (const m of [ringMat, speckMat, coreMat]) m.dispose();
      for (const b of beads) {
        b.map.dispose();
        b.material.dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
