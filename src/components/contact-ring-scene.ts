/**
 * The open ring, in WebGL: the site's ring of light as a 3D orbit. A fine
 * line of warm light, two comets chasing round it in opposite directions
 * (the second in the accent), a drift of light specks along the orbit and a
 * faint core that breathes. The orbit tilts toward the pointer.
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
  Timer,
  WebGLRenderer,
} from "three";

import { hex } from "@/lib/color-tokens";

export type ContactRingScene = {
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
  { coarse }: { coarse: boolean },
): ContactRingScene {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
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

  // The orbit's resting tilt, and where the pointer pulls it.
  const BASE_X = -0.62;
  const tilt = { x: BASE_X, y: 0 };
  const target = { x: BASE_X, y: 0 };
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const nx = ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2;
    const ny = ((e.clientY - (r.top + r.height / 2)) / window.innerHeight) * 2;
    target.y = Math.max(-1, Math.min(1, nx)) * 0.45;
    target.x = BASE_X + Math.max(-1, Math.min(1, ny)) * 0.3;
  };
  if (!coarse)
    window.addEventListener("pointermove", onPointer, { passive: true });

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
    // Ease toward the pointer's pull, frame-rate independent.
    const k = 1 - Math.exp(-dt * 3);
    tilt.x += (target.x - tilt.x) * k;
    tilt.y += (target.y - tilt.y) * k;
    orbit.rotation.set(tilt.x, tilt.y, t * 0.05);
    renderer.render(scene, camera);
  };

  // One still frame right away, so the ring is there before it moves.
  frame();

  return {
    start: () => renderer.setAnimationLoop(frame),
    stop: () => renderer.setAnimationLoop(null),
    dispose: () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      timer.dispose();
      for (const g of [ringGeo, speckGeo, coreGeo]) g.dispose();
      for (const m of [ringMat, speckMat, coreMat]) m.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
