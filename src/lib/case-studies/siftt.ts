import { todo } from "@/lib/todo";

/**
 * Sources: Yaniv's resume (Yaniv_Bialik_Resume.pdf, the source of truth:
 * Siftt.Ai, Full Stack Developer, Mar 2025 – Aug 2026) and the portfolio
 * brief's seed facts. Everything else is a TODO. Visuals must use synthetic
 * deals only — no real client data, names or addresses.
 */
export const siftt = {
  slug: "siftt",
  title: "Siftt",
  kicker: "AI underwriting for commercial real estate",
  card: {
    outcome:
      "Took it from the first investor demo to a production product. Every number shows its source, and a person signs off before it reaches the workbook.",
    // From the summary: three deal documents in, one workbook out. Swap for
    // a measured number (e.g. hours saved per deal) once it's shareable.
    metric: {
      value: "3 → 1",
      label: "deal documents into one underwriting workbook",
    },
    visual: {
      todo: todo(
        "Siftt → key visual → the data-mapping review on a synthetic deal: extracted values beside their source in the document, a person confirming them (16:10 still, ≥ 2560 px wide)",
      ),
      aspect: "16/10",
    },
  },
  hero: {
    // Interview block 1 (title + subtitle): drafted with placeholders until
    // the real before/after numbers are confirmed shareable.
    subtitle: `Turning a deal’s offering memo, rent roll and T12 into an underwriting workbook, from ${todo("Siftt → subtitle → time per deal before Siftt, e.g. “6 hours”")} to ${todo("Siftt → subtitle → time per deal with Siftt, e.g. “25 minutes”")} for ${todo("Siftt → subtitle → who: acquisitions analysts? lenders?")}.`,
    summary: `Siftt reads a deal’s offering memorandum, rent roll and T12 and turns them into an underwriting workbook for commercial real estate teams. ${todo("Siftt → hero → the measured result, e.g. time per deal before vs. after")}`,
  },
  headlines: {
    problem:
      "Every deal arrives as three documents, and every number in them has to reach an underwriting model",
    before:
      "A 0→1 build: from the first investor demo to a product clients use",
    architecture:
      "Every number shows its source, and a person signs off before it reaches the workbook",
    failureModes:
      "Extraction can be wrong, so a person checks the mapping first",
  },
  demo: {
    status: "todo",
    todo: todo(
      "Siftt → key visual → 15–30 s muted loop on a synthetic deal: upload docs → mapping review → Excel export (MP4 + WebM, ≤ 3 MB each; poster = the mapping-review frame)",
    ),
    aspect: "16/9",
  },
  meta: {
    role: "Full Stack Developer",
    team: todo(
      "Siftt → meta → team size and roles (founders, other engineers, design?)",
    ),
    timeline: "Mar 2025 to Aug 2026",
    // Resume-confirmed (frontend platform + landing page). Backend and AI
    // stack still to confirm.
    stack: ["React", "Next.js", "TypeScript"],
    builtByMe: [
      "The first working demo, used in investor and stakeholder meetings, which I then carried into production.",
      "An internal AI validation system that uses AI agents to check their own output and improve prompts.",
      "The frontend platform and the landing page (React, Next.js, TypeScript).",
      "Full-stack features end to end: API integration, validation, state management, UI and tests.",
      "Shipped product changes from direct client feedback, kept to simple user flows.",
      todo(
        "Siftt → meta → which parts of the extraction and data-mapping pipeline you built yourself, and which others owned",
      ),
    ],
    links: [
      {
        label: "Live product",
        href: todo("Siftt → meta → public product URL, if it can be linked"),
      },
    ],
  },
  problem: [
    "Underwriting a deal starts with three documents: the offering memorandum, the rent roll and the T12. The numbers in them have to end up in an underwriting model before anyone can judge the deal.",
    todo(
      "Siftt → problem → who the users are (acquisitions analysts? lenders?) and what made this painful for them",
    ),
  ],
  // Interview block 4. Drafted from what the page already establishes
  // (three documents → a model; source transparency; human sign-off). The
  // business goal is a placeholder until Yaniv confirms it.
  challenges: [
    {
      id: "retyping",
      kind: "user",
      hmw: `How might we get the numbers from a deal’s offering memo, rent roll and T12 into the underwriting model ${todo("Siftt → challenge → the old pain in plain words, e.g. “without an analyst retyping them for hours”")}?`,
    },
    {
      id: "trust",
      kind: "user",
      hmw: "How might we let an analyst trust a number the AI pulled out of a document?",
    },
    {
      id: "business",
      kind: "business",
      hmw: `How might we ${todo("Siftt → challenge → the business goal in plain words, e.g. “screen more deals each week with the same team”")}?`,
    },
  ],
  // Interview block 5: status quo. 0→1 per the resume ("from early demos to
  // client-facing product flows").
  before: [
    "There was no product yet. I built the first working demo for investor and stakeholder meetings, then carried it into production.",
    todo(
      "Siftt → before → how analysts did this without Siftt, in one or two sentences (manual entry into Excel? how long per deal? where errors crept in?)",
    ),
  ],
  // Interview block 6: process, from the resume, told plainly.
  process: {
    stages: [
      {
        title: "Demo first",
        body: "A working demo for investor and stakeholder meetings, before any production code.",
      },
      {
        title: "Into production",
        body: "I carried the demo into the product and built the frontend platform and landing page in React, Next.js and TypeScript.",
      },
      {
        title: "Features end to end",
        body: "API integration, validation, state management, UI and tests, one feature at a time.",
      },
      {
        title: "Agents that check agents",
        body: "An internal system where AI agents check extraction output and propose prompt fixes.",
      },
      {
        title: "Client feedback in, fixes out",
        body: "Direct client feedback became shipped improvements, kept to simple flows.",
      },
    ],
    difficulty: {
      problem: todo(
        "Siftt → process → one thing that didn’t work the first time (where the LLM failed, or the first approach broke)",
      ),
      fix: todo(
        "Siftt → process → what you changed, and how you knew it worked",
      ),
    },
  },
  architecture: {
    diagramTitle: "From deal documents to an underwriting workbook",
    steps: [
      {
        label: "Deal documents",
        detail: "Offering memorandum, rent roll, T12",
        kind: "input",
      },
      {
        label: "Parsing and extraction",
        detail: `${todo("Siftt → architecture → backend language (brief says Python; resume doesn’t say)")} ${todo("Siftt → architecture → model(s) or document tools used for extraction")}`,
        kind: "model",
      },
      {
        label: "Data-mapping layer",
        detail:
          "Maps extracted values onto the underwriting model and shows where each value came from",
        kind: "code",
      },
      {
        label: "Human validation",
        detail: "A person reviews and confirms the mapping before it is used",
        kind: "human",
      },
      {
        label: "Underwriting Excel",
        detail: "Workbook output, including the raw P&L and the rent roll",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Parsing and extraction",
        to: "AI validation agents check the output and feed prompt improvements back",
      },
    ],
    decisions: [
      {
        title: "Model choice",
        choice: todo(
          "Siftt → architecture → which model(s) and why (accuracy on tables vs. cost vs. latency)",
        ),
        tradeoff: todo("Siftt → architecture → what that choice cost you"),
      },
      {
        title: "Every number shows its source",
        choice:
          "The data-mapping layer shows where each number came from before it goes into the model.",
        resolves: ["trust"],
        tradeoff: `More UI to build and more for users to look at, in exchange for numbers they can check. ${todo("Siftt → architecture → confirm or correct this trade-off")}`,
      },
      {
        title: "A person signs off",
        choice:
          "Human validation sits between extraction and the final workbook.",
        resolves: ["trust"],
        tradeoff: `Each deal costs some reviewer time, so nothing reaches the underwriting model unchecked. ${todo("Siftt → architecture → confirm or correct this trade-off")}`,
      },
      {
        title: "Agents that check the agents",
        choice:
          "An internal validation system uses AI agents to check output and improve prompts.",
        tradeoff: `Extra model calls per run, in exchange for catching regressions before users do. ${todo("Siftt → architecture → confirm, and say how prompt changes are gated")}`,
      },
      {
        title: "Excel as the output",
        choice:
          "The result is an underwriting workbook with the raw P&L and rent roll, not only an in-app view.",
        tradeoff: todo(
          "Siftt → architecture → why Excel, and what it cost (formatting work? versioning?)",
        ),
      },
    ],
  },
  result: [
    {
      caption: "Underwriting Excel output with the raw P&L and rent roll",
      resolves: ["retyping"],
      visual: {
        todo: todo(
          "Siftt → result → screenshot of the Excel output (synthetic deal)",
        ),
        aspect: "16/10",
      },
    },
    {
      caption: "Data mapping with source transparency and human validation",
      visual: {
        todo: todo(
          "Siftt → result → screenshot of the mapping review screen (synthetic deal)",
        ),
        aspect: "16/10",
      },
    },
    {
      caption: "Rent comps, deal management and the deal activity dashboard",
      visual: {
        todo: todo(
          "Siftt → result → screenshot of the deal dashboard (synthetic deals)",
        ),
        aspect: "16/10",
      },
    },
  ],
  impact: [
    {
      label: "Extraction accuracy",
      value: todo(
        "Siftt → impact → field-level accuracy and how it was measured",
      ),
    },
    {
      label: "Time per deal",
      resolves: ["retyping", "business"],
      value: todo("Siftt → impact → average hours saved per underwritten deal"),
    },
    {
      label: "Cost per run",
      value: todo("Siftt → impact → model cost per deal"),
    },
    {
      label: "Latency",
      value: todo("Siftt → impact → time from upload to workbook"),
    },
    {
      label: "Usage",
      value: todo(
        "Siftt → impact → deals processed / active teams (shareable numbers only)",
      ),
    },
  ],
  failureModes: [
    {
      failure: "Extraction reads a number wrong or misses a line item.",
      detection: `The AI validation agents check the output, and the mapping layer shows each value next to its source. ${todo("Siftt → failure-modes → concrete checks, e.g. totals reconciliation")}`,
      handling:
        "A person corrects it during human validation, before the workbook is built.",
    },
    {
      failure:
        "A field can’t be mapped confidently onto the underwriting model.",
      detection: todo(
        "Siftt → failure-modes → how low-confidence or unmapped fields are flagged",
      ),
      handling:
        "It goes to the human validation step instead of being guessed.",
    },
    {
      failure: "A prompt change makes extraction worse.",
      detection: `The internal validation system runs AI agents that check output and help improve prompts. ${todo("Siftt → failure-modes → is there a fixed eval set? how big?")}`,
      handling: todo(
        "Siftt → failure-modes → what happens when a regression is caught",
      ),
    },
    {
      failure: todo(
        "Siftt → failure-modes → the failure you saw most in production",
      ),
      detection: todo("Siftt → failure-modes → how you noticed"),
      handling: todo("Siftt → failure-modes → what you changed"),
    },
  ],
  learnings: [
    todo(
      "Siftt → learnings → 2–3 things you’d tell someone building document AI for finance",
    ),
  ],
};
