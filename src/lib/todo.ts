/**
 * Content placeholders.
 *
 * Missing facts are written inline as `[[TODO: what's needed]]` so they stay
 * visible on the page (highlighted by <Rich>) and greppable for
 * MISSING_CONTENT.md. Set REQUIRE_COMPLETE_CONTENT=1 to require all
 * placeholders to be filled before building.
 */

export const TODO_PATTERN = /\[\[TODO:[^\]]*\]\]/g;

export function todo(what: string): string {
  return `[[TODO: ${what}]]`;
}

export function hasTodo(text: string): boolean {
  return text.includes("[[TODO:");
}

/** Every TODO marker inside an arbitrary value, with the path it was found at. */
export function findTodos(value: unknown, path = "$"): string[] {
  if (typeof value === "string") {
    return (value.match(TODO_PATTERN) ?? []).map((m) => `${path}: ${m}`);
  }
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => findTodos(v, `${path}[${i}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) =>
      findTodos(v, `${path}.${k}`),
    );
  }
  return [];
}

/**
 * Throws in production when complete content is required and placeholders
 * remain. Dev mode only highlights them.
 */
export function assertNoTodos(label: string, value: unknown): void {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.REQUIRE_COMPLETE_CONTENT !== "1") return;
  if (process.env.ALLOW_TODOS === "1") return;
  const found = findTodos(value);
  if (found.length === 0) return;
  throw new Error(
    `${label}: ${found.length} unresolved [[TODO]] placeholder(s). ` +
      `Fill them in (see MISSING_CONTENT.md) or unset REQUIRE_COMPLETE_CONTENT.\n` +
      found.map((f) => `  - ${f}`).join("\n"),
  );
}

/** Strip markers for places that can't show a highlight (OG images, JSON-LD). */
export function stripTodos(text: string): string {
  return text
    .replace(TODO_PATTERN, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
