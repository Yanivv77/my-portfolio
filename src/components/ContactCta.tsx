import Image from "next/image";

import { subject } from "@/lib/content";
import { AmbientLoop } from "./AmbientLoop";
import { CopyEmail } from "./CopyEmail";
import { ProfileLinks } from "./ProfileLinks";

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
          <h2 id="contact-title" className="contact-title" data-split-lines="">
            Hiring for AI engineering? Let’s talk
          </h2>
          <div className="contact-actions">
            <a className="btn" href={`mailto:${subject.email}`}>
              Email me{" "}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </a>
            <CopyEmail email={subject.email} />
          </div>
          <p className="contact-address" translate="no">
            {subject.email}
          </p>
          <ProfileLinks className="contact-links" />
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
        ) : null}
      </div>
    </section>
  );
}
