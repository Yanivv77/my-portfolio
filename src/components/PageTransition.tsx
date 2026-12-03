import { ViewTransition, type ReactNode } from "react";

/**
 * motion-id: vt-page
 * Wraps a page so every route change animates, not only the ones with a
 * shared element: the page being left sinks and fades, the new one rises
 * into place (`.page-exit` / `.page-enter` in globals.css). `default="none"`
 * keeps it still during unrelated transitions. Give it a `key` when the same
 * route renders different content (case study → next case study).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
