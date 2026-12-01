import Link from "next/link";

import { subject } from "@/lib/content";

/**
 * One quiet row: who, then the links (email included). The contact section
 * sits just above, so the footer doesn't repeat it.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer" data-site-footer="">
      <div className="shell site-footer-inner">
        <p className="footer-note">
          <span className="footer-name">
            © {year} {subject.name}
          </span>
          <span aria-hidden="true"> · </span>
          {subject.role}
        </p>
        <nav aria-label="Footer" className="footer-links">
          <Link href="/#work">Work</Link>
          <Link href="/about">About</Link>
          <a href={`mailto:${subject.email}`}>Email</a>
          {subject.socials.map((s) => (
            <a key={s.label} href={s.href} rel="me noreferrer">
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
