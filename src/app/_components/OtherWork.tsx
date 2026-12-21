import { Rich } from "@/components/Rich";
import { otherWork } from "@/lib/content";

/**
 * A typographic index (A24-style): each project name large in the display
 * face with its year as a superscript, the one-line description and the link
 * quiet beside it. The name is the row's one link (to the project's Live or
 * Code destination), stretched over the whole row in CSS, so the row is the
 * click target without nested or duplicate links.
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
      </h2>
      <ul className="other-list">
        {otherWork.map((p) => (
          <li key={p.name} className="other-row">
            <a className="other-row-link" href={p.href} rel="noreferrer">
              <span className="other-name">
                {p.name}
                <span className="other-year">
                  <Rich text={p.year} />
                </span>
              </span>
              <span className="sr-only">, {p.hrefLabel}</span>
            </a>
            <span className="other-line">
              <Rich text={p.line} />
            </span>
            <span className="other-link" aria-hidden="true">
              {p.hrefLabel} ↗
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
