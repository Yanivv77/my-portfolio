/**
 * Background concepts (prototype tournament). Selected with ?bg=<id>; the
 * default (no param) stays the shipped aura shader.
 */
import type { Concept } from "./runtime";

export const concepts: Record<string, () => Promise<Concept>> = {
  lattice: () => import("./lattice").then((m) => m.default),
  louvre: () => import("./louvre").then((m) => m.default),
  louvre2: () => import("./louvre2").then((m) => m.default),
  contour: () => import("./contour").then((m) => m.default),
  ink: () => import("./ink").then((m) => m.default),
  caustic: () => import("./caustic").then((m) => m.default),
  strata: () => import("./strata").then((m) => m.default),
  signal: () => import("./signal").then((m) => m.default),
  dots: () => import("./dots").then((m) => m.default),
};
