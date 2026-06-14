"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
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
    <main className="state shell">
      <p className="state-meta mono">error · unhandled exception</p>
      <h1 className="state-code">
        5<em>0</em>0
      </h1>
      <p className="state-line">
        Something failed while rendering this view. The fault has been logged —
        retry the render, or head back to the start.
      </p>
      <div className="state-actions">
        <button onClick={() => unstable_retry()} className="state-btn">
          Retry render
        </button>
        <Link href="/" className="state-btn state-btn--ghost">
          Back to start
        </Link>
      </div>
    </main>
  );
}
