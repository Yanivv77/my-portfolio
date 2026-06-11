import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
});

// NEXT_PUBLIC_ vars are inlined at build time, so each one must be referenced
// as a literal `process.env.NEXT_PUBLIC_*` expression — no dynamic lookups.
const parsed = envSchema.safeParse({
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : undefined),
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${JSON.stringify(z.flattenError(parsed.error).fieldErrors, null, 2)}\n` +
      "Set NEXT_PUBLIC_SITE_URL to the production domain (e.g. https://example.com).",
  );
}

export const env = parsed.data;
