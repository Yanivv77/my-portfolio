import { Fragment } from "react";

import { hasTodo, showTodos } from "@/lib/todo";

/** Placeholders at the very start or end of a value, with their spacing. */
const EDGE_TODOS = /^(\s*\[\[TODO:[^\]]*\]\])+|(\s*\[\[TODO:[^\]]*\]\])+\s*$/g;

/**
 * Renders a content string. Where placeholders are shown (dev, previews),
 * every `[[TODO: …]]` marker becomes a highlighted <mark> so missing content
 * is impossible to miss. Elsewhere the marker is dropped and a hidden
 * `.todo-gap` is left in its place (`data-whole` when the placeholder was the
 * entire value), so CSS can collapse the slot instead of showing it empty.
 */
export function Rich({ text }: { text: string }) {
  if (!showTodos) {
    if (!hasTodo(text)) return <>{text}</>;
    // Keep the text only when the placeholders lead or trail it ("…next
    // step. [[TODO]]"). One inside a sentence ("How might we [[TODO]]?")
    // would leave it broken, so then the whole value counts as missing.
    const rest = text.replace(EDGE_TODOS, "").trim();
    return rest && !hasTodo(rest) ? (
      <>
        {rest}
        <span className="todo-gap" hidden />
      </>
    ) : (
      <span className="todo-gap" data-whole="" hidden />
    );
  }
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
