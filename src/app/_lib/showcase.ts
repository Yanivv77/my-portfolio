import { caseStudies } from "@/lib/case-studies";
import { caseVisual, type World } from "@/lib/case-visuals";

/**
 * The Home showcase: one scene per case study that has one. Copy comes from
 * the case study itself and media from `case-visuals`, so nothing here can
 * drift from the case pages.
 */

export type Scene = {
  slug: string;
  title: string;
  kicker: string;
  outcome: string;
  metric: { value: string; label: string };
  world: World;
  poster: string;
  video: { mp4: string; webm: string };
};

export const scenes: Scene[] = caseStudies.flatMap((s) => {
  const v = caseVisual(s.slug);
  if (!v) return [];
  return [
    {
      slug: s.slug,
      title: s.title,
      kicker: s.kicker,
      outcome: s.card.outcome,
      metric: s.card.metric,
      world: v.world,
      poster: v.scene.src,
      video: v.scene.video,
    },
  ];
});
