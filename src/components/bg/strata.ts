/**
 * Concept F, "strata" (depth layers). Six ridges of ink at different depths
 * fill the lower part of the first screen, like layered paper or an ink-wash
 * landscape: far ridges pale with haze, near ones dark, each with a thin rim
 * of cool light along its crest and a soft shadow on the ridge behind. A low
 * cool dawn glows behind the farthest one. On arrival the ridges rise into
 * place from back to front. Mist drifts between them. The pointer shifts
 * them in parallax by depth and its light travels along the crests under it;
 * scrolling sinks them at different speeds.
 */
import type { Concept } from "./runtime";

const FRAG = `
const int L = 6;
float ridge(float x, int i, float t) {
  float fi = float(i);
  float sc = mix(520.0, 260.0, fi / 5.0) * uCol.w;
  float amp = mix(0.06, 0.09, fi / 5.0) * uStage;
  float n = fbm(vec2(x / sc + fi * 13.7 + uSeed, fi * 3.1 + t * 0.015));
  float n2 = vnoise(vec2(x / (sc * 0.33) + fi * 5.3, t * 0.02));
  return (n - 0.5) * 2.0 * amp + (n2 - 0.5) * amp * 0.25;
}
void main() {
  vec2 p = px();
  float s = uCol.w;
  float t = uTime;
  float H = uRes.y;
  vec2 pn = uPointerV.z > 0.01 ? (uPointer.xy / uRes - 0.5) * uPointerV.z : vec2(0.0);

  // Sky: a low cool dawn behind the far ridge.
  vec3 col = uBase;
  float horizon = 0.62 * uStage;
  float glowY = exp(-pow((p.y - horizon) / (0.2 * H), 2.0));
  float glowX = exp(-pow((p.x - uRes.x * 0.42) / (0.55 * uRes.x), 2.0));
  col += mix(uPool, uCyan, 0.35) * glowY * glowX * 0.07 * smoothstep(0.0, 2.0, uIntro);

  // Ridges, back (0) to front (5).
  float covered = 0.0;
  for (int i = 0; i < L; i++) {
    float fi = float(i);
    float depth = (fi + 1.0) / float(L);
    // Rise in, back first.
    float rise = smoothstep(0.2 + fi * 0.22, 1.3 + fi * 0.22, uIntro);
    rise = 1.0 - pow(1.0 - rise, 3.0);
    float base = uStage * mix(0.6, 1.02, fi / 5.0) + (1.0 - rise) * H * (0.45 + 0.1 * fi);
    float px_ = p.x + pn.x * 60.0 * s * depth;
    float y = base + ridge(px_, i, t) - pn.y * 25.0 * s * depth + uScroll.x * (0.15 + 0.5 * depth);
    float below = p.y - y;
    if (below > 0.0) {
      // Atmospheric perspective: far ridges paler.
      vec3 layer = mix(uBase * 1.0 + uPool * 0.06, uBase * 0.72, depth);
      // Light falls from above onto the crest and fades into the body.
      layer += mix(uPool, uCyan, 0.3) * exp(-below / (60.0 * s)) * 0.04 * (1.0 - depth * 0.5);
      col = layer;
      covered = fi + 1.0;
      // Mist pooling in the valley above the next ridge.
    }
    // Rim light on the crest; brighter where the pointer's light is.
    float rim = exp(-pow(below / (0.9 * s), 2.0));
    float lamp = uPointerV.z * exp(-pow((p.x - uPointer.x) / (220.0 * s), 2.0));
    float sweep = exp(-pow((p.x - (uCol.x + (uCol.y - uCol.x) * fract(t * 0.035 + fi * 0.13))) / (260.0 * s), 2.0));
    float rimA = (0.06 + 0.08 * (1.0 - depth)) * smoothstep(1.0 + fi * 0.22, 1.6 + fi * 0.22, uIntro);
    col += uLight * rim * (rimA + 0.18 * lamp + 0.06 * sweep) * copyGuard(p, 0.3);
  }
  // Mist drifting between the ridges.
  float mist = fbm(vec2(p.x / (700.0 * s) - t * 0.02, p.y / (90.0 * s)));
  float mistBand = exp(-pow((p.y - uStage * 0.8 - uScroll.x * 0.4) / (0.14 * uStage), 2.0));
  col += mix(uPool, uLight, 0.3) * mist * mistBand * 0.03;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG };
export default concept;
