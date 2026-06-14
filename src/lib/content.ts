import "server-only";

/**
 * Real content for Yaniv Bialik's portfolio. Identity and projects are pulled
 * from his GitHub (github.com/Yanivv77); copy is written plainly, in first
 * person, for recruiters. Project links point at live demos and source.
 */

export const subject = {
  name: "Yaniv Bialik",
  role: "Frontend & full-stack developer",
  // The one-line thesis the whole site answers to.
  thesis: "I build full-stack web apps, and add AI where it actually helps.",
  email: "yanivv77@gmail.com",
  kicker: "React · Next.js · Node.js · Python · AI",
  bio: [
    "I'm a developer who likes building the whole thing: the React and Next.js front end, the Node.js API behind it, and the database underneath. Mostly TypeScript, with Python when a script or automation calls for it.",
    "Most of my recent projects have an AI piece. I've built a form generator, a text-to-podcast tool, and a chat assistant that answers from a site's own content, all built with AI. I try to make those features genuinely useful instead of leaving them as demos.",
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/Yanivv77" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/yanivv77/" },
    { label: "Email", href: "mailto:yanivv77@gmail.com" },
  ],
} as const;

export type Project = {
  slug: string;
  name: string;
  year: string;
  role: string;
  domain: string;
  stack: string[];
  summary: string;
  // A short, honest highlight (not a made-up benchmark).
  metric: string;
  repo: string;
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "podniv",
    name: "PodNiv",
    year: "2024",
    role: "Solo project",
    domain: "AI audio",
    stack: ["Next.js", "TypeScript", "AI"],
    summary:
      "A small SaaS that turns written text into a narrated podcast. You paste a script, pick a voice, and it returns audio generated with AI text-to-speech.",
    metric: "Text in, narrated audio out",
    repo: "https://github.com/Yanivv77/PodNiv",
    live: "https://pod-niv.vercel.app",
  },
  {
    slug: "formcraftai",
    name: "FormCraftAI",
    year: "2024",
    role: "Solo project",
    domain: "AI forms",
    stack: ["Next.js", "TypeScript", "AI"],
    summary:
      "Describe the form you need in plain language and it builds one for you, fields and validation included. The point is to skip the tedious part of standing up a new form.",
    metric: "Forms built from a prompt",
    repo: "https://github.com/Yanivv77/FormCraftAI",
    live: "https://form-craft-ai-sooty.vercel.app",
  },
  {
    slug: "webtalk",
    name: "WebTalk",
    year: "2024",
    role: "Solo project",
    domain: "AI chat",
    stack: ["Next.js", "TypeScript", "AI"],
    summary:
      "A chat assistant that answers questions from a website's own content, so the replies stay grounded in the real pages instead of guessing.",
    metric: "Answers grounded in page content",
    repo: "https://github.com/Yanivv77/WebTalk",
  },
  {
    slug: "quicksite",
    name: "QuickSite",
    year: "2024",
    role: "Solo project",
    domain: "E-commerce",
    stack: ["Next.js", "TypeScript", "Vercel"],
    summary:
      "A storefront built on the Next.js App Router, put together to keep pages quick and the checkout flow simple. Deployed and running on Vercel.",
    metric: "Fast Next.js storefront",
    repo: "https://github.com/Yanivv77/QuickSite",
    live: "https://quickbooks-tau.vercel.app",
  },
];
