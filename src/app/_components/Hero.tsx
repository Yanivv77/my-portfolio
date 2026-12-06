import Link from "next/link";

import { Portrait } from "@/components/Portrait";
import { ProfileLinks } from "@/components/ProfileLinks";
import { subject } from "@/lib/content";
import { RingHandoff } from "./RingHandoff";

/**
 * Home hero: who first. The facts line, the headline, one line about recent
 * work, the two actions and the CV and profiles, with the portrait on the right inside the same
 * ring of light every case study's scene has, so the person and the work
 * read as one system. Short on purpose: the Selected work section starts
 * inside the first screen. Static and complete on first paint (the h1 is
 * the LCP element; the portrait is smaller than it).
 */
export function Hero() {
  const facts = [
    { label: "Role", value: subject.role },
    { label: "Experience", value: subject.experience },
    { label: "Stack", value: subject.stack.join(" · "), noTranslate: true },
  ];

  const { positioning, positioningEmphasis: em } = subject;
  const at = positioning.indexOf(em);
  const headline =
    at === -1 ? (
      positioning
    ) : (
      <>
        {positioning.slice(0, at)}
        <span className="hero-accent">{em}</span>
        {positioning.slice(at + em.length)}
      </>
    );

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <dl className="hero-facts">
            {facts.map((f) => (
              <div
                key={f.label}
                className="hero-fact"
                data-fact={f.label.toLowerCase()}
              >
                <dt className="sr-only">{f.label}</dt>
                <dd translate={f.noTranslate ? "no" : undefined}>{f.value}</dd>
              </div>
            ))}
          </dl>

          <h1 id="hero-title" className="hero-title">
            {headline}
          </h1>

          <p className="hero-current">{subject.current}</p>
          <div className="hero-actions">
            <a href="#work" className="btn">
              See my work{" "}
              <span className="btn-arrow" aria-hidden="true">
                ↓
              </span>
            </a>
            <Link href="/about" className="btn btn-quiet hero-about">
              About me
            </Link>
          </div>
          <ProfileLinks className="hero-links" />
        </div>

        <Portrait
          className="hero-portrait"
          sizes="(min-width: 960px) 22rem, 6rem"
          preload
        />
      </div>
      {/* The portrait's ring carried into Selected work on scroll. */}
      <RingHandoff />
    </section>
  );
}
