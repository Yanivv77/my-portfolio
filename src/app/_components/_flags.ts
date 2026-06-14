// A single source of truth the verification suite can read to confirm which
// motion systems are live under each preference. Set by the client components
// as they mount; absent/false under reduced motion.

export type MotionFlags = {
  smoothScroll?: boolean;
  cursor?: boolean;
  velocity?: boolean;
  heroVideo?: boolean;
  reveals?: "transform" | "fade" | "none";
};

export function setFlag<K extends keyof MotionFlags>(
  key: K,
  value: MotionFlags[K],
): void {
  if (typeof window === "undefined") return;
  const w = window as Window & { __yaniv?: MotionFlags };
  w.__yaniv = { ...(w.__yaniv ?? {}), [key]: value };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isFinePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}
