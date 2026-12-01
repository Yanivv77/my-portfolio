import type { Metadata } from "next";

import { ContactCta } from "@/components/ContactCta";
import { Portrait } from "@/components/Portrait";
import { Rich } from "@/components/Rich";
import { about, otherWork, subject } from "@/lib/content";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Yaniv Bialik is an AI engineer who builds production LLM pipelines, document extraction and browser agents, with a background in real-estate tech.",
  alternates: siteConfig.url ? { canonical: "/about" } : undefined,
  openGraph: {
    url: siteConfig.url ? "/about" : undefined,
    title: `About · ${subject.name}`,
  },
};

export default function AboutPage() {
  return (
    <main id="main" className="about">
      {/* metic.-style: the name large on one side, who I am on the other,
          then the photo next to the story. */}
      <header className="shell about-hero">
        <p className="eyebrow">About</p>
        <div className="about-head">
          <h1 className="display about-title">{subject.name}.</h1>
          <div className="about-lede">
            <p>
              {subject.role}. {subject.positioning}
            </p>
            <p className="about-current">{subject.current}</p>
          </div>
        </div>
      </header>

      <section className="shell about-story" aria-label="Story">
        <Portrait
          className="about-portrait"
          sizes="(max-width: 759px) 12rem, 22rem"
          preload
        />
        <div className="about-intro">
          {about.intro.map((p) => (
            <p key={p}>
              <Rich text={p} />
            </p>
          ))}
        </div>
      </section>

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

      <section className="shell about-block" aria-labelledby="side-title">
        <h2 id="side-title" className="section-label">
          Side projects
        </h2>
        <ul className="side-list">
          {otherWork.map((w) => (
            <li key={w.name}>
              <span className="side-name" translate="no">
                {w.name}
              </span>{" "}
              <span className="side-line">{w.line}</span>{" "}
              <a href={w.href} className="about-side-link" rel="noreferrer">
                {w.hrefLabel} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell about-block" aria-labelledby="int-title">
        <h2 id="int-title" className="section-label">
          Outside work
        </h2>
        <ul className="interests">
          {about.interests.map((i) => (
            <li key={i}>
              <Rich text={i} />
            </li>
          ))}
        </ul>
      </section>

      <ContactCta />
    </main>
  );
}
