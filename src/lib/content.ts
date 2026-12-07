import "server-only";

import { z } from "zod";

import { assertNoTodos, todo } from "@/lib/todo";

/**
 * Site-wide copy. Facts come from Yaniv's resume, his project READMEs and the
 * portfolio brief. Anything not in those sources is a TODO.
 */

const text = z.string().trim().min(1);

const contentSchema = z.object({
  subject: z.object({
    name: text,
    role: text,
    /** Hero fact strip: years and kind of experience, and the core stack. */
    experience: text,
    stack: z.array(text).min(1).max(5),
    positioning: text,
    /** The words of the positioning line set in the accent (must appear in it). */
    positioningEmphasis: text,
    current: text,
    email: z.email(),
    /** The CV, served from public/ (downloaded as a PDF). */
    resume: z.string().startsWith("/").endsWith(".pdf"),
    socials: z.array(z.object({ label: text, href: z.url() })).min(1),
  }),
  otherWork: z
    .array(
      z.object({
        name: text,
        year: text,
        line: text,
        href: z.url(),
        hrefLabel: text,
      }),
    )
    .min(1),
  about: z.object({
    intro: z.array(text).min(1),
    principles: z.array(z.object({ title: text, body: text })).min(1),
    experience: z
      .array(
        z.object({
          company: text,
          role: text,
          period: text,
          /** What the company does, in one line. */
          context: text,
          /** What I did there, from the CV. */
          highlights: z.array(text).min(1),
        }),
      )
      .min(1),
    /** The CV's project, listed first among the projects. */
    project: z.object({
      name: text,
      year: text,
      line: text,
      links: z.array(z.object({ label: text, href: text })).min(1),
    }),
    /** The CV's skills, by group. */
    skills: z
      .array(z.object({ group: text, items: z.array(text).min(1) }))
      .min(1),
    education: z.array(z.object({ name: text, school: text, period: text })),
    interests: z.array(text).min(1),
  }),
});

