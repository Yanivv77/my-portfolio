import type { Metadata } from "next";
import Link from "next/link";

import { ContactCta } from "@/components/ContactCta";
import { PageTransition } from "@/components/PageTransition";
import { Portrait } from "@/components/Portrait";
import { ProfileLinks } from "@/components/ProfileLinks";
import { Rich } from "@/components/Rich";
import { caseStudies } from "@/lib/case-studies";
import { sceneMedia } from "@/lib/case-visuals";
import { about, otherWork, subject } from "@/lib/content";
import { absoluteUrl, JsonLd, person } from "@/lib/json-ld";
import { ogBase, siteConfig } from "@/lib/site";
import { showTodos, stripTodos } from "@/lib/todo";

const description =
  "Yaniv Bialik's résumé: AI engineer and full-stack developer. Experience at Siftt, PlasBit and ZioNet, projects, skills and education.";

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

/**
 * One résumé section: its name in the left column, its entries on the
 * right, under a hairline (one column on phones).
 */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="resume-section" aria-labelledby={id}>
      <h2 id={id} className="resume-label">
        {title}
      </h2>
      <div className="resume-content">{children}</div>
    </section>
  );
}

/** An entry's first line: what and where on the left, when on the right. */
function EntryHead({
  title,
  at,
  when,
}: {
  title: React.ReactNode;
  at?: React.ReactNode;
  when: string;
}) {
  return (
    <div className="resume-entry-head">
      <h3 className="resume-entry-title">
        {title}
        {at ? (
          <span className="resume-entry-at">
            <span aria-hidden="true"> · </span>
            <span className="sr-only">, </span>
            {at}
          </span>
        ) : null}
      </h3>
      <p className="resume-when">{when}</p>
    </div>
  );
}

/**
 * About is the résumé: the CV's content set as a page. Name, role and the
 * ways to reach him at the top beside the portrait (where Home's portrait
 * lands on the way here), then summary, experience, projects, skills,
 * education and how he works, each as a row of the same two-column grid.
 */
export default function AboutPage() {
  const interests = showTodos
    ? about.interests
    : about.interests.filter((i) => stripTodos(i) !== "");
  const projects = [
    about.project,
    ...otherWork.map((p) => ({
      name: p.name,
      year: p.year,
      line: p.line,
      links: [{ label: p.hrefLabel, href: p.href }],
    })),
  ];

  return (
    <PageTransition>
      <main id="main" className="resume">
        <JsonLd
          data={{
            "@type": "ProfilePage",
            url: absoluteUrl("/about"),
            mainEntity: person,
          }}
        />
        <header className="shell resume-head">
          <div className="resume-id">
            <h1 className="resume-name">{subject.name}</h1>
            <p className="resume-role">
              {subject.role} · {subject.experience}
            </p>
            <ProfileLinks className="resume-contact" withEmail />
          </div>
          <Portrait
            className="resume-portrait"
            sizes="(max-width: 759px) 5rem, 12rem"
            preload
          />
        </header>

        <div className="shell resume-body">
          <Section id="r-summary" title="Summary">
            <div className="resume-summary">
              {about.intro.map((p) => (
                <p key={p}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
          </Section>

          <Section id="r-experience" title="Experience">
            <ol className="resume-entries">
              {about.experience.map((e) => (
                <li key={e.company} className="resume-entry">
                  <EntryHead title={e.role} at={e.company} when={e.period} />
                  <p className="resume-context">{e.context}</p>
                  <ul className="resume-points">
                    {e.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="r-projects" title="Projects">
            <ol className="resume-entries">
              {projects.map((p) => (
                <li key={p.name} className="resume-entry">
                  <EntryHead title={p.name} when={stripTodos(p.year)} />
                  <p className="resume-context">
                    <Rich text={p.line} />
                  </p>
                  <p className="resume-links">
                    {p.links.map((l) =>
                      l.href.startsWith("/") ? (
                        <Link key={l.label} href={l.href}>
                          {l.label}
                        </Link>
                      ) : (
                        <a key={l.label} href={l.href} rel="noreferrer">
                          {l.label}
                          <span aria-hidden="true"> ↗</span>
                        </a>
                      ),
                    )}
                  </p>
                </li>
              ))}
            </ol>
          </Section>

          <Section id="r-skills" title="Skills">
            <dl className="resume-skills">
              {about.skills.map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="r-education" title="Education">
            <ol className="resume-entries">
              {about.education.map((e) => (
                <li key={e.name} className="resume-entry">
                  <EntryHead title={e.name} at={e.school} when={e.period} />
                </li>
              ))}
            </ol>
          </Section>

          <Section id="r-approach" title="How I work">
            <dl className="resume-principles">
              {about.principles.map((p) => (
                <div key={p.title}>
                  <dt>{p.title}</dt>
                  <dd>{p.body}</dd>
                </div>
              ))}
            </dl>
          </Section>

          {/* Only once there is something real to say (placeholders aren't
            shown to visitors). */}
          {interests.length > 0 ? (
            <Section id="r-interests" title="Outside work">
              <ul className="resume-points">
                {interests.map((i) => (
                  <li key={i}>
                    <Rich text={i} />
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </div>

        {/* The same contact block as Home, closing on the same object. */}
        <ContactCta media={sceneMedia(caseStudies[0]!.slug)} />
      </main>
    </PageTransition>
  );
}
