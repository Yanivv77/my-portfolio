import { subject } from "@/lib/content";
import { AnimatedHeading } from "./AnimatedHeading";
import { FadeIn } from "./FadeIn";
import { Navbar } from "./Navbar";

export function Hero() {
  return (
    <section className="hero" aria-label="Intro">
      {/* Full-screen background video — raw, no overlay. Decorative, so the
          subtree is hidden from assistive tech via the wrapper. */}
      <div className="hero-bg" aria-hidden="true">
        <video
          className="hero-video"
          autoPlay
          loop
          muted
          playsInline
          poster="/hero-poster.jpg"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Localized legibility scrim — darkens only the lower-left where the text
          sits and fades to fully transparent, so the video stays vivid above. */}
      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-shell">
        <div className="hero-nav-wrap">
          <Navbar />
        </div>

        <div className="hero-content">
          <div className="hero-grid">
            <div className="hero-main">
              <p className="kicker">{subject.role}</p>
              <AnimatedHeading
                text={"Full-stack apps,\nAI where it\ncounts."}
                className="wordmark"
              />
              <FadeIn delay={800} duration={1000}>
                <p className="hero-lead">
                  React and Next.js on the front, Node.js on the back,
                  TypeScript throughout. Open to frontend and full-stack roles.
                </p>
              </FadeIn>
              <FadeIn delay={1200} duration={1000}>
                <div className="hero-actions">
                  <a className="btn" href={`mailto:${subject.email}`}>
                    Get in touch
                  </a>
                  <a className="btn btn-glass" href="#work">
                    See the work
                  </a>
                </div>
              </FadeIn>
            </div>

            <div className="hero-aside">
              <FadeIn delay={1400} duration={1000}>
                <div className="hero-tag liquid-glass">{subject.kicker}</div>
              </FadeIn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
