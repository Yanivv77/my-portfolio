import { todo } from "@/lib/todo";

/**
 * Source: the FormCraftAI repo (README, code, tests and git history) and the
 * live app, checked on 2026-12-23. The film opens the app's README. The four
 * result screens are the live app, with real AI drafts of the README's Design
 * Week prompt (and the same prompt in Hebrew) and made-up people. The drafting
 * times were measured there too: 2.7, 3.1, 3.4 and 5.6 s from "Create form"
 * to the open editor.
 */
export const formCraftAi = {
  slug: "form-craft-ai",
  title: "FormCraftAI",
  kicker: "Forms from a plain description",
  card: {
    outcome:
      "Describe a form in English or Hebrew and AI drafts it. Code checks every question before you edit it and share the link.",
    metric: { value: "≈ 3 s", label: "from a description to a drafted form" },
    visual: {
      src: "/media/hero/form-sheets.jpg",
      width: 1920,
      height: 1080,
      alt: "Dark slate-blue sheets of blank paper around a stack, one sheet lifted out and glowing orange inside a ring of light",
    },
  },
  hero: {
    subtitle:
      "Turning a short description into a form you can edit and share, in about 3 seconds, in English or Hebrew.",
    summary:
      "Describe a form in English or Hebrew. AI drafts the questions, picks an answer type for each and sorts them into sections. You change anything by hand or with a prompt, share one link, and export the answers to Excel.",
  },
  headlines: {
    problem: "You know what to ask. Building the form is the slow part",
    architecture: "AI drafts the form, code checks everything it returns",
    result: "From one description to answers in Excel",
    failureModes: "When the AI fails, you lose nothing",
  },
  demo: {
    status: "ready",
    mp4: "/media/work/form-craft-ai/demo.mp4",
    poster: {
      src: "/media/work/form-craft-ai/poster.png",
      width: 1920,
      height: 1080,
      alt: "The Design Week prompt with its key words highlighted, beside the finished form: Attendee with 4 questions, Sessions with 3 and Travel with 4",
    },
    durationSec: 25,
    note: "The screens are redrawn, and the people and their answers are made up.",
    transcript: [
      "A prompt is typed: “Create a registration form for Design Week.” It asks for name, work email, company and job title, then ticket type, days attending and a workshop, then travel dates, dietary needs and access needs.",
      "“Create form” is clicked. Words from the prompt fly into the form, and each one becomes a question.",
      "Each question gets a fitting answer type: pick one for the ticket, pick several for the days, a list for the workshop, dates for travel and a note for access needs.",
      "The finished form has 11 questions in 3 sections: Attendee, Sessions and Travel.",
      "“Share” is clicked and the link is copied.",
      "Six answers fill a table. “Export” is clicked, and the file “Design Week.xlsx” appears.",
      "The FormCraftAI logo, with “Describe it. AI builds it. You share it.”",
    ],
  },
  meta: {
    role: "Designed and built the whole app",
    team: "Solo",
    timeline: "October to November 2024, rebuilt in 2026",
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "Drizzle",
      "Neon Postgres",
      "Clerk",
      "Gemini",
      "next-intl",
      "Cloudflare Workers",
      "Vitest",
      "Playwright",
    ],
    builtByMe: [
      "The AI drafts and edits, and the checks on everything they return.",
      "The editor, where you change a form by hand or with a prompt.",
      "The public form, the responses and the Excel export.",
      "The limits on AI and on submissions, counted in the database.",
      "The interface in English and in right-to-left Hebrew.",
    ],
    links: [
      { label: "Live app", href: "https://form-craft-ai.yanivv77.workers.dev" },
      { label: "Source", href: "https://github.com/Yanivv77/form-craft-ai" },
    ],
  },
  problem: [
    "Most people can say what a form should ask in a few sentences. Then they spend their time adding questions one by one, picking an answer type for each and typing the options.",
    "AI can do that part. But its answer can be broken, late or in the wrong language, and other people are going to fill in the result. So I wanted AI to write the draft, and code and the owner to have the last word.",
  ],
  challenges: [
    {
      id: "draft",
      kind: "user",
      hmw: "How might we turn a few sentences into a form the owner can still change completely?",
    },
    {
      id: "newer",
      kind: "user",
      hmw: "How might we let AI edit a form without undoing a change somebody just made?",
    },
    {
      id: "languages",
      kind: "user",
      hmw: "How might we make Hebrew work as well as English, from the prompt to the layout?",
    },
    {
      id: "cost",
      kind: "business",
      hmw: "How might we limit what AI can cost without charging people for its failures?",
    },
    {
      id: "checked",
      kind: "technical",
      hmw: "How might we keep a model’s mistakes out of a form that other people fill in?",
    },
  ],
  before: [
    todo(
      "FormCraftAI → before → how you, or someone you know, made a form like this before, in one or two sentences",
    ),
  ],
  process: {
    stages: [
      {
        title: "The first version",
        body: "Autumn 2024: describe a form, get it from Gemini, share it and export the answers, in English and Hebrew.",
      },
      {
        title: "The redesign",
        body: "Long forms split into sections, a full editor, changes by prompt, and answers you can read in the app.",
      },
      {
        title: "The move",
        body: "The app now runs on Cloudflare Workers, with its limits counted in Postgres.",
      },
      {
        title: "The AI fixes",
        body: "Drafts keep the language of the description, and a failed call gets one more try.",
      },
    ],
    difficulty: {
      problem:
        "The AI sometimes answered an English description in Spanish or Portuguese. My instruction only said to write in the language of the description, and that wasn’t clear enough.",
      fix: "The instruction now says it outright: an English description gets an English form, a Hebrew one gets a Hebrew form, and nothing is translated unless you ask. I then drafted three forms in English and one in Hebrew on the live app, and all four came back in the right language. It’s a small check by hand, not proof.",
    },
  },
  architecture: {
    diagramTitle: "From a description to answers in Excel",
    steps: [
      {
        label: "Description",
        detail: "Up to 2,000 characters, in English or Hebrew",
        kind: "input",
      },
      {
        label: "Count the use",
        detail: "One of the account’s 10 AI uses, counted before the call",
        kind: "code",
      },
      {
        label: "Gemini",
        detail: "Drafts the questions, answer types, options and sections",
        kind: "model",
      },
      {
        label: "Check the draft",
        detail:
          "Keeps only known answer types, gives every question its own name and drops password questions",
        kind: "code",
      },
      {
        label: "Editor",
        detail: "The owner changes it by hand or with a prompt",
        kind: "human",
      },
      {
        label: "Form and answers",
        detail: "One link to fill in, one Excel column per question",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Gemini",
        to: "No usable answer: one more try, then the use is given back",
      },
      {
        from: "Editor",
        to: "The form changed somewhere else: the edit is refused and nothing is overwritten",
      },
      {
        from: "Form and answers",
        to: "Every answer is checked against the form again on the server before it’s saved",
      },
    ],
    decisions: [
      {
        title: "The model drafts, code decides what’s a form",
        choice:
          "Gemini has to answer in a fixed structure, and the app still reads that answer field by field. An unknown answer type becomes a text box, a repeated name gets a number, and one unreadable question can’t take the others down. The owner can then change everything by hand, without AI.",
        tradeoff:
          "Code can check the shape of a question, but not whether it’s a good one. That’s why a draft opens in the editor first.",
        resolves: ["draft", "checked"],
      },
      {
        title: "An AI edit only counts on the version you see",
        choice:
          "An AI edit is sent with the form as it looks on your screen. If the saved form is different, before the AI starts or after it answers, the edit is refused. The check and the save happen in one transaction.",
        tradeoff:
          "You have to reload and ask again, even if the two changes were in different places. Merging them silently would be riskier.",
        resolves: ["newer"],
      },
      {
        title: "You only pay for AI that worked",
        choice:
          "An account gets 10 AI uses. Each one is counted in a single database statement before the call, so requests sent together can’t pass the limit. If the call fails, or its edit can’t be saved, the use is given back.",
        tradeoff:
          "The 10 uses never renew. After that you can still edit your forms, but only by hand.",
        resolves: ["cost"],
      },
      {
        title: "Two full languages, checked by a test",
        choice:
          "Every text exists in English and in Hebrew, and a test fails if one is missing. Hebrew flips the whole layout, not just the words.",
        tradeoff:
          "A form follows the language of the app, not its own. If you open a Hebrew form while the app is in English, it still reads left to right.",
        resolves: ["languages"],
      },
    ],
  },
  result: [
    {
      caption:
        "The draft, open in the editor: 10 questions in 3 sections, from the 198-character Design Week prompt",
      resolves: ["draft"],
      visual: {
        src: "/media/work/form-craft-ai/editor.png",
        width: 1920,
        height: 1080,
        alt: "The editor with the form “Design Week Registration”. On the left, its questions under Personal Information, Event Details and Additional Details. In the middle, the form with buttons to move, edit and delete each question. On the right, a “Change with AI” box, themes and backgrounds",
      },
    },
    {
      caption:
        "The form people get from the link, one section at a time, with made-up answers",
      visual: {
        src: "/media/work/form-craft-ai/form.png",
        width: 1920,
        height: 1080,
        alt: "Section 2 of 3, Event Details: the ticket type is General Admission, Wednesday and Friday are ticked, and Advanced Prototyping is the chosen workshop, above the Back and Next buttons",
      },
    },
    {
      caption:
        "The answers in one table, ready to export to Excel. The six people are made up",
      visual: {
        src: "/media/work/form-craft-ai/responses.png",
        width: 1920,
        height: 1080,
        alt: "The responses to Design Week Registration: six rows with a date, name, work email, company, job title and ticket type, and an Export button",
      },
    },
    {
      caption:
        "The same prompt in Hebrew: Hebrew questions, and the whole editor from right to left",
      resolves: ["languages"],
      visual: {
        src: "/media/work/form-craft-ai/hebrew.png",
        width: 1920,
        height: 1080,
        rtl: true,
        alt: "The editor in Hebrew, mirrored: the list of questions is on the right and the AI box on the left. The form is a Design Week registration in Hebrew, with 10 questions",
      },
    },
  ],
  impact: [
    {
      label: "Time to a draft",
      value: "≈ 3 s",
      note: "Four drafts on the live app took 2.7 to 5.6 seconds, with 10 questions in each",
      resolves: ["draft"],
    },
    {
      label: "Cost of a failed AI call",
      value: "0 uses",
      note: "The use is given back, also when an edit is refused because the form has changed",
      resolves: ["cost", "newer"],
    },
    {
      label: "Automated tests",
      value: "97 + 24",
      note: "97 unit and database tests and 24 browser tests, counted on 23 December 2026",
      resolves: ["checked"],
    },
  ],
  failureModes: [
    {
      failure: "Gemini is busy, slow or down.",
      detection:
        "An error, or no answer within 20 seconds. The second try gets 60.",
      handling:
        "After two failures the app says it couldn’t create the form, and gives the AI use back.",
    },
    {
      failure: "The AI returns something that isn’t a form.",
      detection:
        "The answer is read field by field. A form with no usable questions counts as a failed call.",
      handling:
        "It gets one more try. A broken form is never saved, and the use is given back.",
    },
    {
      failure: "Two tabs edit the same form.",
      detection:
        "Every edit is compared with the saved form, in the same transaction that saves it.",
      handling:
        "The older tab is told that the form was changed somewhere else, and asked to reload. I tried it on the live app: the newer change stayed and no AI use was spent.",
    },
    {
      failure: "Someone floods a form with answers.",
      detection:
        "Submissions are counted per form and network address. The address is stored only as a hash.",
      handling:
        "After 30 in a minute the next ones are refused. An office or a classroom that shares one address still has room.",
    },
    {
      failure: "A draft comes back in the wrong language.",
      detection:
        "Nothing in the code checks the language. The owner sees it in the editor.",
      handling:
        "The instruction now rules it out, and the owner can fix the draft or ask for a new one.",
    },
    {
      failure: "The app gets real customers.",
      detection:
        "The live app still uses Clerk’s development keys, and its sign-up page says “Development mode”.",
      handling:
        "It works as a demo that anyone can try. It isn’t set up for a real launch yet.",
    },
  ],
  learnings: [
    todo(
      "FormCraftAI → learnings → 2–3 things you learned from rebuilding your 2024 app",
    ),
  ],
};
