import type { CSSProperties } from "react";
import { subject } from "@/lib/content";
import { Magnetic } from "./Magnetic";
import { SectionVideo } from "./SectionVideo";

// The thesis split into words for the staggered blur-rise reveal; keys derive
// from each word's char offset, not the array index.
const statementWords = subject.thesis.split(" ").map((word, i, all) => ({
  word,
  i,
  key: `w${all.slice(0, i).reduce((sum, w) => sum + w.length + 1, 0)}`,
}));

/**
 * Closing panel: the Approach (about) and Contact sections share one ambient
 * city-video backdrop. A plain <div> wraps them — not a <section> — so the
 * <footer> keeps its contentinfo landmark instead of being demoted to a
 * sectioning footer. The video lives behind both halves; content sits in the
 * shell with a legibility scrim between it and the footage.
 */
export function Outro() {
  return (
    <div className="outro has-video">
      <SectionVideo />
      <div className="shell outro-inner">
        <section id="about" aria-labelledby="about-h">
          <p className="kicker" data-reveal>
            Approach
          </p>
          <div className="about-grid">
            <div className="about-lead">
              <h2
                id="about-h"
                className="about-statement statement-reveal"
                data-reveal
              >
                {statementWords.map((c) => (
                  <span
                    key={c.key}
                    className="sr-word"
                    style={{ "--i": c.i } as CSSProperties}
                  >
                    {c.word}
                  </span>
                ))}
              </h2>
            </div>
            <div className="about-body" data-reveal>
              {subject.bio.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
              <dl className="def-list about-facts">
                <dt>Focus</dt>
                <dd>Full-stack web apps, React to database</dd>
                <dt>Stack</dt>
                <dd>TypeScript · React · Next.js · Node.js · Python · AI</dd>
                <dt>Open to</dt>
                <dd>Frontend &amp; full-stack roles · open to offers</dd>
              </dl>
            </div>
          </div>
        </section>

        <footer id="contact" className="outro-contact">
          <div className="footer-grid" data-reveal>
            <div className="footer-contact">
              <p className="kicker">Get in touch</p>
              <Magnetic strength={0.25}>
                <a
                  className="footer-email link-underline"
                  href={`mailto:${subject.email}`}
                >
                  {subject.email}
                </a>
              </Magnetic>
              <p className="footer-note">
                Open to frontend and full-stack roles, especially ones with an
                AI angle. If you&apos;re hiring for that, say hi.
              </p>
            </div>
            <nav className="footer-nav" aria-label="Elsewhere">
              {subject.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  className="link-underline"
                  rel="me noreferrer"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="footer-base mono" data-reveal>
            <span>{subject.name}</span>
            <span aria-hidden="true">/</span>
            <span>Built with Next.js &amp; TypeScript</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
