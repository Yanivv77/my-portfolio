"use client";

/**
 * Client island, because the clipboard is a browser API: copies the address
 * for visitors whose mailto: link opens nothing (no mail app set up). The
 * result is announced through a polite live region and shown on the button
 * for a moment. The mailto: link next to it stays the primary action.
 */

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

const LABEL: Record<Status, string> = {
  idle: "Copy email",
  copied: "Copied",
  failed: "Couldn’t copy",
};

const ANNOUNCE: Record<Status, string> = {
  idle: "",
  copied: "Email address copied to the clipboard.",
  failed: "Couldn’t copy. Select the email address instead.",
};

export function CopyEmail({
  email,
  className = "btn btn-quiet",
}: {
  email: string;
  className?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2200);
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={copy}
        data-status={status}
      >
        {LABEL[status]}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {ANNOUNCE[status]}
      </span>
    </>
  );
}
