import { caseStudies } from "@/lib/case-studies";
import { subject } from "@/lib/content";
import { ogCard, ogSize, publicImageDataUri } from "@/lib/og";

export const alt = `${subject.name}, ${subject.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  // Feature real work: the highest-ranked case study that has a screenshot.
  const withImage = caseStudies.find((s) => "src" in s.card.visual);
  const visual = withImage?.card.visual;
  return ogCard({
    kicker: `${subject.name} · ${subject.role}`,
    title: subject.positioning,
    line: subject.current,
    image:
      visual && "src" in visual
        ? await publicImageDataUri(visual.src)
        : undefined,
  });
}
