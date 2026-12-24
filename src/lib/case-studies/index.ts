import "server-only";

import { z } from "zod";

import { assertNoTodos } from "@/lib/todo";
import { formCraftAi } from "./form-craft-ai";
import { caseStudySchema, type CaseStudy } from "./schema";
import { support } from "./support";
import { valuation } from "./valuation";

/**
 * Ordered by relevance, then strength, then recency. Parsed at module load:
 * a schema violation or an explicitly disallowed TODO fails the build.
 *
 * IdeaRank (`./idearank`) is hidden for now and listed in Other work instead.
 * To bring it back, add it here, remove it from `otherWork` in
 * `src/lib/content.ts` and undo its redirects in `next.config.ts`.
 */
const parsed = z
  .array(caseStudySchema)
  .superRefine((list, ctx) => {
    const seen = new Set<string>();
    for (const s of list) {
      if (seen.has(s.slug)) {
        ctx.addIssue({ code: "custom", message: `duplicate slug ${s.slug}` });
      }
      seen.add(s.slug);
    }
  })
  .safeParse([valuation, support, formCraftAi]);

if (!parsed.success) {
  throw new Error(
    `Case study content failed validation:\n${z.prettifyError(parsed.error)}`,
  );
}

export const caseStudies: readonly CaseStudy[] = parsed.data;

assertNoTodos("Case studies", caseStudies);

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((s) => s.slug === slug);
}

export function getNextCaseStudy(slug: string): CaseStudy {
  const i = caseStudies.findIndex((s) => s.slug === slug);
  return caseStudies[(i + 1) % caseStudies.length]!;
}

export type { CaseStudy } from "./schema";
