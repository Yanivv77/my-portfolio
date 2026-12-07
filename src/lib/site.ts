import { env } from "@/lib/env";
import { assertNoTodos, hasTodo, todo } from "@/lib/todo";

/**
 * Book format for link previews: the title is "Yaniv Bialik · [role],
 * [location]" and the description reuses the Home intro, word for word.
 */
const location = todo(
  "Site → title → your city and country, e.g. “Tel Aviv, Israel”",
);

export const siteConfig = {
  name: "Yaniv Bialik",
  title: `Yaniv Bialik · Full-stack developer${hasTodo(location) ? "" : `, ${location}`}`,
  description:
    "Full-stack developer shipping production SaaS end to end, AI included. Most recently at Siftt (AI underwriting for real estate), before that PlasBit and ZioNet.",
  // The deployed address: set NEXT_PUBLIC_SITE_URL, or on Vercel fall back
  // to the project's production domain, so canonicals, the sitemap and
  // link previews never go out without an absolute URL.
  url:
    env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined),
};

/**
 * Open Graph fields every page shares. Next replaces a parent's `openGraph`
 * with a page's (a shallow merge), so each page spreads these into its own.
 */
export const ogBase = {
  type: "website",
  locale: "en_US",
  siteName: siteConfig.name,
} as const;

assertNoTodos("src/lib/site.ts", { ...siteConfig, location });
