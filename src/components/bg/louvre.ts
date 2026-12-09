/**
 * Concept B, "louvre" (volumetric light through the grid). Above the page,
 * just under the header, the grid's columns are slats of a louvre; a cool
 * light behind it falls through the columns as shafts in haze, crisp at the
 * top and softening as they fall (penumbra), with dust drifting in them. On
 * arrival the louvre opens: the slats turn and light floods down. The light's
 * angle follows the pointer slowly (the column under the pointer opens
 * wider); scrolling turns the light like the sun moving.
 */
import type { Concept } from "./runtime";

let ang = -0.32;
let angV = 0;

const FRAG = `
uniform float uAng;
void main() {
  vec2 p = px();
  float s = uCol.w;
  float P = colPitch();
  float ox = uCol.x;
  float top = uCol.z;
  float y = max(p.y - top, 0.0);
  float below = smoothstep(-2.0 * s, 6.0 * s, p.y - top);
  float ta = tan(uAng);
  // Where this pixel's ray crosses the louvre plane.
  float u = p.x - y * ta;
  float k = (u - ox) / P;
  float fr = fract(k);
  float ci = floor(k);
  // The louvre opens on arrival.
  float open = smoothstep(0.3, 2.4, uIntro);
  open = open * open * (3.0 - 2.0 * open);
  float ptrCol = floor((uPointer.x - uPointer.y * ta + (uPointer.y - top) * 0.0 - ox) / P);
  float wider = uPointerV.z * (ci == floor(((uPointer.x - max(uPointer.y - top, 0.0) * ta) - ox) / P) ? 1.0 : 0.0);
  float ap = (0.12 + 0.5 * open + 0.12 * wider) * 0.5;
  float soft = (1.5 + y * 0.035) / P;
  float shaft = smoothstep(0.5 - ap - soft, 0.5 - ap + soft, fr) * smoothstep(0.5 + ap + soft, 0.5 + ap - soft, fr);
  // Each column's light differs a little.
  float colRnd = 0.65 + 0.35 * hash12(vec2(ci, uSeed));
  // Only the content column's slats pass light.
  float inside = smoothstep(uCol.x - 20.0 * s, uCol.x + 30.0 * s, u) * smoothstep(uCol.y + 20.0 * s, uCol.y - 30.0 * s, u);
  // Haze: slow drifting density.
  float t = uTime;
  float haze = fbm(vec2(p.x / (520.0 * s) + t * 0.018, p.y / (380.0 * s) - t * 0.03));
  haze = 0.45 + 0.9 * haze;
  float fall = exp(-y / (0.62 * uRes.y));
  float vol = shaft * colRnd * inside * fall * haze * below * copyGuard(p, 0.5);
  // Dust in the light: sparse motes drifting up and across.
  vec2 dg = (p + vec2(t * 6.0, t * 11.0) * s) / (26.0 * s);
  vec2 dc = floor(dg);
  vec2 dr = hash22(dc + uSeed);
  vec2 dpos = (dc + 0.2 + 0.6 * dr) * 26.0 * s - vec2(t * 6.0, t * 11.0) * s;
  float mote = smoothstep(1.4 * s, 0.2 * s, length(p - dpos)) * step(0.82, hash12(dc * 1.7 + 3.0));
  float twinkle = 0.5 + 0.5 * sin(t * 1.7 + dr.x * 40.0);
  // The slats themselves: faint bars on the rule line, lit at their edges.
  float slatRow = exp(-pow((p.y - top) / (1.2 * s), 2.0));
  float slat = slatRow * (1.0 - smoothstep(0.5 - ap, 0.5 - ap + 0.02, fract((p.x - ox) / P)) * smoothstep(0.5 + ap, 0.5 + ap - 0.02, fract((p.x - ox) / P)));
  float slatIn = smoothstep(uCol.x, uCol.x + 4.0 * s, p.x) * smoothstep(uCol.y, uCol.y - 4.0 * s, p.x);

  vec3 lightCol = mix(mix(uCyan, uLight, 0.4), uPool, smoothstep(0.0, 0.6 * uRes.y, y));
  vec3 col = uBase;
  // The room: a dim ambient fall-off from the top.
  col += uPool * exp(-y / (0.5 * uRes.y)) * 0.012;
  col += lightCol * vol * 0.085;
  col += uLight * mote * vol * 2.2 * twinkle * copyGuard(p, 0.0);
  col += uLight * slat * slatIn * 0.1 * open;
  // Shafts hitting the floor: a faint pool at the bottom of the first screen.
  col *= vignette();
  outColor = finish(col);
}`;

const concept: Concept = {
  frag: FRAG,
  step: (f) => {
    // The light's angle: rest, swung by the pointer, turned by scroll.
    const px = f.ptr[2] > 0.05 && f.ptr[0] >= 0 ? f.ptr[0] / f.w - 0.5 : 0;
    const want =
      -0.3 +
      px * 0.5 * f.ptr[2] +
      Math.min(f.scroll / f.h, 2) * 0.22 +
      (f.intro < 3 ? (1 - Math.min(f.intro / 3, 1)) * -0.25 : 0);
    if (!f.moving) {
      ang = want;
      return;
    }
    const w = 2.2;
    angV += (w * w * (want - ang) - 2 * w * angV) * f.dt;
    ang += angV * f.dt;
  },
  update: (f) => {
    f.gl.uniform1f(f.u("uAng"), ang);
  },
};
export default concept;
