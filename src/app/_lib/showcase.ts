import { caseStudies } from "@/lib/case-studies";
import { caseVisual, type CaseVisual, type World } from "@/lib/case-visuals";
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
  live?: { href: string; label: string };
  world: World;
  poster: string;
  thumbnail: string;
  steps: CaseVisual["steps"];
};

/** A demo on sample data says so on its button; a real product is a site. */
function liveLink(
  links: (typeof caseStudies)[number]["meta"]["links"],
): Scene["live"] {
  const link = links.find(
    (l) => l.label.startsWith("Live") && !hasTodo(l.href),
  );
  return (
    link && {
      href: link.href,
      label: link.label === "Live demo" ? link.label : "Live site",
    }
  );
}

export const scenes: Scene[] = caseStudies.flatMap((s) => {
  const v = caseVisual(s.slug);
  if (!v) return [];
  return [
    {
      slug: s.slug,
      title: s.title,
      shortTitle: s.shortTitle ?? s.title,
      kicker: s.kicker,
      outcome: s.card.outcome,
      metric: s.card.metric,
      live: liveLink(s.meta.links),
      world: v.world,
      poster: v.scene.src,
      thumbnail: v.thumbnail,
      steps: v.steps,
    },
  ];
});
