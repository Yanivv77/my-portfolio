import { z } from "zod";

/**
 * One schema for every case study. Content is parsed at module load, so a
 * malformed entry fails `next build`. Strings may carry `[[TODO: …]]` markers;
 * those are allowed here and policed separately by `assertNoTodos`.
 */

const text = z.string().trim().min(1);
const todoMarker = z.string().regex(/^\[\[TODO:[^\]]*\]\]$/);
const localPath = z.string().regex(/^\/[^\s]*$/, "must be a /public path");

export const imageSchema = z.object({
  src: localPath,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: text,
  /** A screen that reads right to left: phones open it on its right side. */
  rtl: z.boolean().optional(),
});

/** A visual that may not exist yet: either a real image or a TODO slot. */
export const visualSchema = z.union([
  imageSchema,
  z.object({ todo: todoMarker, aspect: z.enum(["16/10", "16/9", "4/5"]) }),
]);

export const demoSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("ready"),
    mp4: localPath.endsWith(".mp4"),
    /** Optional: every current browser plays the MP4. */
    webm: localPath.endsWith(".webm").optional(),
    poster: imageSchema,
    durationSec: z.number().min(10).max(30),
    /** Text alternative: what the recording shows, step by step. */
    transcript: z.array(text).min(2),
    /** Shown under the recording, e.g. that its figures are sample data. */
    note: text.optional(),
  }),
  z.object({
    status: z.literal("todo"),
    todo: todoMarker,
    aspect: z.enum(["16/10", "16/9"]),
  }),
]);

/** A short film with speech, played on request (the demo is the silent loop). */
export const filmSchema = z.object({
  title: text,
  body: text,
  mp4: localPath.endsWith(".mp4"),
  poster: imageSchema,
  /** English subtitles. */
  subtitles: localPath.endsWith(".vtt"),
  /** Shown beside the film, e.g. its language and that its data is made up. */
  note: text,
  /** Text alternative: what the film shows, step by step. */
  transcript: z.array(text).min(2),
});

const linkSchema = z.object({
  label: text,
  href: z.union([z.url({ protocol: /^https$/ }), todoMarker]),
});

const diagramStepSchema = z.object({
  label: text,
  detail: text,
  kind: z.enum(["input", "model", "code", "human", "output"]),
});

const challengeId = z.string().regex(/^[a-z0-9-]+$/);
/** Which challenges an item answers (the story rule: every plot line closes). */
const resolves = z.array(challengeId).default([]);

export const caseStudySchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: text,
    /** The title where there's little room (the Home thumbnails). */
    shortTitle: text.optional(),
    /** Short label for cards and the "next case study" link. */
    kicker: text,
    card: z.object({
      /** One plain sentence: what it does or what changed. */
      outcome: text,
      /** The one number the card leads with (or TODO markers asking for it). */
      metric: z.object({ value: text, label: text }),
      visual: visualSchema,
    }),
    hero: z.object({
      /**
       * Book format: context + user benefit + one impact number, in one line
       * under the title, e.g. "Turning a 60-page OM into an underwriting model,
       * from X hours to Y minutes." Optional until each study is interviewed.
       */
      subtitle: text.optional(),
      /** What it does, for whom, and the measured result. */
      summary: text,
    }),
    demo: demoSchema,
    /** Closes the problem section. */
    film: filmSchema.optional(),
    /**
     * Optional "bottom line up front" headings: the section's main point as a
     * sentence. Sections without one fall back to a plain label ("The problem").
     * Only write one when the facts behind it are already on the page.
     */
    headlines: z
      .object({
        problem: text,
        before: text,
        architecture: text,
        result: text,
        impact: text,
        failureModes: text,
        learnings: text,
      })
      .partial()
      .default({}),
    meta: z.object({
      role: text,
      team: text,
      timeline: text,
      stack: z.array(text).min(1),
      builtByMe: z.array(text).min(1),
      links: z.array(linkSchema),
    }),
    problem: z.array(text).min(1),
    /**
     * "How might we…" statements, each with an id. At least one about the
     * user and one about the business once a study is interviewed. Every id
     * must be closed by a decision, result or impact item that `resolves` it,
     * or by an explicit `unsolved` note (enforced below).
     */
    challenges: z
      .array(
        z.object({
          id: challengeId,
          kind: z.enum(["user", "business", "technical"]),
          hmw: text,
        }),
      )
      .default([]),
    /** Challenges that weren't solved, and why. Closes them honestly. */
    unsolved: z
      .array(z.object({ challenge: challengeId, why: text }))
      .default([]),
    /** Empty leaves the section off the page. */
    before: z.array(text),
    /**
     * The build told plainly, 3–5 stages, plus the one real difficulty and how
     * it was resolved. Optional until a study is interviewed.
     */
    process: z
      .object({
        stages: z
          .array(z.object({ title: text, body: text }))
          .min(3)
          .max(5),
        difficulty: z.object({ problem: text, fix: text }),
      })
      .optional(),
    architecture: z.object({
      diagramTitle: text,
      steps: z.array(diagramStepSchema).min(3),
      /** Side paths off the main flow (escalation, human review, retries). */
      sidePaths: z.array(z.object({ from: text, to: text })).default([]),
      decisions: z
        .array(
          z.object({ title: text, choice: text, tradeoff: text, resolves }),
        )
        .min(3)
        .max(5),
    }),
    result: z
      .array(z.object({ caption: text, visual: visualSchema, resolves }))
      .min(1),
    impact: z
      .array(
        z.object({
          label: text,
          value: text,
          note: text.optional(),
          resolves,
        }),
      )
      .min(3),
    failureModes: z
      .array(z.object({ failure: text, detection: text, handling: text }))
      .min(3),
    /** Empty leaves the section off the page. */
    learnings: z.array(text),
  })
  .superRefine((study, ctx) => {
    // The story rule: every challenge maps to an outcome or an honest note,
    // and every reference points at a real challenge.
    const ids = new Set(study.challenges.map((c) => c.id));
    const closed = new Set([
      ...study.architecture.decisions.flatMap((d) => d.resolves),
      ...study.result.flatMap((r) => r.resolves),
      ...study.impact.flatMap((i) => i.resolves),
      ...study.unsolved.map((u) => u.challenge),
    ]);
    for (const c of study.challenges)
      if (!closed.has(c.id))
        ctx.addIssue({
          code: "custom",
          path: ["challenges"],
          message: `challenge "${c.id}" is never resolved (add it to a decision/result/impact "resolves", or to "unsolved")`,
        });
    for (const id of closed)
      if (!ids.has(id))
        ctx.addIssue({
          code: "custom",
          path: ["challenges"],
          message: `"${id}" is referenced but is not a challenge`,
        });
  });

export type CaseStudy = z.infer<typeof caseStudySchema>;
export type Visual = z.infer<typeof visualSchema>;
export type ImageAsset = z.infer<typeof imageSchema>;
export type Demo = z.infer<typeof demoSchema>;
export type Film = z.infer<typeof filmSchema>;

/** The template renders these blocks, in this order, as `data-section`. */
export const SECTION_ORDER = [
  "hero",
  "demo",
  "meta",
  "problem",
  "before",
  "architecture",
  "result",
  "impact",
  "failure-modes",
  "learnings",
] as const;
