import "server-only";

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

import { assertNoTodos, todo } from "@/lib/todo";

/**
 * The hero's agent trace: a recorded Scout run, replayed as it happened.
 * The recording lives in content/traces/scout.json (Yaniv supplies it).
 * Until it exists the trace is an explicit TODO placeholder: generic numbered
 * slots, no invented URLs, tool calls or timings.
 */

const text = z.string().trim().min(1);

export const traceSchema = z.object({
  run: z.object({
    /** What the run was, e.g. "Scout on acme.com/careers". */
    label: text,
  }),
  events: z
    .array(
      z.object({
        /** Milliseconds since the run started; null when unknown. */
        t: z.number().int().nonnegative().nullable(),
        kind: z.enum(["step", "visit", "tool"]),
        text,
      }),
    )
    .min(2)
    .max(12),
  result: z
    .array(
      z.object({
        rank: z.number().int().positive(),
        title: text,
        reason: text,
      }),
    )
    .min(1)
    .max(3),
});

export type Trace = z.infer<typeof traceSchema>;

const FILE = path.join(process.cwd(), "content", "traces", "scout.json");

const placeholder: Trace = {
  run: { label: todo("Scout → trace → run label") },
  events: [
    { t: null, kind: "step", text: todo("trace event 1") },
    { t: null, kind: "visit", text: todo("trace event 2") },
    { t: null, kind: "tool", text: todo("trace event 3") },
    { t: null, kind: "step", text: todo("trace event 4") },
  ],
  result: [
    { rank: 1, title: todo("ranked role 1"), reason: todo("why") },
    { rank: 2, title: todo("ranked role 2"), reason: todo("why") },
  ],
};

export function getScoutTrace(): Trace {
  const trace = existsSync(FILE)
    ? traceSchema.parse(JSON.parse(readFileSync(FILE, "utf8")))
    : placeholder;
  assertNoTodos("content/traces/scout.json", trace);
  return trace;
}

/** "00:04.2" from milliseconds; a neutral dash when the time is unknown. */
export function formatStamp(ms: number | null): string {
  if (ms === null) return "--:--.-";
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
}
