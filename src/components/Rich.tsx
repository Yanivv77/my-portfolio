import { Fragment } from "react";

/**
 * Renders a content string, turning every `[[TODO: …]]` marker into a
 * highlighted <mark> so missing content is impossible to miss in dev.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[\[TODO:[^\]]*\]\])/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("[[TODO:") ? (
          <mark key={i} className="todo" data-todo="">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
