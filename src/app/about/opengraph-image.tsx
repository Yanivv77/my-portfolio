import { caseStudies } from "@/lib/case-studies";
import { subject } from "@/lib/content";
import { ogCard, ogSize, publicImageDataUri } from "@/lib/og";

export const alt = `About ${subject.name}, ${subject.role}`;
export const size = ogSize;
export const contentType = "image/png";

/** /about's link preview: name and headline, with real work beside them. */
export default async function Image() {
  const withImage = caseStudies.find((s) => "src" in s.card.visual);
  const visual = withImage?.card.visual;
  return ogCard({
    kicker: `About · ${subject.role}`,
    title: subject.name,
    line: subject.positioning,
    image:
      visual && "src" in visual
        ? await publicImageDataUri(visual.src)
        : undefined,
  });
}
