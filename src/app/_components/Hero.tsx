import Link from "next/link";
import { Fragment } from "react";

import { Portrait } from "@/components/Portrait";
import { subject } from "@/lib/content";
import { RingHandoff } from "./RingHandoff";

/**
 * Home hero: who first. The facts line, the headline, one line about recent
 * work, the two actions, with the portrait on the right inside the same
 * ring of light every case study's scene has, so the person and the work
 * read as one system. Short on purpose: the Selected work section starts
 * inside the first screen. Static and complete on first paint (the h1 is
 * the LCP element; the portrait is smaller than it).
 */
export function Hero() {
  const facts = [
    { label: "Role", value: subject.role },
    { label: "Experience", value: subject.experience },
    {
      label: "Stack",
      // One unbreakable item each, so a wrapped line never starts with a
      // separator or leaves "Next.js" alone (the dots are CSS).
      value: subject.stack.map((s, i) => (
        <Fragment key={s}>
          {i > 0 ? " " : null}
          <span className="hero-stack-item">{s}</span>
        </Fragment>
      )),
      noTranslate: true,
    },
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
        </div>

        <Portrait
          className="hero-portrait"
          sizes="(min-width: 1600px) 30rem, (min-width: 960px) 22rem, (min-width: 760px) 14rem, 9rem"
          preload
        />
      </div>
      {/* The portrait's ring carried into Selected work on scroll. */}
      <RingHandoff />
    </section>
  );
}
