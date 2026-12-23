import { caseStudies } from "@/lib/case-studies";
import { caseVisual, type World } from "@/lib/case-visuals";
import { hasTodo } from "@/lib/todo";

/**
 * The Home showcase: one scene per case study that has one. Copy comes from
 * the case study itself and media from `case-visuals`, so nothing here can
 * drift from the case pages.
 */

export type Scene = {
  slug: string;
  title: string;
  shortTitle: string;
  kicker: string;
  outcome: string;
  metric: { value: string; label: string };
  /** The running product, from the case study's "Live …" link. */
  live?: string;
  world: World;
  poster: string;
  thumbnail: string;
  video: { mp4: string; webm: string };
  /** The product itself: the case study's first real result screen, shown
   * in front of the scene's object. Absent until the case has one, and when
   * the case leads with its render (`readout`). */
  artifact?: { src: string; width: number; height: number; rtl?: boolean };
  /** A real result, written on the render's loop. */
  readout?: { label: string; value: string; note: string };
};

export const scenes: Scene[] = caseStudies.flatMap((s) => {
  const v = caseVisual(s.slug);
  if (!v) return [];
  const shot = s.result.map((r) => r.visual).find((x) => "src" in x);
  return [
    {
      slug: s.slug,
      title: s.title,
      shortTitle: s.shortTitle ?? s.title,
      kicker: s.kicker,
      outcome: s.card.outcome,
      metric: s.card.metric,
      live: s.meta.links.find(
        (l) => l.label.startsWith("Live") && !hasTodo(l.href),
      )?.href,
      world: v.world,
      poster: v.scene.src,
      thumbnail: v.thumbnail ?? v.scene.src,
      video: v.scene.video,
      readout: s.card.readout,
      artifact:
        !s.card.readout && shot && "src" in shot
          ? {
              src: shot.src,
              width: shot.width,
              height: shot.height,
              rtl: shot.rtl,
            }
          : undefined,
    },
  ];
});
