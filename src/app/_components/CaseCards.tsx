import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";

import { Rich } from "@/components/Rich";
import { caseStudies } from "@/lib/case-studies";
import { caseVisual } from "@/lib/case-visuals";
import { CardLoops } from "./CardLoops";

/**
 * The work, in one row: three cards side by side on wide screens, a
 * swipeable row on phones. Each card is one link, the whole card clickable,
 * with no box around it: the end result (a real screen when there is one,
 * else the case study's render), then the title, what it is, the one-line
 * outcome and the one number. Copy is server-rendered and visible without JS.
 */
export function CaseCards({ limit }: { limit?: number } = {}) {
  const shown = caseStudies.slice(0, limit);
  return (
    <section id="work" className="shell work" aria-labelledby="work-title">
      <h2 id="work-title" className="section-label">
        Case studies
        <span className="section-count" aria-hidden="true">
          {caseStudies.length}
        </span>
      </h2>
      <ol className="cards">
        {shown.map((s, i) => {
          const visual = caseVisual(s.slug);
          const teaser = visual?.teaser;
          // A render teaser plays its scene loop on hover (CardLoops).
          const loop =
            teaser?.kind === "render" ? visual?.scene.video : undefined;
          return (
            <li key={s.slug} style={{ "--i": i } as CSSProperties}>
              <Link href={`/work/${s.slug}`} className="card" data-case-card="">
                {/* motion-id: vt-morph. Same name as the case study's demo:
                    the browser morphs one into the other, and back. */}
                <ViewTransition name={`case-media-${s.slug}`} share="morph">
                  <div
                    className="card-media"
                    data-kind={teaser?.kind}
                    data-loop-mp4={loop?.mp4}
                    data-loop-webm={loop?.webm}
                  >
                    {teaser ? (
                      <Image
                        className="card-img"
                        src={teaser.src}
                        width={teaser.width}
                        height={teaser.height}
                        alt={teaser.alt}
                        sizes="(min-width: 960px) 30vw, (min-width: 640px) 46vw, 84vw"
                      />
                    ) : null}
                  </div>
                </ViewTransition>
                <div className="card-body">
                  <h3 className="card-title">
                    {s.title}{" "}
                    <span className="card-arrow" aria-hidden="true">
                      →
                    </span>
                  </h3>
                  <p className="card-kicker">{s.kicker}</p>
                  <p className="card-outcome">
                    <Rich text={s.card.outcome} />
                  </p>
                  <p className="card-metric">
                    <span className="card-metric-value">
                      <Rich text={s.card.metric.value} />
                    </span>{" "}
                    <span className="card-metric-label">
                      <Rich text={s.card.metric.label} />
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
      <CardLoops />
    </section>
  );
}
