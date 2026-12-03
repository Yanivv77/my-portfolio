"use client";

/**
 * The header's page links. Client-side only because the current page has to
 * be marked (aria-current), which needs the pathname; everything else in the
 * header stays a Server Component.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const links = [
  {
    href: "/#work",
    label: "Work",
    match: (p: string) => p.startsWith("/work"),
  },
  { href: "/about", label: "About", match: (p: string) => p === "/about" },
];

export function NavLinks() {
  const pathname = usePathname() ?? "";

  // The header stays put across pages, so the link just clicked stays under
  // a still pointer, and its hover underline looks exactly like the
  // current-page mark. Until the pointer moves after a page change, hover
  // underlines hold off (globals.css, html[data-nav-settle]).
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.navSettle = "";
    const settle = () => delete root.dataset.navSettle;
    window.addEventListener("pointermove", settle, { once: true });
    return () => window.removeEventListener("pointermove", settle);
  }, [pathname]);

  return (
    <>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.match(pathname) ? "page" : undefined}
        >
          {l.label}
        </Link>
      ))}
    </>
  );
}
