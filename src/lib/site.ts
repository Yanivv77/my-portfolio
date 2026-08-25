import { env } from "@/lib/env";
import { assertNoTodos, todo } from "@/lib/todo";

/**
 * Book format for link previews: the title is "Yaniv Bialik — [role],
 * [location]" and the description reuses the Home intro, word for word.
 */
export const siteConfig = {
  name: "Yaniv Bialik",
  title: `Yaniv Bialik — AI engineer, ${todo("Site → title → your city and country, e.g. “Tel Aviv, Israel”")}`,
  description:
    "I build production AI agents and LLM pipelines. Most recently at Siftt, AI underwriting for commercial real estate. Before that, PlasBit and ZioNet.",
  url: env.NEXT_PUBLIC_SITE_URL,
};

assertNoTodos("src/lib/site.ts", siteConfig);