const raw = {
  subject: {
    name: "Yaniv Bialik",
    role: "AI engineer",
    // From about.intro ("3+ years shipping SaaS across the frontend, the
    // backend and the AI in between") and the stack in the home JSON-LD.
    experience: "3+ years, full-stack",
    stack: ["TypeScript", "Python", "React", "Next.js"],
    positioning: "I build production AI agents and LLM pipelines",
    positioningEmphasis: "AI agents",
    // Book format: "Currently at X, previously Y." Facts from the resume.
    current:
      "Most recently at Siftt, AI underwriting for commercial real estate. Before that, PlasBit and ZioNet.",
    email: "yanivv77@gmail.com",
    resume: "/Yaniv_Bialik_Resume.pdf",
    socials: [
      { label: "GitHub", href: "https://github.com/Yanivv77" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/yanivv77/" },
    ],
  },
  otherWork: [
    {
      name: "Israeli Real-Estate Valuation",
      year: "2026",
      line: "Sale price and rent estimates from government data. Code does the numbers; Gemini only writes the explanation.",
      href: "https://israeli-rental-property-pricing-pre.vercel.app",
      hrefLabel: "Live",
    },
    {
      name: "Form Craft AI",
      year: "2026",
      line: "Builds forms from a plain-language prompt. Runs on Cloudflare Workers, with rate limits and a daily spending cap on the AI endpoint.",
      href: "https://form-craft-ai.yanivv77.workers.dev",
      hrefLabel: "Live",
    },
    {
      name: "Hebrew Shorts Generator",
      // GitHub: repo created 2026-05-22; line from its README description.
      year: "2026",
      line: "Turns a concept into Hebrew scripts, voiceovers and video for TikTok, Reels and Shorts. Its RTL engine fixes reversed text and punctuation.",
      href: "https://github.com/Yanivv77/hebrew-shorts-generator",
      hrefLabel: "Code",
    },
    {
      name: "Marginalia",
      // GitHub: repo created 2026-11-18.
      year: "2026",
      line: "Self-hosted library that summarises PDF and EPUB books chapter by chapter, offline (TextRank and embeddings), with an optional Claude rewrite.",
      href: "https://github.com/Yanivv77/marginalia",
      hrefLabel: "Code",
    },
  ],
  about: {
    // The portrait (public/media/me/portrait.jpg) is rendered by the shared
    // <Portrait /> on Home and About.
    intro: [
      "I’m a full-stack engineer who builds AI for production: document extraction, LLM pipelines and browser agents. I’ve shipped SaaS for 3+ years, across the frontend, the backend and the AI.",
      "Most of that time has been in real-estate tech. At Siftt.Ai I took an AI underwriting platform for commercial real estate from its first investor demo to a product clients use.",
    ],
    principles: [
      {
        title: "The model proposes, code decides",
        body: "Models read, classify and write. Plain code makes the decisions that can’t bend: the numbers, the safety rules, what gets sent.",
      },
      {
        title: "Validate every boundary",
        body: "Model output goes through a schema (Zod or Pydantic) before anything else uses it. A malformed answer fails loudly.",
      },
      {
        title: "Plan for wrong answers",
        body: "Every agent I build has a set path for when it’s wrong: a hand-off to a person, an escalation, or a clear “couldn’t do this” state.",
      },
      {
        title: "Evals before prompt changes",
        body: "A small golden set that runs before a prompt change ships beats a large one nobody runs.",
      },
    ],
    experience: [
      {
        company: "Siftt.Ai",
        role: "Full Stack Developer",
        period: "Mar 2025 to Aug 2026",
        context:
          "AI-native commercial real estate platform, from early demos to client-facing product flows.",
        highlights: [
          "Built the first working demo used in investor and stakeholder meetings, then carried it into production.",
          "Delivered full-stack features end to end: API integration, validation, state management, UI and testing.",
          "Built an internal AI validation system using AI agents for self-checking and prompt improvement.",
          "Built the frontend platform and landing page with React, Next.js and TypeScript.",
          "Turned direct client feedback into shipped product improvements with simple user flows.",
        ],
      },
      {
        company: "PlasBit",
        role: "Frontend Developer",
        period: "Jan 2024 to Mar 2025",
        context:
          "Crypto payment platform: frontend feature delivery, refactoring, bug fixing and release support.",
        highlights: [
          "Shipped new UI features and reusable components for customer-facing product flows.",
          "Refactored frontend code to make screens easier to maintain, extend and debug.",
          "Fixed production bugs and UI edge cases on fast release cycles with product and QA.",
        ],
      },
      {
        company: "ZioNet",
        role: "Full Stack Developer",
        period: "Jun 2022 to Nov 2023",
        context:
          "Software house: full-stack work on client projects across web applications and backend services.",
        highlights: [
          "Developed Python backend services and APIs for application logic and data flow.",
          "Built responsive React interfaces for real-time web product flows.",
          "Worked across frontend, backend and QA automation on multiple client projects.",
        ],
      },
    ],
    project: {
      name: "AI Customer Support",
      year: "2026",
      line: "AI agents read customer emails and auto-reply from a knowledge base, with a React back office. I built the email pipeline (Gmail in, English or Hebrew out, risky email escalated) and the back office to review AI decisions, reply to tickets and edit the knowledge base.",
      links: [
        { label: "Case study", href: "/work/ai-customer-support" },
        {
          label: "Code",
          href: "https://github.com/Yanivv77/ai-customer-support",
        },
      ],
    },
    // The CV's groups; AI also names what the projects on this site use
    // (the support agent's stack, the valuation and Marginalia lines).
    skills: [
      {
        group: "AI",
        items: [
          "Claude API",
          "Gemini",
          "Pydantic AI",
          "Evals with golden sets",
          "Embeddings",
          "Prompt engineering",
          "AI workflow automation",
          "Claude Code",
          "Cursor",
        ],
      },
      {
        group: "Backend",
        items: [
          "Node.js",
          "Python",
          "FastAPI",
          "REST APIs",
          "MongoDB",
          "PostgreSQL",
        ],
      },
      {
        group: "Frontend",
        items: [
          "React",
          "Next.js",
          "TypeScript",
          "JavaScript",
          "Tailwind CSS",
          "TanStack Query",
          "Zustand",
        ],
      },
      {
        group: "Cloud and tools",
        items: [
          "Docker",
          "AWS",
          "Google Cloud",
          "CI/CD",
          "Git",
          "Sentry",
          "PostHog",
        ],
      },
    ],
    // Newest first, like the experience above it.
    education: [
      {
        name: "AI Strategy & Automation Course",
        school: "Horizon Labs",
        period: "2025",
      },
      {
        name: "Full-Stack & Cloud Technologies Course",
        school: "ZioNet",
        period: "2021 to 2022",
      },
      {
        name: "B.Sc. in Information Systems",
        school: "The Max Stern Yezreel Valley College",
        period: "2017 to 2020",
      },
    ],
    interests: [
      todo("About → interests → 2–4 things you do or care about outside work"),
    ],
  },
};

const parsed = contentSchema.safeParse(raw);
if (!parsed.success) {
  throw new Error(
    `Site content failed validation:\n${z.prettifyError(parsed.error)}`,
  );
}

export const { subject, otherWork, about } = parsed.data;

assertNoTodos("Site content", parsed.data);
