/**
 * Ambient section background — a dimmed, full-bleed video that breaks out of the
 * shell's max-width to span the viewport, masked top and bottom so it dissolves
 * into the page instead of showing a hard rectangle. Decorative (aria-hidden);
 * the scrim + dimming live in CSS so text stays legible. Same clip for About and
 * the footer, so the browser caches it once.
 */
export function SectionVideo() {
  return (
    <div className="section-video" aria-hidden="true">
      <video
        className="section-video-el"
        autoPlay
        loop
        muted
        playsInline
        poster="/sections-poster.jpg"
      >
        <source src="/sections-bg.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
