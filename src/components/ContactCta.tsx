import type { CSSProperties } from "react";

import { aiLogos } from "@/lib/ai-logos";
import { subject } from "@/lib/content";
import { ContactRing } from "./ContactRing";
import { CopyEmail } from "./CopyEmail";

/**
 * Closing call to action on Home and About. Two columns: the words on the
 * left (the question in the hero's light voice, the address, Copy), and on
 * the right the open ring: the ring of light that held the portrait and every
 * project, empty now, one arc of light circling it, waiting for the next one.
 */
export function ContactCta() {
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
      </div>
    </section>
  );
}
