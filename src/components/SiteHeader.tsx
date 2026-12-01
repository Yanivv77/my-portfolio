import Link from "next/link";

import { subject } from "@/lib/content";
import { HeaderScroll } from "./HeaderScroll";

export function SiteHeader() {
  return (
    <header className="site-header" data-site-header="">
      <div className="shell site-header-inner">
        <Link href="/" className="brand" translate="no">
          {subject.name}
        </Link>
        <nav aria-label="Primary" className="site-nav">
          <Link href="/#work">Work</Link>
          <Link href="/about">About</Link>
          <a className="nav-email" href={`mailto:${subject.email}`}>
            Contact
          </a>
        </nav>
      </div>
      <HeaderScroll />
    </header>
  );
}
