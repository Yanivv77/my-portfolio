import { todo } from "@/lib/todo";

/**
 * Source: the ai-customer-support README and eval code, plus the resume.
 * The demo is the project's own film: scripted emails, then the dashboard on
 * sample data (invented customers).
 */
export const support = {
  slug: "ai-customer-support",
  title: "AI Customer Support",
  kicker: "Email agents that know when to hand off",
  card: {
    outcome:
      "Answers only from the shop’s knowledge base and hands anything risky to a person; 23 golden emails gate every prompt change.",
    metric: { value: "≈ 1 min", label: "to reply to a customer email" },
    visual: {
      src: "/media/work/support/poster-v2.png",
      width: 1920,
      height: 1080,
      alt: "The AI answered 43 of 47 emails, drawn as 43 blue cells and 4 orange ones, above an e-bike by the sea at dusk",
    },
  },
  hero: {
    // Every fact here is already on the page (≈ 1 min, EN/HE, hand-off).
    subtitle:
      "Answering an e-bike shop’s customer emails from its own knowledge base, in English or Hebrew, in about a minute, with anything risky handed to a person.",
    summary: `AI agents answer an e-bike shop’s customer emails from its own knowledge base, in English or Hebrew, in about a minute, and hand anything risky to a person with a suggested next step. ${todo("AI Customer Support → hero → measured result: golden-set pass rate and/or share of emails answered without a person")}`,
  },
  headlines: {
    problem: "Reply in a minute, and never guess on a risky question",
    architecture: "The model proposes, Python decides",
    result: "Every decision is logged with the knowledge it used",
    failureModes: "Anything risky goes to a person",
  },
  demo: {
    status: "ready",
    mp4: "/media/work/support/demo-v2.mp4",
    poster: {
      src: "/media/work/support/poster-v2.png",
      width: 1920,
      height: 1080,
      alt: "The AI answered 43 of 47 emails, drawn as 43 blue cells and 4 orange ones, above an e-bike by the sea at dusk",
    },
    durationSec: 23,
    note: "The emails are scripted, and the dashboard runs on sample data: invented customers, not production figures.",
    transcript: [
      "An e-bike by the sea at dusk. “The shop is closed. Support is open.”",
      "At 21:47 Noa asks which size of the Carmel C1 to pick at 172 cm. The AI reads the email, checks the safety rules and looks up the frame sizes.",
      "The reply arrives 9 seconds later: “Size M. It fits riders from 165 to 179 cm.” The bike’s headlight comes on.",
      "At 23:12 Amir writes that his battery is swollen and very hot. The battery safety rule catches it. He is told to stop using and charging it, and the email is handed to a person.",
      "“The AI answered 43 of 47 emails.” One cell lights up for each email: 43 blue, and 4 orange for the ones that went to a person.",
      "The photo shrinks into the banner of the real dashboard, and its charts fill in. The figures are sample data.",
    ],
  },
  film: {
    title: "A hot battery at ten at night",
    body: "The shop is closed and a customer’s battery is swollen and hot. The AI replies with a fixed warning to stop using it, then hands the email to a person. A routine question about frame size gets a direct answer.",
    mp4: "/media/work/support/film-he.mp4",
    poster: {
      src: "/media/work/support/film-he-poster.jpg",
      width: 720,
      height: 1280,
      alt: "A presenter in an office, under the Hebrew title “22:00. Who answers the customer?”",
    },
    subtitles: "/media/work/support/film-he.en.vtt",
    note: "20 seconds, in Hebrew with English subtitles. The shop’s emails are sample data.",
    transcript: [
      "A presenter: “It’s ten at night, you’ve closed the shop, and suddenly, an email from a customer: his battery is boiling hot! Okay, so who answers him now?”",
      "The email goes into the project’s live demo, and the battery safety rule lights up. “It caught that this is dangerous.”",
      "The holding reply tells the customer to stop using and charging the battery. The result reads “The AI would hand this to a person.”",
      "“And if it’s just an ordinary question?” Noa, 183 cm tall, asks which size of the Carmel C1 fits. The AI replies on its own: size L.",
    ],
  },
  meta: {
    role: "Built the AI email pipeline and the back-office app",
    team: "Solo",
    timeline: "Nov 2026, one week",
    stack: [
      "Python 3.13",
      "FastAPI",
      "Pydantic AI",
      "Claude (Haiku + Sonnet)",
      "Gmail API",
      "Supabase Postgres",
      "React 19",
      "TypeScript",
      "TanStack Query",
      "Docker",
    ],
    builtByMe: [
      "The AI email pipeline (Gmail in, English or Hebrew out, risky mail escalated).",
      "The back-office app, the golden-email evals and the Docker deployment.",
    ],
    links: [
      {
        label: "Live demo",
        href: "https://ebikes-support-demo.vercel.app",
      },
      {
        label: "Source",
        href: "https://github.com/Yanivv77/ai-customer-support",
      },
    ],
  },
  problem: [
    "A small shop gets the same customer questions by email again and again. Fast answers are easy to automate, but a swollen battery, a refund, an angry customer or a question with no written answer must never get a confident guess.",
  ],
  challenges: [
    {
      id: "speed",
      kind: "user",
      hmw: "How might we answer customers’ repeat questions in about a minute, in their own language?",
    },
    {
      id: "safety",
      kind: "user",
      hmw: "How might we make sure a swollen battery, a refund or an angry customer never gets a confident guess?",
    },
    {
      id: "regressions",
      kind: "technical",
      hmw: "How might we change a prompt without breaking answers that used to work?",
    },
    {
      id: "business",
      kind: "business",
      hmw: `How might we ${todo("AI Customer Support → challenge → the business goal in plain words, e.g. “let a small shop cover support email without a dedicated hire”")}?`,
    },
  ],
  process: {
    stages: [
      {
        title: "The pipeline",
        body: "A poller claims each Gmail message once; Haiku triages it; Sonnet writes replies only for the safe ones.",
      },
      {
        title: "Python decides",
        body: "The model fills a typed form; plain Python rules make the final call.",
      },
      {
        title: "The back office",
        body: "A React app to review AI decisions, reply to tickets and edit the knowledge base.",
      },
      {
        title: "A gate on prompts",
        body: "23 hand-written emails in English and Hebrew must pass before a prompt change ships.",
      },
    ],
    difficulty: {
      problem: todo(
        "AI Customer Support → process → one thing that didn’t work the first time",
      ),
      fix: todo("AI Customer Support → process → what you changed"),
    },
  },
  before: [
    todo(
      "AI Customer Support → before → how the shop (or a shop like it) handled support email before: who answered, how long it took",
    ),
  ],
  architecture: {
    diagramTitle: "From a customer’s email to a sent reply, in six steps",
    steps: [
      {
        label: "Customer email",
        detail: "Arrives in the shop’s Gmail",
        kind: "input",
      },
      {
        label: "Poller",
        detail: "Checks Gmail every 30 seconds and claims each message once",
        kind: "code",
      },
      {
        label: "Classifier",
        detail: "Claude Haiku triages: topic, language, safety",
        kind: "model",
      },
      {
        label: "Agent",
        detail:
          "Claude Sonnet writes a reply using tool calls into the knowledge base",
        kind: "model",
      },
      {
        label: "Python rules",
        detail: "Make the final call from the agent’s typed answer",
        kind: "code",
      },
      {
        label: "Reply sent",
        detail:
          "Threaded reply; every decision is logged to Postgres and shown in the dashboard",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Classifier",
        to: "Safety, refund, angry or unknown: a person, with a suggested next step",
      },
      {
        from: "Python rules",
        to: "Missing info or a promise in the reply: a person",
      },
    ],
    decisions: [
      {
        title: "Python makes the final call",
        choice:
          "The AI fills in a typed Pydantic form (topic, language, is this a safety issue, does the knowledge base answer it, does my reply promise anything). Plain Python makes the final call.",
        tradeoff:
          "The rules are kept by hand and some answerable emails get escalated, but the rules that can’t bend don’t depend on a prompt.",
        resolves: ["safety"],
      },
      {
        title: "Two models: one to triage, one to write",
        choice:
          "Claude Haiku classifies every email; Claude Sonnet only writes replies for the safe ones.",
        tradeoff: `Two calls per answered email, but the cheap model screens everything first. ${todo("AI Customer Support → architecture → cost per email for each path")}`,
      },
      {
        title: "Answer only from the knowledge base",
        choice:
          "The agent can only answer from the shop’s knowledge base. Questions it can’t answer are grouped on a Knowledge gaps page.",
        tradeoff:
          "More escalations until the knowledge base fills up, in exchange for never guessing.",
      },
      {
        title: "Fixed text where it matters",
        choice:
          "A battery safety message is fixed text and is never written by the model.",
        tradeoff:
          "Less natural wording in exchange for zero variance on the most dangerous topic.",
        resolves: ["safety"],
      },
      {
        title: "A golden set gates prompt changes",
        choice:
          "23 hand-written emails in English and Hebrew, scored with pydantic-evals on section, action and reply language.",
        tradeoff:
          "The set is small and grows by hand, but a prompt change that breaks it is caught before it ships.",
        resolves: ["regressions"],
      },
    ],
  },
  result: [
    {
      caption:
        "The knowledge base the agents answer from, editable by the team",
      visual: {
        src: "/media/work/support/knowledge-base.png",
        width: 2880,
        height: 1620,
        alt: "The knowledge base editor: entries grouped by topic on the left, and the entry “Battery not holding charge” open for editing",
      },
    },
    {
      caption:
        "Activity: every decision, with the knowledge-base entry behind it (sample data)",
      visual: {
        src: "/media/work/support/activity-v2.png",
        width: 2880,
        height: 1620,
        alt: "Activity log with one email opened: the reason for the answer and the reply the customer got, above a list of answered and skipped emails",
      },
    },
    {
      caption:
        "Overview of what the AI handled and what it passed to a person (sample data)",
      visual: {
        src: "/media/work/support/overview-v2.png",
        width: 2880,
        height: 1620,
        alt: "Overview: “The AI answered 43 of 47 emails” over a photo of an e-bike at dusk, four figures, emails per day split by AI and person, and what customers ask about. All sample data",
      },
    },
    {
      caption:
        "Tickets waiting for a person, next to the AI’s holding reply (sample data)",
      visual: {
        src: "/media/work/support/tickets-v2.png",
        width: 2880,
        height: 1620,
        alt: "Ticket view: a customer asks about a child seat, the AI sent a holding reply and marked it as needing a person",
      },
    },
  ],
  impact: [
    {
      label: "Time to reply",
      value: "≈ 1 min",
      note: "Gmail is polled every 30 seconds",
      resolves: ["speed"],
    },
    {
      label: "Golden eval set",
      value: "23 emails",
      note: "English and Hebrew, hand-written",
    },
    {
      label: "Golden-set pass rate",
      value: todo(
        "AI Customer Support → impact → latest eval pass rate (section / action / language)",
      ),
    },
    {
      label: "Cost per email",
      value: todo(
        "AI Customer Support → impact → average model cost per handled email",
      ),
    },
    {
      label: "Usage",
      value: todo(
        "AI Customer Support → impact → emails handled in production, or say it’s a demo deployment",
      ),
      resolves: ["business"],
    },
  ],
  failureModes: [
    {
      failure:
        "A risky email (safety, refund, anger, legal) gets treated as routine.",
      detection:
        "Haiku classifies every email first, and attachments, legal questions and prompt-injection attempts always escalate.",
      handling:
        "The customer gets a short holding reply and a person gets the email with a suggested next step.",
    },
    {
      failure: "The reply promises a refund, a shipment or a date.",
      detection:
        "The agent’s typed output must declare whether the reply promises anything.",
      handling: "Python routes any promise to a person instead of sending it.",
    },
    {
      failure: "Someone tries to give the AI new instructions inside an email.",
      detection: "Prompt-injection attempts are flagged during classification.",
      handling:
        "Always escalated; the agent never mentions its internal tools.",
    },
    {
      failure: "A crash or restart replies to the same email twice.",
      detection:
        "Every Gmail message is claimed once in Postgres (unique on its id).",
      handling: "A second claim fails, so no email gets two replies.",
    },
    {
      failure: "A prompt change makes answers worse.",
      detection:
        "The 23-email golden set checks section, action and reply language.",
      handling: todo(
        "AI Customer Support → failure-modes → is the eval run in CI or by hand before deploy?",
      ),
    },
  ],
  learnings: [
    todo(
      "AI Customer Support → learnings → 2–3 things you learned about putting an LLM in front of customers",
    ),
  ],
};
