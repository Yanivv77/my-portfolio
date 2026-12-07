import Image from "next/image";
import type { CSSProperties } from "react";

import { aiLogos } from "@/lib/ai-logos";
import { subject } from "@/lib/content";
import { AmbientLoop } from "./AmbientLoop";
import { ContactRing } from "./ContactRing";
import { CopyEmail } from "./CopyEmail";

/**
 * Closing call to action, shared by Home, About and every case study. Two
 * columns: the words on the left (the question in the hero's light voice, the
 * actions, the address in plain text), and on the right the site's ring of
 * light holding a case's object: Home passes its first case (where the
 * hero's ring lands), a case study its own (a still and its quiet loop; the
 * still shows until the loop plays, and always under reduced motion).
 * Without `media` (About, whose header already shows the portrait) the
 * words stand alone. Decorative either way.
 */

/** A still and its loop. */
export type ContactMedia = {
  src: string;
  width: number;
  height: number;
  mp4: string;
  webm: string;
};

export function ContactCta({ media }: { media?: ContactMedia } = {}) {
  return (
    <section className="contact" aria-labelledby="contact-title">
      <div className="shell contact-inner">
        <div className="contact-copy">
          {/* Two tones: the question, then the invitation, softer. A
              non-breaking hyphen keeps "full-" from ending a line. */}
          <h2 id="contact-title" className="contact-title" data-split-lines="">
            Hiring a full‑stack developer?{" "}
            <span className="contact-title-soft">Let’s talk</span>
          </h2>
          {/* The address is the action: written out, in the light voice,
              over a line of the ring's light. Copy sits quietly beside it
              for visitors without a mail app. */}
          <div className="contact-reach">
            <a
              className="contact-mail"
              href={`mailto:${subject.email}`}
              translate="no"
            >
              <span className="sr-only">Email </span>
              {subject.email}
              <span className="contact-mail-arrow" aria-hidden="true">
                →
              </span>
            </a>
            <CopyEmail email={subject.email} className="contact-copy-email" />
          </div>
        </div>

        {media ? (
          <div
            className="contact-media contact-orb"
            data-ambient=""
            aria-hidden="true"
          >
            <Image
              className="contact-still"
              src={media.src}
              alt=""
              width={media.width}
              height={media.height}
              sizes="(min-width: 960px) 22rem, 12rem"
              quality={75}
            />
            <video
              className="contact-video"
              muted
              loop
              playsInline
              preload="none"
              tabIndex={-1}
              data-mp4={media.mp4}
              data-webm={media.webm}
            />
            <AmbientLoop />
            {/* motion-id: portrait-ring */}
            <span className="contact-orb-ring" />
          </div>
        ) : (
          // Home and About close on the open ring: the ring of light that held
          // the portrait and every project, empty now, one arc of light
          // circling it, waiting for the next one.
          <div
            className="contact-media contact-orb contact-open"
            aria-hidden="true"
          >
            {/* motion-id: contact-orbit */}
            <span className="contact-open-arc" />
            {/* The AI models on the ring. The 3D scene draws its own; these
                still beads are for reduced motion and no WebGL. */}
            <ul
              className="contact-logos"
              style={{ "--n": aiLogos.length } as CSSProperties}
            >
              {aiLogos.map((logo, i) => (
                <li key={logo.name} style={{ "--i": i } as CSSProperties}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={logo.path} fillRule="evenodd" />
                  </svg>
                </li>
              ))}
            </ul>
            <ContactRing />
            {/* motion-id: portrait-ring */}
            <span className="contact-orb-ring" />
          </div>
        )}
      </div>
    </section>
  );
}
