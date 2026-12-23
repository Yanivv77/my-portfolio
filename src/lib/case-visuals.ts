/**
 * The visuals each case study is shown with, in one place: the Home
 * showcase scene (generated render + loop, its color world) and the teaser
 * on its card and case page.
 *
 * Teasers follow "show the end result": a real screen of the work when one
 * exists, otherwise the case study's
 * render until a key screen is supplied (docs/notes/MISSING_CONTENT.md). Renders are
 * generated: a Gemini still and a video loop, or, for the valuation and
 * IdeaRank, a 3D scene made in Blender. No people, text or logos.
 */

export type World = "estate" | "idearank" | "support";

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
  /** Alternate artwork when the poster is too detailed for the round button. */
  thumbnail?: string;
  /** The object on its own, no background: opens the case page whole and
   * sharp where the scene's crop would cut it. */
  cutout?: Omit<Picture, "alt">;
  /** Card and case-page teaser: the work itself, or the render for now. */
  teaser: Picture & { kind: "screen" | "render" };
};

/** Each world's artwork, by file name. */
const ART: Record<World, string> = {
  estate: "estate-block",
  idearank: "idearank-tiles",
  support: "support-future",
};

/**
 * The scene: its loop's poster (the clip's own first frame, so nothing jumps
 * when it plays) and the loop itself.
 */
const scene = (world: World, alt: string) => ({
  src: `/media/hero/${ART[world]}.jpg`,
  width: 1920,
  height: 1080,
  alt,
  video: {
    mp4: `/media/hero/${ART[world]}.mp4`,
    webm: `/media/hero/${ART[world]}.webm`,
  },
});

/** The full-resolution still (2752 px): sharp on retina cards and covers. */
const still = (world: World, alt: string) => ({
  src: `/media/cases/${ART[world]}.jpg`,
  width: 2752,
  height: 1536,
  alt,
});

const ESTATE_ALT =
  "A miniature Tel Aviv block at dusk: a few buildings lit in amber, one glowing orange under a ring of light";
const IDEARANK_ALT =
  "Dark slate-blue tiles scattered on the ground, one lifted out and glowing orange inside a ring of light";
const SUPPORT_ALT =
  "A frosted glass message capsule with a gold seal, a second one behind it";

const VISUALS: Record<string, CaseVisual> = {
  "real-estate-valuation": {
    world: "estate",
    scene: scene("estate", ESTATE_ALT),
    thumbnail: "/media/hero/estate-tower.webp",
    cutout: {
      src: "/media/cases/estate-cutout.webp",
      width: 1800,
      height: 1081,
    },
    teaser: { ...still("estate", ESTATE_ALT), kind: "render" },
  },
  idearank: {
    world: "idearank",
    scene: scene("idearank", IDEARANK_ALT),
    thumbnail: "/media/hero/idearank-tile.webp",
    teaser: { ...scene("idearank", IDEARANK_ALT), kind: "render" },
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
