import Link from "next/link";
import { subject } from "@/lib/content";

export function Navbar() {
  return (
    <nav className="nav liquid-glass" aria-label="Primary">
      <Link href="/" className="nav-brand">
        {subject.name}
      </Link>
      <div className="nav-links">
        <a href="#work">Work</a>
        <a href="#about">Approach</a>
        <a href="#contact">Contact</a>
      </div>
      <a className="nav-cta" href={`mailto:${subject.email}`}>
        Get in touch
      </a>
    </nav>
  );
}
