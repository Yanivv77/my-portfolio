/**
 * Concept H, "dots" (a halftone of light). A matrix of fine dots on the
 * page's grid (four to a column, every fourth on a gutter) renders the light
 * the way print renders tone: where the light is stronger the dots grow.
 * The light is two slow, soft fields drifting under the first screen. On
 * arrival a scan line runs down from the header and the dots switch on
 * behind it. The pointer is a lens: dots under it swell and part outward,
 * trailing a wake as it moves; scrolling stretches the dots into short
 * dashes along the scroll.
 */
import type { Concept } from "./runtime";

const FRAG = `
void main() {
  vec2 p = px();
  float s = uCol.w;
  float t = uTime;
  float P = colPitch() / 4.0;
  float ox = gutterX0();
  float oy = uCol.z + P * 0.5 - uScroll.x * 0.25;
  vec2 g = (p - vec2(ox, oy)) / P;
  vec2 cell = floor(g + 0.5);
  float sv = clamp(abs(uScroll.y) / (2600.0 * s), 0.0, 1.0);
  float stretch = 1.0 + 4.0 * sv * uMotion;
  float scanY = uCol.z + (uIntro - 0.3) * 0.9 * uRes.y;
  float best = 0.0;
  float hot = 0.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 c = cell + vec2(i, j);
    vec2 home = vec2(ox, oy) + c * P;
    // The light field at this dot.
    vec2 a = vec2(uRes.x * (0.32 + 0.1 * sin(t * 0.05)), uRes.y * (0.3 + 0.08 * cos(t * 0.04)));
    vec2 b = vec2(uRes.x * (0.68 + 0.08 * cos(t * 0.035)), uRes.y * (0.7 + 0.1 * sin(t * 0.045)));
    float L = exp(-pow(length((home - a) / vec2(0.36 * uRes.x, 0.36 * uRes.y)), 2.0))
            + 0.6 * exp(-pow(length((home - b) / vec2(0.3 * uRes.x, 0.3 * uRes.y)), 2.0));
    L += 0.25 * (fbm(home / (300.0 * s) + t * 0.03) - 0.5);
    // The lens.
    vec2 q = home - uPointer.xy;
    float lr = 130.0 * s;
    float lens = uPointerV.z * exp(-dot(q, q) / (lr * lr));
    vec2 push = normalize(q + 1e-3) * lens * P * 0.6 - uPointerV.xy * 0.03 * lens;
    vec2 pos = home + push;
    float on = smoothstep(scanY, scanY - 40.0 * s, home.y);
    float gut = mod(c.x, 4.0) < 0.5 ? 1.0 : 0.0;
    float r = (0.45 + 1.5 * clamp(L, 0.0, 1.2) + 1.3 * lens + 0.25 * gut) * s * on;
    vec2 d = p - pos;
    d.y /= stretch;
    float dot_ = smoothstep(r + 0.7 * s, r - 0.5 * s, length(d));
    float lum = (0.07 + 0.1 * clamp(L, 0.0, 1.0) + 0.18 * lens + 0.03 * gut);
    best = max(best, dot_ * lum);
    hot = max(hot, dot_ * exp(-pow((home.y - scanY) / (14.0 * s), 2.0)));
  }
  float guard = copyGuard(p, 0.3);
  vec3 col = uBase;
  col += uLight * best * guard + mix(uLight, vec3(1.0), 0.5) * hot * 0.4;
  float scan = exp(-pow((p.y - scanY) / (1.0 * s), 2.0)) * step(uIntro, 2.0) * smoothstep(uCol.x, uCol.x + 20.0 * s, p.x) * smoothstep(uCol.y, uCol.y - 20.0 * s, p.x);
  col += uLight * scan * 0.25;
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = { frag: FRAG };
export default concept;
