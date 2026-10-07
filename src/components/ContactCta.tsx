import Image from "next/image";

import { subject } from "@/lib/content";
import { AmbientLoop } from "./AmbientLoop";
import { CopyEmail } from "./CopyEmail";

/**
 * Closing call to action, shared by Home, About and every case study. Two
 * columns: the words on the left (the question in the hero's serif, the
 * actions, the address in plain text), and on the right a framed, quiet
 * generated loop (a workstation at night: Gemini still, Veo 3.1 loop).
 * The loop is decorative; the still shows until it plays, and always under
 * reduced motion.
 */
export function ContactCta() {
  return (
    <section className="contact" aria-labelledby="contact-title">
      <div className="shell contact-inner">
        <div className="contact-copy">
          <h2 id="contact-title" className="contact-title" data-split-lines="">
            Hiring for AI engineering? Let’s talk.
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
        </div>

        <div className="contact-media" data-ambient="" aria-hidden="true">
          <Image
            className="contact-still"
            src="/media/contact/workstation.jpg"
            alt=""
            width={1920}
            height={1080}
            sizes="(min-width: 960px) 46vw, 100vw"
            quality={75}
          />
          <video
            className="contact-video"
            muted
            loop
            playsInline
            preload="none"
            tabIndex={-1}
            data-mp4="/media/contact/workstation.mp4"
            data-webm="/media/contact/workstation.webm"
          />
          <AmbientLoop />
        </div>
      </div>
    </section>
  );
}
