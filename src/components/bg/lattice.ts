/**
 * Concept A, "lattice" (order from noise). Crosshair marks on the page's own
 * column grid. On arrival they are loose in a slow flow, faint and turned, and
 * they settle onto the grid in a wave from the top-left, each one ticking
 * bright as it locks. The pointer stirs the marks under it back into the flow
 * (a wake of disorder that heals behind it); scrolling stretches the marks
 * along the scroll like a long exposure. A faint cool light hangs from the
 * top.
 */
import type { Concept } from "./runtime";

const SIM = `
uniform float uDt;
void main() {
  vec2 uv = gl_FragCoord.xy / uStateRes;
  float d = texture(uState, uv).r;
  vec2 p = vec2(uv.x, 1.0 - uv.y) * uRes;
  float s = uCol.w;
  float sp = clamp(length(uPointerV.xy) / (1100.0 * s), 0.0, 1.0);
  float r = 120.0 * s;
  vec2 q = p - uPointer.xy;
  float splat = uPointerV.z * sp * exp(-dot(q, q) / (r * r));
  d = d * exp(-uDt / 1.1) + splat * uDt * 7.0;
  outColor = vec4(clamp(d, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const FRAG = `
float mark(vec2 d, float arm, float th, float rot, float stretch) {
  float c = cos(rot), sn = sin(rot);
  d = mat2(c, -sn, sn, c) * d;
  d.y /= stretch;
  float aa = uCol.w;
  float h = smoothstep(th + aa, th, abs(d.y)) * smoothstep(arm + aa, arm - aa, abs(d.x));
  float v = smoothstep(th + aa, th, abs(d.x)) * smoothstep(arm * stretch + aa, arm * stretch - aa, abs(d.y) * stretch);
  return max(h, v);
}

void main() {
  vec2 p = px();
  float s = uCol.w;
  float P = colPitch();
  float ox = gutterX0();
  float sc = uScroll.x * 0.3;
  float oy = uCol.z + P * 0.5 - sc;
  vec2 g = (p - vec2(ox, oy)) / P;
  vec2 cell = floor(g + 0.5);
  float sv = clamp(abs(uScroll.y) / (2600.0 * s), 0.0, 1.0);
  float stretch = 1.0 + 5.0 * sv * uMotion;

  vec3 col = uBase;
  float lit = 0.0;
  float flash = 0.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 c = cell + vec2(i, j);
    float rnd = hash12(c + uSeed * 7.13);
    vec2 home = vec2(ox, oy) + c * P;
    // When it locks: a wave from the top-left, with some scatter.
    float arrive = 0.5 + 0.12 * c.x + 0.16 * max(c.y, 0.0) + 0.6 * rnd;
    float ord = smoothstep(arrive, arrive + 1.3, uIntro);
    vec2 suv = vec2(home.x / uRes.x, 1.0 - home.y / uRes.y);
    float dis = texture(uState, suv).r;
    float loose = clamp((1.0 - ord) + dis, 0.0, 1.0);
    float t = uTime * 0.25;
    vec2 flow = vec2(vnoise(c * 0.37 + t + 3.1), vnoise(c * 0.41 - t + 7.7)) - 0.5;
    vec2 pos = home + flow * P * 0.9 * loose;
    float rot = (rnd - 0.5) * 2.4 * loose;
    float major = (mod(c.x, 3.0) < 0.5 && mod(c.y, 3.0) < 0.5) ? 1.0 : 0.0;
    float arm = (major > 0.5 ? 7.0 : 4.5) * s;
    float m = mark(p - pos, arm, 0.5 * s, rot, stretch);
    // Lock tick: a brief brightening right after it lands.
    float since = uIntro - (arrive + 1.3);
    float tick = since > 0.0 ? exp(-since / 0.35) * smoothstep(0.0, 0.05, since) : 0.0;
    // Slow idle: a soft diagonal swell reads across the lattice.
    float swell = 0.5 + 0.5 * sin(0.9 * (c.x * 0.5 - c.y * 0.8) - uTime * 0.6);
    swell = pow(swell, 6.0);
    float a = mix(0.05, 0.12 + 0.05 * major, ord) * (1.0 - 0.5 * dis) + 0.12 * swell * ord;
    lit = max(lit, m * a);
    flash = max(flash, m * tick);
  }
  vec3 hot = mix(uLight, vec3(1.0), 0.5);
  float cg = copyGuard(p, 0.12);
  col += (uLight * lit + hot * flash * 0.55) * cg;
  // A faint hang of light from the top, the lattice's own lamp.
  float top = px().y;
  float hang = exp(-top / (0.55 * uRes.y)) * exp(-pow((p.x - uRes.x * 0.38) / (0.5 * uRes.x), 2.0));
  col += mix(uCyan, uPool, smoothstep(0.0, 0.5 * uRes.y, top)) * hang * 0.035;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG, sim: { frag: SIM, scale: 0.2 } };
export default concept;
