import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Rich } from "@/components/Rich";
import { scenes } from "../_lib/showcase";
import { ShowcaseController } from "./ShowcaseController";

/**
 * Selected work: one cinematic scene per case study (a photoreal generated
 * still and its seamless loop, in the case study's own color world). The
 * case study's title, what it is, its outcome, its number and the link sit
 * on the left; the scene plays on the right; thumbnails switch scenes.
 * Everything is server-rendered: the first scene is complete without JS.
 * The controller switches and autoplays scenes and plays the loops.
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
                // motion-id: vt-morph. The current scene's object flies into
                // its case study's hero (name set in CSS from --vt-object).
                style={
                  {
                    "--vt-object": `case-object-${s.slug}`,
                  } as CSSProperties
                }
                src={s.poster}
                alt=""
                width={1924}
                height={1076}
                sizes="(min-width: 960px) 90vw, 100vw"
                quality={75}
                // A scene led by its product screen hides the render on wide
                // screens; lazy, so it's fetched only where it shows (phones).
                loading={i === 0 && !s.artifact ? "eager" : "lazy"}
              />
              <video
                className="scene-video"
                muted
                loop
                playsInline
                preload="none"
                data-mp4={s.video.mp4}
                data-webm={s.video.webm}
                tabIndex={-1}
              />
              {/* motion-id: scene-artifact. The product, in front of its
                  object: the real screen leads, the render becomes light
                  behind it. Decorative here (the case study shows it with
                  its caption). */}
              {s.artifact ? (
                <div className="scene-artifact">
                  <Image
                    src={s.artifact.src}
                    alt=""
                    width={s.artifact.width}
                    height={s.artifact.height}
                    sizes="(min-width: 960px) 50vw, 92vw"
                    quality={80}
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </div>
              ) : null}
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
                <p className="scene-count">
                  <span>{pad(i + 1)}</span> / {pad(scenes.length)}
                </p>
                <Link
                  href={`/work/${s.slug}`}
                  className="scene-link"
                  data-case-card=""
                >
                  {/* motion-id: vt-morph. Only the current scene's title
                      carries the name (CSS), so it morphs into the case
                      study's title. */}
                  <h3
                    className="card-title scene-title"
                    style={
                      { "--vt-title": `case-title-${s.slug}` } as CSSProperties
                    }
                  >
                    {s.title}
                  </h3>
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
                aria-label={`Show ${s.title}`}
              >
                <Image
                  src={s.poster}
                  alt=""
                  width={128}
                  height={128}
                  sizes="4rem"
                />
                {/* motion-id: showcase-progress */}
                <svg
                  className="scene-ring"
                  viewBox="0 0 36 36"
                  aria-hidden="true"
                >
                  <circle cx="18" cy="18" r="17" pathLength="1" />
                </svg>
              </button>
            ))}
            {/* Stops autoplay and the loop. Hidden until the controller knows
              motion is on (no JS or reduced motion: nothing moves). */}
            <button
              type="button"
              className="scene-pause"
              data-state="playing"
              hidden
            >
              <span className="scene-pause-label" data-for="playing">
                Pause
              </span>
              <span className="scene-pause-label" data-for="paused">
                Play
              </span>
              <span className="sr-only"> showcase</span>
            </button>
          </div>
        </div>

        {/* motion-id: showcase-rail. Says the section is walked by
            scrolling: a line of light fills from stop to stop with the
            scroll, and on phones a "Scroll" cue runs until the last
            project. Shown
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
          <span className="showcase-rail-hint">
            <span className="showcase-rail-cue" />
            Scroll
          </span>
        </div>
      </div>

      <ShowcaseController />
    </section>
  );
}
