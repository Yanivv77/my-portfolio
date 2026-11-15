import { caseStudies, getCaseStudy } from "@/lib/case-studies";
import { subject } from "@/lib/content";
import { ogCard, ogSize, publicImageDataUri } from "@/lib/og";
import { stripTodos } from "@/lib/todo";

export const alt = "Case study by Yaniv Bialik";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return caseStudies.map((s) => ({ slug: s.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) {
    return ogCard({
      kicker: subject.name,
      title: subject.name,
      line: subject.positioning,
    });
  }
  const visual = study.card.visual;
  return ogCard({
    kicker: `Case study · ${subject.name}`,
    title: study.title,
    line: stripTodos(`${study.kicker}. ${study.card.outcome}`),
    // Show the real work when it exists; text-only until then.
    image: "src" in visual ? await publicImageDataUri(visual.src) : undefined,
  });
}
