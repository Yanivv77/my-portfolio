import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/** 404, in the site's own voice: a one-line status readout, then the way back. */
export default function NotFound() {
  return (
    <main id="main" className="shell state-screen">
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
  );
}
