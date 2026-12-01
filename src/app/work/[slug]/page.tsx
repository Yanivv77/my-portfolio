import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";

import { ContactCta } from "@/components/ContactCta";
import { caseVisual } from "@/lib/case-visuals";
import { DemoVideo } from "@/components/DemoVideo";
import { Rich } from "@/components/Rich";
import { Visual } from "@/components/Visual";
import {
  caseStudies,
  getCaseStudy,
  getNextCaseStudy,
} from "@/lib/case-studies";
import { hasTodo, stripTodos } from "@/lib/todo";
import { siteConfig } from "@/lib/site";
import { Diagram } from "./_components/Diagram";
import { SectionNav } from "./_components/SectionNav";

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((s) => ({ slug: s.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const title = `${study.title}: ${study.kicker}`;
  const description = stripTodos(study.hero.summary);
  return {
    title,
    description,
    alternates: siteConfig.url
      ? { canonical: `/work/${study.slug}` }
      : undefined,
    openGraph: {
      type: "article",
      url: siteConfig.url ? `/work/${study.slug}` : undefined,
      title,
      description,
    },
  };
}

/**
 * Section heading, bottom line up front: when the content provides a headline
 * (the section's main point as a sentence), it becomes the h2 and the plain
 * label ("The problem") shrinks to an eyebrow above it.
 */
function SectionHeading({
  id,
  label,
  headline,
}: {
  id: string;
  label: string;
  headline?: string;
}) {
  return (
    <>
      {headline ? (
        <p className="cs-label" aria-hidden="true">
          {label}
        </p>
      ) : null}
      <h2 id={id} className="cs-heading">
        {headline ? (
          <>
            <span className="sr-only">{label}: </span>
            {headline}
          </>
        ) : (
          label
        )}
      </h2>
    </>
  );
}

function Section({
  name,
  label,
  headline,
  className = "",
  children,
}: {
  name: string;
  label: string;
  headline?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = `s-${name}`;
  return (
    <section
      data-section={name}
      aria-labelledby={id}
      className={`cs-section ${className}`}
    >
      <SectionHeading id={id} label={label} headline={headline} />
      <div className="cs-body">{children}</div>
    </section>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((p) => (
        <p key={p}>
          <Rich text={p} />
        </p>
      ))}
    </>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  const next = getNextCaseStudy(study.slug);
  const { demo, meta, architecture, headlines } = study;
  const teaser = caseVisual(study.slug)?.teaser;

  return (
    <main id="main" className="cs">
      <header data-section="hero" className="shell cs-hero">
        <p className="eyebrow">
          <Link href="/#work" className="back-link">
            ← Case studies
          </Link>
          <span aria-hidden="true"> · </span>
          {study.kicker}
        </p>
        <h1 className="display cs-title">{study.title}</h1>
        {/* One lead, not two: the summary. The subtitle said the same thing
            in fewer words; it stays in the data for snippets and previews.
            The summary is also the text that stays this page's LCP on
            phones (shorter, the demo poster takes over and loads late). */}
        <p className="cs-summary">
          <Rich text={study.hero.summary} />
        </p>
        {/* Bottom line up front: the top three results, before any process.
            The full list, with notes, stays in the Impact section below. */}
        <dl className="impact impact-hero">
          {study.impact.slice(0, 3).map((m) => (
            <div key={m.label} className="impact-item">
              <dt>{m.label}</dt>
              <dd className="impact-value">
                <Rich text={m.value} />
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section data-section="demo" aria-label="Demo" className="shell cs-demo">
        <ViewTransition name={`case-media-${study.slug}`} share="morph">
          <div className="cs-demo-media">
            {demo.status === "ready" ? (
              <>
                <DemoVideo
                  mp4={demo.mp4}
                  webm={demo.webm}
                  width={demo.poster.width}
                  height={demo.poster.height}
                  title={`${study.title} demo, ${demo.durationSec} second muted loop`}
                  describedBy="demo-transcript"
                >
                  {/* The poster is this page's LCP element: preload it from <head>
                  so it's requested alongside the CSS, sized per viewport. */}
                  <Image
                    src={demo.poster.src}
                    width={demo.poster.width}
                    height={demo.poster.height}
                    alt=""
                    sizes="(max-width: 1290px) 100vw, 1216px"
                    quality={60}
                    preload
                    loading="eager"
                    fetchPriority="high"
                  />
                </DemoVideo>
                <details className="transcript">
                  <summary>What the demo shows</summary>
                  <ol id="demo-transcript">
                    {demo.transcript.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </details>
              </>
            ) : (
              // No recording yet: the same teaser as the Home card (so the
              // card morphs straight into it), with the gap noted.
              <figure className="cs-cover">
                {teaser ? (
                  <Image
                    className="cs-cover-img"
                    src={teaser.src}
                    width={teaser.width}
                    height={teaser.height}
                    alt={teaser.alt}
                    sizes="(max-width: 1290px) 100vw, 1216px"
                    quality={75}
                  />
                ) : null}
                <figcaption className="cs-cover-note">
                  <Rich text={demo.todo} />
                </figcaption>
              </figure>
            )}
          </div>
        </ViewTransition>
      </section>

      <SectionNav />

      <div className="shell cs-grid">
        <section
          data-section="meta"
          aria-label="Project facts"
          className="cs-meta"
        >
          <dl>
            <div>
              <dt>Role</dt>
              <dd>
                <Rich text={meta.role} />
              </dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>
                <Rich text={meta.team} />
              </dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>
                <Rich text={meta.timeline} />
              </dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>{meta.stack.join(" · ")}</dd>
            </div>
            <div className="cs-meta-wide">
              <dt>What I built myself</dt>
              <dd>
                <ul>
                  {meta.builtByMe.map((b) => (
                    <li key={b}>
                      <Rich text={b} />
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {meta.links.length > 0 ? (
              <div className="cs-meta-wide">
                <dt>Links</dt>
                <dd className="cs-links">
                  {meta.links.map((l) =>
                    hasTodo(l.href) ? (
                      <span key={l.label}>
                        {l.label}: <Rich text={l.href} />
                      </span>
                    ) : (
                      <a key={l.label} href={l.href} rel="noreferrer">
                        {l.label} ↗
                      </a>
                    ),
                  )}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>

        <div className="cs-main">
          <Section
            name="problem"
            label="The problem"
            headline={headlines.problem}
          >
            <Paragraphs items={study.problem} />
            {study.challenges.length > 0 ? (
              <ul className="cs-hmw" aria-label="Challenges">
                {study.challenges.map((c) => (
                  <li key={c.id}>
                    <span className="cs-hmw-kind">{c.kind}</span>
                    <Rich text={c.hmw} />
                  </li>
                ))}
              </ul>
            ) : null}
          </Section>

          <Section
            name="before"
            label="How it was done before"
            headline={headlines.before}
          >
            <Paragraphs items={study.before} />
          </Section>
        </div>
      </div>

      {/* Full shell width, so the flow can read as one row on wide screens. */}
      <div className="shell cs-arch">
        <Section
          name="architecture"
          label="Architecture"
          headline={headlines.architecture}
        >
          {study.process ? (
            <>
              <h3 className="cs-subheading">How it came together</h3>
              <ol className="process">
                {study.process.stages.map((st) => (
                  <li key={st.title} className="process-stage">
                    <h4>{st.title}</h4>
                    <p>
                      <Rich text={st.body} />
                    </p>
                  </li>
                ))}
              </ol>
              <div className="process-difficulty">
                <p>
                  <span className="label">What broke</span>{" "}
                  <Rich text={study.process.difficulty.problem} />
                </p>
                <p>
                  <span className="label">The fix</span>{" "}
                  <Rich text={study.process.difficulty.fix} />
                </p>
              </div>
              <h3 className="cs-subheading">The system</h3>
            </>
          ) : null}
          <Diagram arch={architecture} />
          <h3 className="cs-subheading">Key decisions</h3>
          <ol className="decisions">
            {architecture.decisions.map((d) => (
              <li key={d.title} className="decision">
                <h4>{d.title}</h4>
                <p>
                  <Rich text={d.choice} />
                </p>
                <p className="decision-tradeoff">
                  <span className="label">Trade-off</span>{" "}
                  <Rich text={d.tradeoff} />
                </p>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      <section
        data-section="result"
        aria-labelledby="s-result"
        className="shell cs-section cs-wide"
      >
        <SectionHeading
          id="s-result"
          label="The result"
          headline={headlines.result}
        />
        <div className="results">
          {study.result.map((r) => (
            <figure key={r.caption} className="result">
              <Visual
                visual={r.visual}
                sizes="(max-width: 760px) 100vw, 1200px"
              />
              <figcaption>{r.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Full width from here on: failure modes are the section that proves
          engineering maturity, so they get room to read as a table. */}
      <div className="shell cs-tail">
        <Section name="impact" label="Impact" headline={headlines.impact}>
          <dl className="impact">
            {study.impact.map((m) => (
              <div key={m.label} className="impact-item">
                <dt>{m.label}</dt>
                <dd className="impact-value">
                  <Rich text={m.value} />
                </dd>
                {m.note ? <dd className="impact-note">{m.note}</dd> : null}
              </div>
            ))}
          </dl>
        </Section>

        <Section
          name="failure-modes"
          label="Where it fails, and what happens then"
          headline={headlines.failureModes}
        >
          <div className="failures-head" aria-hidden="true">
            <span>Failure</span>
            <span>Detected by</span>
            <span>Handled by</span>
          </div>
          <ol className="failures">
            {study.failureModes.map((f) => (
              <li key={f.failure} className="failure">
                <p className="failure-what">
                  <Rich text={f.failure} />
                </p>
                <dl>
                  <div>
                    <dt>Detected by</dt>
                    <dd>
                      <Rich text={f.detection} />
                    </dd>
                  </div>
                  <div>
                    <dt>Handled by</dt>
                    <dd>
                      <Rich text={f.handling} />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          name="learnings"
          label="What I learned"
          headline={headlines.learnings}
        >
          <Paragraphs items={study.learnings} />
        </Section>
      </div>

      <nav aria-label="Next case study" className="shell next-case">
        <Link href={`/work/${next.slug}`} className="next-link">
          <span className="eyebrow">Next case study →</span>
          <span className="next-title">{next.title}</span>
          <span className="next-kicker">{next.kicker}</span>
        </Link>
      </nav>

      <ContactCta />
    </main>
  );
}
