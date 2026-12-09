/**
 * Concept G, "signal" (a ridge plot of layers). Thirty-two hairlines span
 * the content column in the lower part of the first screen, one behind the
 * other, each a layer a signal passes through. Pulses travel through them
 * from back to front, each layer answering a little later and a little
 * changed, the way activations move through a network; nearer lines hide
 * the ones behind. On arrival the lines are drawn left to right like a trace
 * being acquired. The pointer raises a peak in the lines beneath it;
 * scrolling spreads the layers apart.
 */
import type { Concept } from "./runtime";

const FRAG = `
const int N = 32;
float pulseAt(float x, float k, float t) {
  float v = 0.0;
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    float period = 7.0 + fj * 2.3;
    float ph = fract((t - k * 0.06) / period + fj * 0.37);
    float cx = mix(0.1, 0.9, hash12(vec2(floor((t - k * 0.06) / period + fj * 0.37), fj + uSeed)));
    float w = 0.05 + 0.03 * fj;
    float env = sin(3.14159 * ph);
    v += env * env * exp(-pow((x - cx) / w, 2.0)) * (0.7 + 0.3 * sin(x * 60.0 + fj));
  }
  return v;
}
void main() {
  vec2 p = px();
  float s = uCol.w;
  float t = uTime;
  float xl = uCol.x, xr = uCol.y;
  float len = xr - xl;
  float x = (p.x - xl) / len;
  float H = uRes.y;
  float spread = 1.0 + clamp(uScroll.x / H, 0.0, 1.5) * 0.8;
  float y0 = uStage * 0.6;
  float dy = uStage * 0.38 / float(N) * spread;
  float amp = uStage * 0.16;
  vec3 col = uBase;
  float edge = smoothstep(0.0, 0.06, x) * smoothstep(1.0, 0.94, x);
  float lit = 0.0;
  // Front (last) to back.
  for (int ii = N - 1; ii >= 0; ii--) {
    float k = float(ii);
    float base = y0 + k * dy - uScroll.x * 0.3;
    // Envelope: lines are calm at the ends, live in the middle.
    float env = smoothstep(0.0, 0.25, x) * smoothstep(1.0, 0.75, x);
    float d = pulseAt(x, k, t) * env;
    d += 0.06 * (vnoise(vec2(x * 30.0, k * 0.7 + t * 0.3)) - 0.5) * env;
    // Pointer: a peak in the lines near it.
    float px0 = (uPointer.x - xl) / len;
    float near = exp(-pow((base - uPointer.y) / (110.0 * s), 2.0));
    d += 0.9 * uPointerV.z * near * exp(-pow((x - px0) / 0.035, 2.0));
    float y = base - d * amp;
    // Drawn left to right on arrival.
    float drawT = clamp((uIntro - 0.3 - k * 0.025) / 1.5, 0.0, 1.0);
    float drawn = step(x, drawT * 1.02);
    float tip = exp(-pow((x - drawT) * len / (6.0 * s), 2.0)) * step(drawT, 0.999) * step(0.001, drawT);
    float dist = abs(p.y - y);
    float line = exp(-pow(dist / (0.75 * s), 2.0)) * edge * drawn;
    float depth = k / float(N - 1);
    float a = (0.08 + 0.12 * depth) * (1.0 + 2.5 * clamp(d, 0.0, 1.0));
    lit += line * a + exp(-pow(dist / (1.5 * s), 2.0)) * tip * 0.6;
    // Below this line's curve, everything behind is hidden.
    if (p.y > y + 0.75 * s && x > 0.0 && x < 1.0) break;
  }
  col += uLight * lit * copyGuard(p, 0.25);
  // A faint wash where the plot lives.
  col += uPool * exp(-pow((p.y - y0 - 0.2 * uStage) / (0.3 * uStage), 2.0)) * 0.02;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG };
export default concept;
