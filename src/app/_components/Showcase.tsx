import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Rich } from "@/components/Rich";
import { hashedSrc } from "@/lib/media";
import { scenes } from "../_lib/showcase";
import { ShowcaseController } from "./ShowcaseController";

/**
 * Selected work: one scene per case study: a browser window with
 * the project's name on it, showing the real site in use in two steps, in the
 * case study's own color world. The case study's title, what it is, its outcome, its number and the link sit
 * on the left; the scene plays on the right; thumbnails switch scenes.
 * Everything is server-rendered: the first scene is complete without JS.
 * The controller switches scenes (by scroll, thumbnail, or on its own every
 * 8 seconds).
 */
export function Showcase() {
  const first = scenes[0]!;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      id="work"
      className="showcase"
      aria-labelledby="showcase-title"
      data-showcase=""
      data-world={first.world}
      style={{ "--scenes": scenes.length } as CSSProperties}
    >
      {/* The pinned screen: the track around it is as tall as the scenes
          need, so scrolling walks through them, then the page moves on. */}
      <div className="showcase-pin">
        {/* motion-id: showcase-scene */}
        <div className="showcase-media" aria-hidden="true">
          {scenes.map((s, i) => (
            <div
              key={s.slug}
              className="scene-media"
              data-scene={s.slug}
              data-world={s.world}
              data-on={i === 0 ? "" : undefined}
            >
              <Image
                className="scene-still"
                src={hashedSrc(s.poster)}
                alt=""
                width={1924}
                height={1076}
                sizes="(min-width: 960px) 90vw, 100vw"
                quality={75}
                // The window stands in front of it at every width (CSS hides
                // it), so it must never be fetched early.
                loading="lazy"
              />
              {/* motion-id: scene-artifact, scene-steps. Every scene leads
                  with the real site in use: one page, then the next.
                  Decorative here (the case study shows whole screens, with
                  captions). */}
              <div className="scene-artifact">
                {/* Star dust drifting round the window (CSS). */}
                <span className="scene-dust" />
                <div className="scene-site">
                  <div className="scene-bar">
                    <span className="scene-dots" />
                    <Image
                      src={hashedSrc(s.thumbnail)}
                      alt=""
                      width={40}
                      height={40}
                    />
                    <span className="scene-name">{s.title}</span>
                  </div>
                  <div className="scene-page">
                    <div className="scene-reel">
                      {s.steps.map((step) => (
                        <Image
                          key={step.src}
                          src={hashedSrc(step.src)}
                          alt=""
                          width={step.width}
                          height={step.height}
                          data-focus={step.focus}
                          sizes="(min-width: 960px) 56vw, 130vw"
                          quality={75}
                          loading={i === 0 ? "eager" : "lazy"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <ol className="scene-steps">
                  {s.steps.map((step, k) => (
                    <li key={step.src}>
                      <span className="scene-step-n">{k + 1}</span>
                      {step.caption}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>

        <div className="shell showcase-grid">
          <div className="showcase-panels">
            <h2 id="showcase-title" className="section-label showcase-label">
              Selected work
            </h2>
            {scenes.map((s, i) => (
              <article
                key={s.slug}
                className="scene-panel"
                data-scene={s.slug}
                data-on={i === 0 ? "" : undefined}
                inert={i !== 0}
              >
                {/* The rail and thumbnails show where you are; screen readers
                    hear it here. */}
                <p className="sr-only">
                  {pad(i + 1)} of {pad(scenes.length)}
                </p>
                <div className="scene-copy">
                  <Link
                    href={`/work/${s.slug}`}
                    className="scene-link"
                    data-case-card=""
                  >
                    <h3 className="card-title scene-title">{s.title}</h3>
                    <p className="scene-kicker">{s.kicker}</p>
                    <p className="scene-outcome">
                      <Rich text={s.outcome} />
                    </p>
                    <span className="scene-cta">
                      Read the case study
                      <span className="scene-cta-line" aria-hidden="true">
                        →
                      </span>
                    </span>
                  </Link>
                  {s.live ? (
                    <a
                      href={s.live.href}
                      className="scene-cta scene-live"
                      rel="noreferrer"
                    >
                      {s.live.label}
                      <span className="sr-only">: {s.title}</span>
                      <span className="scene-cta-line" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ) : null}
                </div>
                <p className="scene-metric">
                  <span className="scene-metric-value">
                    <Rich text={s.metric.value} />
                  </span>
                  <span className="scene-metric-label">
                    <Rich text={s.metric.label} />
                  </span>
                </p>
              </article>
            ))}
          </div>

          <div
            className="showcase-nav"
            role="group"
            aria-label="Case studies in the showcase"
          >
            {scenes.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                className="scene-thumb"
                data-scene={s.slug}
                data-world={s.world}
                aria-pressed={i === 0}
              >
                <span className="scene-thumb-disc">
                  <Image
                    src={hashedSrc(s.thumbnail)}
                    alt=""
                    width={128}
                    height={128}
                    sizes="(min-width: 1600px) 6rem, 4rem"
                  />
                  {/* motion-id: showcase-progress */}
                  <svg
                    className="scene-ring"
                    viewBox="0 0 36 36"
                    aria-hidden="true"
                  >
                    <circle cx="18" cy="18" r="17" pathLength="1" />
                  </svg>
                </span>
                <span className="scene-thumb-label">
                  <span className="sr-only">Show </span>
                  {s.shortTitle}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* motion-id: showcase-rail. Says the section is walked by
            scrolling: a line of light fills from stop to stop with the
            scroll. Shown
            only while the section pins (CSS). Decorative: the scene count
            and thumbnails carry the same information. */}
        <div className="showcase-rail" aria-hidden="true">
          <span className="showcase-rail-track">
            <span className="showcase-rail-fill" />
            {scenes.map((s, i) => (
              <span
                key={s.slug}
                className="showcase-rail-stop"
                data-scene={s.slug}
                data-on={i === 0 ? "" : undefined}
                style={
                  {
                    "--at": scenes.length > 1 ? i / (scenes.length - 1) : 0,
                  } as CSSProperties
                }
              >
                <span className="showcase-rail-num">{pad(i + 1)}</span>
              </span>
            ))}
          </span>
        </div>
      </div>

      <ShowcaseController />
    </section>
  );
}
