import { subject } from "@/lib/content";

/**
 * The CV and the public profiles, as one quiet row of text links: what a
 * recruiter looks for next to the name and again at the contact block.
 * `rel="me"` ties the profiles to this site.
 */
export function ProfileLinks({
  className = "",
  withEmail = false,
}: {
  className?: string;
  /** Lead with the email address (the About résumé's contact line). */
  withEmail?: boolean;
}) {
  return (
    <ul className={`profile-links ${className}`} aria-label="CV and profiles">
      {withEmail ? (
        <li>
          <a href={`mailto:${subject.email}`} translate="no">
            {subject.email}
          </a>
        </li>
      ) : null}
      <li>
        <a href={subject.resume} download>
          CV <span className="profile-links-kind">PDF</span>
        </a>
      </li>
      {subject.socials.map((s) => (
        <li key={s.label}>
          <a href={s.href} rel="me noreferrer">
            {s.label}
            <span aria-hidden="true"> ↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
