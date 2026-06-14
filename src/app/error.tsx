"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="state-screen shell">
      <p className="kicker">Error</p>
      <h1 className="state-title">Something broke in the render.</h1>
      <p className="state-body measure">
        An unexpected error got thrown. You can retry this segment, or head back
        to the start — nothing here is lost.
      </p>
      <div className="state-actions">
        <button type="button" className="btn" onClick={() => unstable_retry()}>
          Retry
        </button>
        <Link className="btn btn-ghost" href="/">
          Back to start
        </Link>
      </div>
    </main>
  );
}
