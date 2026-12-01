import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
});

// NEXT_PUBLIC_ vars are inlined at build time, so each one must be referenced
// as a literal `process.env.NEXT_PUBLIC_*` expression — no dynamic lookups.
const parsed = envSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${JSON.stringify(z.flattenError(parsed.error).fieldErrors, null, 2)}\n` +
      "If set, NEXT_PUBLIC_SITE_URL must be a valid URL.",
  );
}

export const env = parsed.data;
