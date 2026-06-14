import { env } from "@/lib/env";

export const siteConfig = {
  name: "Yaniv",
  role: "Systems Engineer",
  // The thesis, stated plainly. Every other choice traces back to this.
  description:
    "I build the load-bearing parts of systems — sync engines, schedulers, query layers. The substrate that has to be correct and fast. The system is the statement.",
  email: "yaniv@example.com",
  url: env.NEXT_PUBLIC_SITE_URL,
  social: {
    github: "https://github.com/",
    x: "https://x.com/",
  },
} as const;
