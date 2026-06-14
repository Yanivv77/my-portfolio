import { projects } from "@/lib/projects";
import { siteConfig } from "@/lib/site";

import { CustomCursor } from "./_components/CustomCursor";
import { HeroMedia } from "./_components/HeroMedia";
import { KineticName } from "./_components/KineticName";
import { MagneticLink } from "./_components/MagneticLink";
import { Metric } from "./_components/Metric";
import { Nav } from "./_components/Nav";
import { ProjectSignature } from "./_components/ProjectSignature";
import { RevealController } from "./_components/RevealController";
import { SmoothScroll } from "./_components/SmoothScroll";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ slow?: string }>;
}) {
  // Lets the real loading.tsx boundary be exercised on demand (?slow=1)
  // without ever slowing a normal visit.
  const { slow } = await searchParams;
  if (slow) await new Promise((resolve) => setTimeout(resolve, 1400));

  return (
    <>
      {/* Global motion chrome — each self-disables under reduced motion. */}
      <SmoothScroll />
      <RevealController />
      <CustomCursor />
      <div className="grain" aria-hidden="true" />

      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Nav />

      <main id="main" tabIndex={-1}>
        {/* ───────────────────────── Hero / the signature ───────────────── */}
        <section id="top" className="hero" aria-labelledby="hero-name">
          <HeroMedia />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="hero-grid shell">
            <div className="hero-meta mono">
              <span>
                <span className="meta-key">role</span> Systems Engineer
              </span>
              <span>
                <span className="meta-key">since</span> 2016
              </span>
              <span className="hero-status">
                <span className="status-dot" aria-hidden="true" />
                Available — Q3 2026
              </span>
            </div>

            <div className="hero-lead">
              <div id="hero-name">
                <KineticName text="Yaniv" />
              </div>
              <p className="hero-thesis reveal">
                I build the load-bearing parts of systems — sync engines,
                schedulers, query layers. The substrate that has to be{" "}
                <em>correct</em> and <em>fast</em>.
              </p>
            </div>

            <a href="#work" className="scroll-cue mono link-underline">
              <span className="scroll-cue-line" aria-hidden="true" />
              Selected work
            </a>
          </div>
        </section>

        {/* ───────────────────────── Manifesto ───────────────────────────── */}
        <section className="section manifesto shell" aria-label="Statement">
          <p className="manifesto-index mono reveal">01 — Premise</p>
          <h2 className="manifesto-line reveal">
            Most of what I build has{" "}
            <span className="text-lavender">no interface</span>. It is the layer
            underneath — the part that has to be right when everything depends
            on it. I treat correctness and speed as the design.
          </h2>
        </section>

        {/* ───────────────────────── Selected work ───────────────────────── */}
        <section
          id="work"
          className="section work shell"
          aria-labelledby="work-h"
        >
          <div className="section-head">
            <h2 id="work-h" className="section-title reveal">
              Selected work
            </h2>
            <p className="section-meta mono reveal">
              {String(projects.length).padStart(2, "0")} systems · 2022–2025
            </p>
          </div>

          <ol className="work-list">
            {projects.map((p) => (
              <li key={p.slug}>
                <article
                  className="project reveal"
                  aria-labelledby={`p-${p.slug}`}
                >
                  <div className="project-index mono">
                    {String(p.index).padStart(2, "0")}
                  </div>

                  <div className="project-body">
                    <p className="project-domain mono">{p.domain}</p>
                    <h3 id={`p-${p.slug}`} className="project-name">
                      {p.name}
                    </h3>
                    <p className="project-thesis measure">{p.thesis}</p>
                    <ul className="project-stack mono" aria-label="Stack">
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-aside">
                    <div className="project-sig" aria-hidden="true">
                      <ProjectSignature kind={p.signature} />
                    </div>
                    <div className="project-metric">
                      <Metric metric={p.metric} />
                    </div>
                    <p className="project-credit mono">
                      <span>{p.role}</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.year}</span>
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────────────────────── Approach / the risk ─────────────────── */}
        <section
          id="approach"
          className="section approach shell"
          aria-labelledby="approach-h"
        >
          <p className="manifesto-index mono reveal">02 — How I work</p>
          <div className="approach-grid">
            <h2 id="approach-h" className="section-title reveal">
              The system is the&nbsp;proof.
            </h2>
            <div className="approach-copy">
              <p className="reveal measure">
                You won&rsquo;t find product shots here. The work is
                infrastructure; the only honest demo is whether it holds under
                load. So this page is the demo — sized to your screen in real
                time, animated at the frame budget it reports, shipping almost
                no JavaScript. Measure it.
              </p>
              <ul className="principles mono reveal">
                <li>
                  <span className="principles-n">A</span> Correct first. Then
                  fast. Then small.
                </li>
                <li>
                  <span className="principles-n">B</span> A system you have to
                  think about is unfinished.
                </li>
                <li>
                  <span className="principles-n">C</span> The boring layer is
                  the one that has to be flawless.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ───────────────────────── Contact / colophon ──────────────────── */}
        <section
          id="contact"
          className="section contact shell"
          aria-labelledby="contact-h"
        >
          <h2 id="contact-h" className="contact-line reveal">
            Have a system that has to hold?
          </h2>
          <div className="contact-action reveal">
            <MagneticLink
              href={`mailto:${siteConfig.email}`}
              className="cta"
              ariaLabel={`Email Yaniv at ${siteConfig.email}`}
            >
              {siteConfig.email}
              <svg
                className="cta-arrow"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </MagneticLink>
          </div>
          <p className="colophon mono reveal">
            Set in Archivo, sized live to your viewport. No tracking, no
            cookies. Built with Next.js and React; it ships almost no JavaScript
            and renders at your machine&rsquo;s frame budget.
          </p>
        </section>
      </main>

      <footer className="footer shell">
        <span className="mono">© 2026 Yaniv</span>
        <span className="mono footer-mid">Systems, built to be unseen</span>
        <a href="#top" className="mono link-underline footer-top">
          Back to top ↑
        </a>
      </footer>
    </>
  );
}
