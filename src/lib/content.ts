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
      .array(z.object({ company: text, role: text, period: text, line: text }))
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
        line: "AI underwriting for commercial real estate. Built the first working demo, took it to production, and built an internal AI validation system.",
      },
      {
        company: "PlasBit",
        role: "Frontend Developer",
        period: "Jan 2024 to Mar 2025",
        line: "Crypto payments. Shipped UI features and reusable components, refactored code and fixed production bugs on fast release cycles.",
      },
      {
        company: "ZioNet",
        role: "Full Stack Developer",
        period: "Jun 2022 to Nov 2023",
        line: "Software house. Python services and APIs, React interfaces and QA automation for client projects.",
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
