import Link from "next/link";

/**
 * Between Other work and the contact section: one link to About, set as a
 * pill of glass with a ring of light orbiting its edge (the same light as the
 * portrait's ring and the case study scenes). A short line and "About me" in
 * the serif. The whole pill is the link.
 */
export function AboutLink() {
  return (
    <section className="shell about-cta" aria-label="About me">
      {/* motion-id: about-orbit */}
      <Link href="/about" className="about-orb">
        <span className="about-orb-face">
          <span className="about-orb-text">
            <span className="about-orb-kicker">The person behind the work</span>
            <span className="about-orb-label">About me</span>
          </span>
          <span className="about-orb-arrow" aria-hidden="true">
            →
          </span>
        </span>
      </Link>
    </section>
  );
}
