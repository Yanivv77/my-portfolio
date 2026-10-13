"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";

export function ErrorScreen({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="shell state-screen">
      <p className="eyebrow">Error</p>
      <h1 className="display state-title">This page failed to render.</h1>
      <p className="state-body">You can try again, or head back to the work.</p>
      <div className="state-actions">
        <button type="button" className="btn" onClick={() => retry()}>
          Try again
        </button>
        <Link className="btn btn-quiet" href="/">
          Back to home
        </Link>
      </div>
    </main>
  );
}
