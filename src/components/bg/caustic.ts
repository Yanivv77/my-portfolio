/**
 * Concept E, "caustic" (refraction). The page sits under still, deep water:
 * a slow web of caustic light moves across the ground, brightest under the
 * first screen's open middle. On arrival one drop falls beside the headline
 * and its ripples run out across the page, the caustics sharpening as they
 * pass. The pointer trails a soft wake (a real wave simulation) that bends
 * the light under it; scrolling stirs the surface.
 */
import type { Concept } from "./runtime";

const SIM = `
uniform float uDt;
void main() {
  vec2 uv = gl_FragCoord.xy / uStateRes;
  vec2 tx = 1.0 / uStateRes;
  vec4 st = texture(uState, uv);
  float h = st.r, prev = st.g;
  float n = texture(uState, uv + vec2(tx.x, 0)).r + texture(uState, uv - vec2(tx.x, 0)).r
    + texture(uState, uv + vec2(0, tx.y)).r + texture(uState, uv - vec2(0, tx.y)).r;
  float next = (n * 0.5 - prev) * 0.985;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uRes;
  float s = uCol.w;
  // Pointer wake.
  vec2 q = p - uPointer.zw;
  float sp = clamp(length(uPointerV.xy) / (900.0 * s), 0.0, 1.0);
  next += exp(-dot(q, q) / pow(9.0 * s, 2.0)) * sp * uPointerV.z * 0.5;
  // The arrival drop.
  vec2 dropAt = vec2(mix(uHead.z, uRingC.x - uRingC.z, 0.5), uRingC.z > 0.0 ? uRingC.y : uRes.y * 0.4);
  if (uRingC.z <= 0.0) dropAt = vec2(uRes.x * 0.6, uRes.y * 0.4);
  float drop = step(0.7, uIntro) * step(uIntro - uDt, 0.7);
  vec2 dq = p - dropAt;
  next -= drop * exp(-dot(dq, dq) / pow(14.0 * s, 2.0)) * 3.0;
  // Scroll stirs.
  next += (vnoise(p / (30.0 * s) + uTime) - 0.5) * clamp(abs(uScroll.y) / (3000.0 * s), 0.0, 1.0) * 0.08;
  outColor = vec4(next, h, 0.0, 1.0);
}`;

const FRAG = `
float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 4; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}
void main() {
  vec2 p = px();
  float s = uCol.w;
  vec2 suv = gl_FragCoord.xy / uRes;
  vec2 tx = 1.0 / uStateRes;
  float hx = texture(uState, suv + vec2(tx.x, 0)).r - texture(uState, suv - vec2(tx.x, 0)).r;
  float hy = texture(uState, suv + vec2(0, tx.y)).r - texture(uState, suv - vec2(0, tx.y)).r;
  vec2 grad = vec2(hx, hy);
  float energy = clamp(length(grad) * 6.0, 0.0, 1.0);
  vec2 q = (p + vec2(0.0, uScroll.x * 0.4)) / (900.0 * s) + grad * 0.25;
  float c = caustic(q, uTime * 0.22 + 23.0);
  float c2 = caustic(q * 1.7 + 3.1, uTime * 0.17 + 11.0);
  float caus = c * 0.65 + c2 * 0.35;
  // Brightest in the open middle of the first screen, falling away below.
  float yy = p.y;
  float area = exp(-pow((p.x - uRes.x * 0.5) / (0.6 * uRes.x), 2.0)) * (0.35 + 0.65 * exp(-yy / (0.9 * uRes.y)));
  float reveal = smoothstep(0.4, 2.6, uIntro);
  float guard = copyGuard(p, 0.35);
  vec3 lightCol = mix(uCyan, uLight, 0.4);
  vec3 col = uBase;
  col += uPool * area * 0.02;
  col += lightCol * caus * area * (0.17 * reveal + 0.08 * energy) * guard;
  // The surface itself catches light where it bends.
  col += uLight * max(grad.x - grad.y, 0.0) * 0.8 * guard;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG, sim: { frag: SIM, scale: 0.35 } };
export default concept;
