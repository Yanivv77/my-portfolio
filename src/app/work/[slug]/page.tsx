import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { notFound } from "next/navigation";

import { ContactCta } from "@/components/ContactCta";
import { caseVisual, sceneMedia } from "@/lib/case-visuals";
import { DemoVideo } from "@/components/DemoVideo";
import { PageTransition } from "@/components/PageTransition";
import { Rich } from "@/components/Rich";
import { Visual } from "@/components/Visual";
import {
  caseStudies,
  getCaseStudy,
  getNextCaseStudy,
} from "@/lib/case-studies";
import { hasTodo, showTodos, stripTodos } from "@/lib/todo";
import { absoluteUrl, author, JsonLd } from "@/lib/json-ld";
import { ogBase, siteConfig } from "@/lib/site";
import { AgentReplay } from "./_components/AgentReplay";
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
  // Search results cut titles past ~70 characters (with the "Yaniv Bialik —"
  // template) and descriptions past ~160, so both are fitted.
  const long = `${study.title}: ${study.kicker}`;
  const title = long.length <= 55 ? long : study.title;
  const description = fitDescription(stripTodos(study.hero.summary));
  return {
    title,
    description,
    alternates: siteConfig.url
      ? { canonical: `/work/${study.slug}` }
      : undefined,
    openGraph: {
      ...ogBase,
      type: "article",
      url: siteConfig.url ? `/work/${study.slug}` : undefined,
      title,
      description,
    },
  };
}

/** Challenge kinds as readers name them (the data keeps short keys). */
const HMW_KIND = {
  user: "User need",
  business: "Business goal",
  technical: "Technical limit",
} as const;

/**
 * At most 160 characters: whole sentences when they fill most of that, else
 * whole words (a lone short first sentence says too little).
 */
function fitDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim().length >= 100) return out.trim();
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * Section heading, bottom line up front: when the content provides a headline
 * (the section's main point as a sentence), it becomes the h2 on its own: no
 * label above it. The plain label ("The problem") stays for screen readers,
 * and the section bar already names every section.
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
  const visual = caseVisual(study.slug);
  const teaser = visual?.teaser;
  const nextVisual = caseVisual(next.slug);
  // Visitors never see a placeholder: a result still waiting for its
  // screenshot, or a metric still waiting for its number, isn't drawn, and a
  // section left with nothing drops out (with its section-bar link).
  const results = study.result.filter(
    (r) => showTodos || !("todo" in r.visual),
  );
  const impact = study.impact.filter(
    (m) => showTodos || stripTodos(m.value) !== "",
  );
  const links = meta.links.filter((l) => showTodos || !hasTodo(l.href));
  // Prose sections whose every paragraph is still a placeholder.
  const blank = (items: string[]) =>
    !showTodos && items.every((p) => stripTodos(p).trim() === "");
  const showBefore = !blank(study.before);
  const showLearnings = !blank(study.learnings);
  const showDemo = demo.status === "ready" || showTodos;
  const omit = [
    ...(results.length ? [] : ["s-result"]),
    ...(impact.length ? [] : ["s-impact"]),
    ...(showBefore ? [] : ["s-before"]),
    ...(showLearnings ? [] : ["s-learnings"]),
  ];

  return (
    // Keyed by case, so moving to the next case study is a real page change.
    <PageTransition key={study.slug}>
      {/* The page opens in its Selected work scene's color world (globals.css). */}
      <main id="main" className="cs" data-world={visual?.world}>
        <JsonLd
          data={{
            "@type": "CreativeWork",
            name: study.title,
            headline: study.kicker,
            description: stripTodos(study.hero.summary).trim(),
            url: absoluteUrl(`/work/${study.slug}`),
            author,
            keywords: meta.stack.join(", "),
          }}
        />
        <header data-section="hero" className="shell cs-hero">
          {/* The case's object, in its own light on the right of the hero
            (wide screens): the same render as its Selected work scene, which
            morphs into it on the way here. Decorative. */}
          {visual ? (
            <Image
              className="cs-object"
              src={visual.scene.src}
              width={visual.scene.width}
              height={visual.scene.height}
              alt=""
              aria-hidden="true"
              sizes="(min-width: 960px) 50vw, 100vw"
              loading="eager"
              quality={60}
              style={
                {
                  "--vt-object": `case-object-${study.slug}`,
                } as CSSProperties
              }
            />
          ) : null}
          {/* Navigation, not a label: the way back sits alone above the
            title, and the case's one-line pitch follows the title. */}
          <p className="cs-back">
            <Link href="/#work" className="back-link">
              ← Case studies
            </Link>
          </p>
          {/* motion-id: vt-morph. Same name as the showcase and next-case
            titles, so either morphs into this one. */}
          <h1
            className="display cs-title"
            style={
              { "--vt-title": `case-title-${study.slug}` } as CSSProperties
            }
          >
            {study.title}
          </h1>
          <p className="cs-subtitle">{study.kicker}</p>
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
            {impact.slice(0, 3).map((m) => (
              <div key={m.label} className="impact-item">
                <dt>{m.label}</dt>
                <dd className="impact-value">
                  <Rich text={m.value} />
                </dd>
              </div>
            ))}
          </dl>
          {/* The code and the live product, where an engineer looks first;
            the same links sit in the project facts below. */}
          {links.some((l) => !hasTodo(l.href)) ? (
            <p className="cs-hero-links">
              {links
                .filter((l) => !hasTodo(l.href))
                .map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    className="btn btn-quiet"
                    rel="noreferrer"
                  >
                    {l.label} ↗
                  </a>
                ))}
            </p>
          ) : null}
        </header>

        {/* Without a recording the cover would repeat the hero's own render
          (the same image, twice in one screen), so the section waits for
          the demo; preview builds still show the cover with its note. */}
        {showDemo ? (
          <section
            data-section="demo"
            aria-label="Demo"
            className="shell cs-demo"
          >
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
                    {demo.note ? (
                      <p className="cs-demo-note">{demo.note}</p>
                    ) : null}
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
        ) : null}

        {/* The section bar is sticky inside this wrapper only, so it lets go
          after the last section instead of riding over the next case and
          the contact block. */}
        <div className="cs-flow">
          <SectionNav omit={omit} />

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
                {links.length > 0 ? (
                  <div className="cs-meta-wide">
                    <dt>Links</dt>
                    <dd className="cs-links">
                      {links.map((l) =>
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
                        <span className="cs-hmw-kind">{HMW_KIND[c.kind]}</span>
                        <Rich text={c.hmw} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Section>

              {showBefore ? (
                <Section
                  name="before"
                  label="How it was done before"
                  headline={headlines.before}
                >
                  <Paragraphs items={study.before} />
                </Section>
              ) : null}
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
              {/* The replay's test emails come from this project's eval set. */}
              {study.slug === "ai-customer-support" ? <AgentReplay /> : null}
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

          {results.length ? (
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
                {results.map((r) => (
                  <figure key={r.caption} className="result">
                    {/* Phones: the screen at twice the width, swiped
                        sideways, so its text reads in place (globals.css). */}
                    <div
                      className="result-scroll"
                      tabIndex={0}
                      role="region"
                      aria-label={`${r.caption}, scrolls sideways`}
                    >
                      <Visual
                        visual={r.visual}
                        sizes="(max-width: 760px) 220vw, 1200px"
                      />
                    </div>
                    <figcaption>
                      <span>
                        {r.caption}
                        <span className="result-swipe" aria-hidden="true">
                          {" "}
                          · swipe to see it all
                        </span>
                      </span>
                      {/* Full-width app screens are too small to read on a
                        phone; the original opens at full size. */}
                      {"src" in r.visual ? (
                        <a
                          className="result-open"
                          href={r.visual.src}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Full size
                          <span className="sr-only">: {r.caption}</span> ↗
                        </a>
                      ) : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {/* Full width from here on: failure modes are the section that proves
          engineering maturity, so they get room to read as a table. */}
          <div className="shell cs-tail">
            {impact.length ? (
              <Section name="impact" label="Impact" headline={headlines.impact}>
                <dl className="impact">
                  {impact.map((m) => (
                    <div key={m.label} className="impact-item">
                      <dt>{m.label}</dt>
                      <dd className="impact-value">
                        <Rich text={m.value} />
                      </dd>
                      {m.note ? (
                        <dd className="impact-note">{m.note}</dd>
                      ) : null}
                    </div>
                  ))}
                </dl>
              </Section>
            ) : null}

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

            {showLearnings ? (
              <Section
                name="learnings"
                label="What I learned"
                headline={headlines.learnings}
              >
                <Paragraphs items={study.learnings} />
              </Section>
            ) : null}
          </div>
        </div>

        <nav aria-label="Next case study" className="shell next-case">
          <Link
            href={`/work/${next.slug}`}
            className="next-link"
            data-world={nextVisual?.world}
          >
            {/* The next case's object, waiting in its own light. */}
            {nextVisual ? (
              <Image
                className="next-media"
                src={nextVisual.scene.src}
                width={nextVisual.scene.width}
                height={nextVisual.scene.height}
                alt=""
                sizes="(min-width: 960px) 45vw, 100vw"
                quality={60}
              />
            ) : null}
            <span className="eyebrow">Next case study →</span>
            <span
              className="next-title"
              style={
                { "--vt-title": `case-title-${next.slug}` } as CSSProperties
              }
            >
              {next.title}
            </span>
            <span className="next-kicker">{next.kicker}</span>
          </Link>
        </nav>

        {/* Closes on the case's own object, in its own light. */}
        <ContactCta media={sceneMedia(study.slug)} />
      </main>
    </PageTransition>
  );
}
