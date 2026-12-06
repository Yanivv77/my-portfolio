/**
 * The visuals each case study is shown with, in one place: the Home
 * showcase scene (generated render + loop, its color world) and the teaser
 * on its card and case page.
 *
 * Teasers follow "show the end result": a real screen of the work when one
 * exists (AI Customer Support, sample data), otherwise the case study's
 * render until a key screen is supplied (docs/notes/MISSING_CONTENT.md). Renders are
 * generated (Gemini still, Kling loop): abstract objects, no people, text or
 * logos.
 */

export type World = "siftt" | "scout" | "support";

type Picture = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type CaseVisual = {
  world: World;
  /** Home showcase scene. */
  scene: Picture & { video: { mp4: string; webm: string } };
  /** Card and case-page teaser: the work itself, or the render for now. */
  teaser: Picture & { kind: "screen" | "render" };
};

/**
 * The scene: its loop's poster (the clip's own first frame, so nothing jumps
 * when it plays) and the loop itself.
 */
const scene = (world: World, alt: string) => ({
  src: `/media/hero/${world}-future.jpg`,
  width: 1920,
  height: 1080,
  alt,
  video: {
    mp4: `/media/hero/${world}-future.mp4`,
    webm: `/media/hero/${world}-future.webm`,
  },
});

/** The full-resolution still (2752 px): sharp on retina cards and covers. */
const still = (world: World, alt: string) => ({
  src: `/media/cases/${world}-future.jpg`,
  width: 2752,
  height: 1536,
  alt,
});

const SIFTT_ALT =
  "Thin glass sheets edged in amber light hovering above a grid-etched sapphire slab";
const SCOUT_ALT =
  "A titanium optical scanner in a gimbal, an amber ring of light deep inside its lens";
const SUPPORT_ALT =
  "A frosted glass message capsule with a gold seal, a second one behind it";

const VISUALS: Record<string, CaseVisual> = {
  siftt: {
    world: "siftt",
    scene: scene("siftt", SIFTT_ALT),
    teaser: { ...still("siftt", SIFTT_ALT), kind: "render" },
  },
  scout: {
    world: "scout",
    scene: scene("scout", SCOUT_ALT),
    teaser: { ...still("scout", SCOUT_ALT), kind: "render" },
  },
  "ai-customer-support": {
    world: "support",
    scene: scene("support", SUPPORT_ALT),
    // The render, like the other two cards, so the three read as one set
    // (the light app screen glared beside two dark renders). The real
    // screens stay in the case study's demo and results. The scene poster
    // (1920 px) is plenty for a card.
    teaser: { ...scene("support", SUPPORT_ALT), kind: "render" },
  },
};

export function caseVisual(slug: string): CaseVisual | undefined {
  return VISUALS[slug];
}

/** A case's scene as a still plus its loop (the Contact ring's media). */
export function sceneMedia(slug: string) {
  const scene = VISUALS[slug]?.scene;
  if (!scene) return undefined;
  return {
    src: scene.src,
    width: scene.width,
    height: scene.height,
    mp4: scene.video.mp4,
    webm: scene.video.webm,
  };
}
