import Link from "next/link";

/**
 * Between Other work and the contact section: one link to About, set as one
 * more ruled row in the Other work index (left-aligned, the name in the
 * light voice), ending in a small ring with light orbiting its edge (the same light
 * as the portrait's ring and the case study scenes). The whole row is the
 * link.
 */
export function AboutLink() {
  return (
    <section className="shell about-cta" aria-label="About me">
      <Link href="/about" className="about-row">
        <span className="about-row-label">About me</span>
        <span className="about-row-line">Experience and how I work</span>
        {/* motion-id: about-orbit */}
        <span className="about-orb" aria-hidden="true">
          <span className="about-orb-face">→</span>
        </span>
      </Link>
    </section>
  );
}
