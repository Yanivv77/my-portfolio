import { env } from "@/lib/env";
import { assertNoTodos, hasTodo, todo } from "@/lib/todo";

/**
 * Book format for link previews: the title is "Yaniv Bialik — [role],
 * [location]" and the description reuses the Home intro, word for word.
 */
const location = todo(
  "Site → title → your city and country, e.g. “Tel Aviv, Israel”",
);

export const siteConfig = {
  name: "Yaniv Bialik",
  title: `Yaniv Bialik — AI engineer${hasTodo(location) ? "" : `, ${location}`}`,
  description:
    "I build production AI agents and LLM pipelines. Most recently at Siftt, AI underwriting for commercial real estate. Before that, PlasBit and ZioNet.",
  url: env.NEXT_PUBLIC_SITE_URL,
};

assertNoTodos("src/lib/site.ts", { ...siteConfig, location });
