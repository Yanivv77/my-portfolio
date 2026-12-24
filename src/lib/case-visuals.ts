/**
 * The visuals each case study is shown with, in one place: the Home
 * showcase scene (the real site in use, its color world) and the
 * teaser on its card and case page.
 *
 * Teasers follow "show the end result": a real screen of the work when one
 * exists, otherwise the case study's
 * render until a key screen is supplied (docs/notes/MISSING_CONTENT.md). Renders are
 * generated: a Gemini still, or a 3D scene made in Blender (the valuation, IdeaRank and FormCraftAI). No people, text or logos.
 */

export type World = "estate" | "form" | "idearank" | "support";

type Picture = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** One page of the real site, in the showcase's browser window (16:9). */
export type Step = {
  src: string;
  width: number;
  height: number;
  /** What the visitor sees happen, in plain words. */
  caption: string;
  /** The side to keep where a phone crops the page's width. */
  focus: "left" | "center" | "right";
};

export type CaseVisual = {
  world: World;
  /** Home showcase scene: the site in use, one page then the next. */
  steps: [Step, Step];
  /** The project's icon, for the round button and the window's bar: one of a
   * set, an orange object with ivory and blue on a navy ground. */
  thumbnail: string;
  /** The rendered object the case page opens on. */
  scene: Picture;
  /** The object on its own, no background: opens the case page whole and
   * sharp where the scene's crop would cut it. */
  cutout?: Omit<Picture, "alt">;
  /** Card and case-page teaser: the work itself, or the render for now. */
  teaser: Picture & { kind: "screen" | "render" };
};

/** Each world's artwork, by file name. */
const ART: Record<World, string> = {
  estate: "estate-block",
  form: "form-sheets",
  idearank: "idearank-tiles",
  support: "support-future",
};

const scene = (world: World, alt: string) => ({
  src: `/media/hero/${ART[world]}.jpg`,
  width: 1920,
  height: 1080,
  alt,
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
const FORM_ALT =
  "Dark slate-blue sheets of blank paper around a stack, one sheet lifted out and glowing orange inside a ring of light";
const SUPPORT_ALT =
  "A frosted glass message capsule with a gold seal, a second one behind it";

const VISUALS: Record<string, CaseVisual> = {
  "real-estate-valuation": {
    world: "estate",
    // The live site: the form filled in, and its report for Dizengoff 50.
    steps: [
      {
        src: "/media/hero/sites/estate-form.webp",
        width: 1920,
        height: 1080,
        caption: "Enter an address",
        focus: "center",
      },
      {
        src: "/media/hero/sites/estate-report.webp",
        width: 1900,
        height: 1068,
        caption: "See what the home is worth",
        focus: "right",
      },
    ],
    thumbnail: "/media/hero/estate-mark-v2.webp",
    scene: scene("estate", ESTATE_ALT),
    cutout: {
      src: "/media/cases/estate-cutout.webp",
      width: 1800,
      height: 1081,
    },
    teaser: { ...still("estate", ESTATE_ALT), kind: "render" },
  },
  idearank: {
    world: "idearank",
    // One group's board, made-up data.
    steps: [
      {
        src: "/media/hero/sites/idearank-board.webp",
        width: 1920,
        height: 1080,
        caption: "Everyone posts ideas and votes",
        focus: "center",
      },
      {
        src: "/media/hero/sites/idearank-ranked.webp",
        width: 1716,
        height: 965,
        caption: "The best-rated idea goes first",
        focus: "left",
      },
    ],
    thumbnail: "/media/hero/idearank-mark-v2.webp",
    scene: scene("idearank", IDEARANK_ALT),
    teaser: { ...scene("idearank", IDEARANK_ALT), kind: "render" },
  },
  "ai-customer-support": {
    world: "support",
    // The live demo's front page, then the demo film at 13.2 s: an easy email
    // answered, a risky one handed over. Invented customers.
    steps: [
      {
        src: "/media/hero/sites/support-open-v3.webp",
        width: 1920,
        height: 1080,
        caption: "The AI answers while the shop is closed",
        focus: "left",
      },
      {
        src: "/media/hero/sites/support-handoff-v3.webp",
        width: 1920,
        height: 1080,
        caption: "The AI sees the risk and hands it to a person",
        focus: "left",
      },
    ],
    thumbnail: "/media/hero/support-mark-v2.webp",
    scene: scene("support", SUPPORT_ALT),
    // The render, like the other two cards, so the three read as one set
    // (the light app screen glared beside two dark renders). The real
    // screens stay in the case study's demo and results. The scene poster
    // (1920 px) is plenty for a card.
    teaser: { ...scene("support", SUPPORT_ALT), kind: "render" },
  },
  "form-craft-ai": {
    world: "form",
    // The live app: the README's Design Week prompt, and the form it drafted.
    steps: [
      {
        src: "/media/hero/sites/form-prompt.webp",
        width: 1920,
        height: 1080,
        caption: "Describe the form you need",
        focus: "right",
      },
      {
        src: "/media/hero/sites/form-editor.webp",
        width: 1920,
        height: 1080,
        caption: "Get a form you can edit",
        focus: "right",
      },
    ],
    thumbnail: "/media/hero/form-mark-v2.webp",
    scene: scene("form", FORM_ALT),
    teaser: { ...scene("form", FORM_ALT), kind: "render" },
  },
};

export function caseVisual(slug: string): CaseVisual | undefined {
  return VISUALS[slug];
}
