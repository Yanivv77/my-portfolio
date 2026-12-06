import type { Metadata } from "next";

import { ContactCta } from "@/components/ContactCta";
import { caseStudies } from "@/lib/case-studies";
import { sceneMedia } from "@/lib/case-visuals";
import { PageTransition } from "@/components/PageTransition";
import { Portrait } from "@/components/Portrait";
import { Rich } from "@/components/Rich";
import { about, subject } from "@/lib/content";
import { absoluteUrl, JsonLd, person } from "@/lib/json-ld";
import { ogBase, siteConfig } from "@/lib/site";
import { showTodos, stripTodos } from "@/lib/todo";

const description =
  "Yaniv Bialik is an AI engineer who builds production LLM pipelines, document extraction and browser agents, with a background in real-estate tech.";

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: siteConfig.url ? { canonical: "/about" } : undefined,
  openGraph: {
    ...ogBase,
    type: "profile",
    url: siteConfig.url ? "/about" : undefined,
    title: `About · ${subject.name}`,
    description,
  },
};

export default function AboutPage() {
  const [lede = "", ...story] = about.intro;
  const interests = showTodos
    ? about.interests
    : about.interests.filter((i) => stripTodos(i) !== "");
  return (
    <PageTransition>
      <main id="main" className="about">
        {/* The name as a poster across the top; under it, the intro on the
            left and the portrait in its ring on the right (where Home's
            portrait lands on the way here). */}
        <JsonLd
          data={{
            "@type": "ProfilePage",
            url: absoluteUrl("/about"),
            mainEntity: person,
          }}
        />
        <header className="shell about-hero">
          <div className="about-head">
            <h1 className="display about-title">{subject.name}</h1>
            {/* The first-person intro leads; Home's hero lines aren't
                repeated here. */}
            <div className="about-lede">
              <p>
                <Rich text={lede} />
              </p>
              {story.map((p) => (
                <p key={p} className="about-story-line">
                  <Rich text={p} />
                </p>
              ))}
            </div>
            <Portrait
              className="about-portrait"
              sizes="(max-width: 759px) 12rem, 22rem"
              preload
            />
          </div>
        </header>

        <section className="shell about-block" aria-labelledby="how-title">
          <h2 id="how-title" className="section-label">
            How I work
          </h2>
          <ol className="principles">
            {about.principles.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="shell about-block" aria-labelledby="exp-title">
          <h2 id="exp-title" className="section-label">
            Experience
          </h2>
          <ul className="timeline">
            {about.experience.map((e) => (
              <li key={e.company}>
                <span className="timeline-period">{e.period}</span>
                <span className="timeline-role">
                  {e.role}, <strong>{e.company}</strong>
                </span>
                <span className="timeline-line">{e.line}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Its own list, newest first like the jobs. (Side projects live on
            Home's "Other work"; they aren't repeated here.) */}
        <section className="shell about-block" aria-labelledby="edu-title">
          <h2 id="edu-title" className="section-label">
            Education
          </h2>
          <ul className="timeline">
            {about.education.map((e) => (
              <li key={e.name}>
                <span className="timeline-period">{e.period}</span>
                <span className="timeline-role">
                  {e.name}, <strong>{e.school}</strong>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Only once there is something real to say (placeholders aren't shown
          to visitors, so an all-placeholder list would be an empty section). */}
        {interests.length > 0 ? (
          <section className="shell about-block" aria-labelledby="int-title">
            <h2 id="int-title" className="section-label">
              Outside work
            </h2>
            <ul className="interests">
              {interests.map((i) => (
                <li key={i}>
                  <Rich text={i} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* The same contact block as Home, closing on the same object. */}
        <ContactCta media={sceneMedia(caseStudies[0]!.slug)} />
      </main>
    </PageTransition>
  );
}
