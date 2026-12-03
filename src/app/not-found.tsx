import type { Metadata } from "next";
import Link from "next/link";

import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/**
 * 404, in the site's own voice: a one-line status readout, then the way back,
 * beside the site's ring of light with nothing inside it.
 */
export default function NotFound() {
  return (
    <PageTransition>
      <main id="main" className="shell state-screen state-empty">
        {/* Decorative: the status line below already says 404. */}
        <span className="state-ring" aria-hidden="true">
          <span className="state-ring-code">404</span>
        </span>
        <p className="state-status">
          <span className="state-code">404</span>
          <span>no route matched this address</span>
        </p>
        <h1 className="display state-title">Nothing at this address.</h1>
        <p className="state-body">
          The page may have moved. The work is one click away.
        </p>
        <div className="state-actions">
          <Link className="btn" href="/#work">
            See the case studies
          </Link>
          <Link className="btn btn-quiet" href="/">
            Home
          </Link>
        </div>
      </main>
    </PageTransition>
  );
}
