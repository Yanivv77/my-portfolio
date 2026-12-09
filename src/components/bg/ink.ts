/**
 * Concept D, "ink" (cursor-reactive fluid). Cool light behaves like ink in
 * still water: on arrival it is poured in a thin line along the rule under
 * the header and curls slowly down into the page; a slow divergence-free
 * flow keeps it turning. The pointer stirs it (its velocity pushes the
 * fluid); scrolling drags it upward. The ink thins and fades over ~10 s,
 * and a faint source along the rule keeps feeding it.
 */
import type { Concept } from "./runtime";

const SIM = `
uniform float uDt;
vec2 curl(vec2 p, float t) {
  float e = 0.01;
  float n1 = fbm(p + vec2(0.0, e) + t), n2 = fbm(p - vec2(0.0, e) + t);
  float n3 = fbm(p + vec2(e, 0.0) + t), n4 = fbm(p - vec2(e, 0.0) + t);
  return vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uStateRes;
  vec2 texel = 1.0 / uStateRes;
  vec4 st = texture(uState, uv);
  vec2 vel = st.xy; // texels per second (y up)
  float s = uCol.w;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uRes; // canvas px, y down
  // Ambient flow: curl noise (in texel/s), a gentle sink downward.
  vec2 amb = curl(p / (420.0 * s), uTime * 0.03) * 9.0 + vec2(0.0, -3.0);
  // Advect by the total velocity.
  vec2 back = uv - (vel + amb) * uDt * texel;
  vec4 adv = texture(uState, back);
  vel = adv.xy * exp(-uDt / 1.6);
  float dye = adv.z * exp(-uDt / 14.0);
  // Diffuse a touch.
  float nb = (texture(uState, back + vec2(texel.x, 0)).z + texture(uState, back - vec2(texel.x, 0)).z
    + texture(uState, back + vec2(0, texel.y)).z + texture(uState, back - vec2(0, texel.y)).z) * 0.25;
  dye = mix(dye, nb * exp(-uDt / 14.0), 0.08);
  // Pointer: push and a little ink.
  vec2 q = p - uPointer.xy;
  float r = 70.0 * s;
  float g = exp(-dot(q, q) / (r * r)) * uPointerV.z;
  vec2 pv = vec2(uPointerV.x, -uPointerV.y) * uStateRes.x / uRes.x;
  vel += pv * g * min(uDt * 9.0, 1.0);
  dye += g * clamp(length(uPointerV.xy) / (1500.0 * s), 0.0, 1.0) * uDt * 1.2;
  // Scroll drags it up.
  vel.y += uScroll.y * uStateRes.y / uRes.y * 0.6 * uDt * 6.0;
  // The pour: along the rule under the header, strong on arrival, then faint.
  float rule = uCol.z + 14.0 * s;
  float along = smoothstep(uCol.x, uCol.x + 40.0 * s, p.x) * smoothstep(uCol.y, uCol.y - 40.0 * s, p.x);
  float pourFront = uCol.x + (uCol.y - uCol.x) * clamp((uIntro - 0.3) / 1.6, 0.0, 1.0);
  float poured = smoothstep(pourFront + 30.0 * s, pourFront - 30.0 * s, p.x) * step(0.3, uIntro);
  float band = exp(-pow((p.y - rule) / (5.0 * s), 2.0)) * along;
  float strength = mix(0.3, 1.0, exp(-max(uIntro - 2.0, 0.0) / 1.2));
  float pulse = 0.6 + 0.4 * vnoise(vec2(p.x / (60.0 * s), uTime * 0.5));
  dye += band * poured * strength * pulse * uDt * 3.0;
  outColor = vec4(vel, clamp(dye, 0.0, 1.5), 1.0);
}`;

const FRAG = `
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 tx = 1.0 / uStateRes;
  float d = texture(uState, uv).z;
  float dx = texture(uState, uv + vec2(tx.x, 0)).z - texture(uState, uv - vec2(tx.x, 0)).z;
  float dy = texture(uState, uv + vec2(0, tx.y)).z - texture(uState, uv - vec2(0, tx.y)).z;
  // Lit from above: wisps catch light on their upper edges.
  float rim = clamp(dy * 2.5 - dx * 0.5, 0.0, 1.0);
  vec2 p = px();
  float s = uCol.w;
  float guard = copyGuard(p, 0.45);
  float dd = 1.0 - exp(-d * 1.6);
  vec3 ink = mix(uPool, mix(uCyan, uLight, 0.5), clamp(d * 0.9, 0.0, 1.0));
  vec3 col = uBase;
  col += ink * dd * 0.2 * guard;
  col += uLight * rim * 0.12 * guard;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG, sim: { frag: SIM, scale: 0.25 } };
export default concept;
