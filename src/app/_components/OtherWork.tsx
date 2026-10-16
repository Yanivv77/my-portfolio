import { Rich } from "@/components/Rich";
import { otherWork } from "@/lib/content";

/**
 * A typographic index (A24-style): each project name large in the display
 * face with its year as a superscript, the one-line description and the link
 * quiet beside it.
 */
export function OtherWork() {
  return (
    <section
      id="other-work"
      className="shell other-work"
      aria-labelledby="other-title"
    >
      <h2 id="other-title" className="section-label">
        Other work
        <span className="section-count" aria-hidden="true">
          {otherWork.length}
        </span>
      </h2>
      <ul className="other-list">
        {otherWork.map((p) => (
          <li key={p.name} className="other-row">
            <span className="other-name">
              {p.name}
              <span className="other-year">
                <Rich text={p.year} />
              </span>
            </span>
            <span className="other-line">
              <Rich text={p.line} />
            </span>
            <a className="other-link" href={p.href} rel="noreferrer">
              {p.hrefLabel}
              <span className="sr-only">: {p.name}</span> ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
