import { todo } from "@/lib/todo";

/** Source: the Scout README (job-browser) and the portfolio brief's seed facts. */
export const scout = {
  slug: "scout",
  title: "Scout",
  kicker: "A browser agent for job matching",
  card: {
    outcome: "Ranks only roles it scraped live from the company’s own board.",
    metric: {
      value: todo("Scout → card → one headline number"),
      label: todo(
        "Scout → card → what that number measures, e.g. median seconds per company or success rate across N boards",
      ),
    },
    visual: {
      todo: todo(
        "Scout → card → poster of the results view (ranked roles + live browser panel)",
      ),
      aspect: "16/10",
    },
  },
  hero: {
    subtitle: `Ranking the roles a company actually lists, scraped live from its own careers board, never invented, ${todo("Scout → subtitle → one number, e.g. “in under 2 minutes per company”")}.`,
    summary: `Give Scout a company’s website and your profile. It opens that company’s real careers board in a live cloud browser, searches it with your stack, and ranks the roles it actually finds, with reasons and honest gaps. ${todo("Scout → hero → the measured result")}`,
  },
  headlines: {
    problem: "Ask a language model for open roles and it will invent some.",
    architecture:
      "Roles come only from a live scrape. The model only ranks them.",
    failureModes: "When the agent can’t do the job, it says so.",
  },
  demo: {
    status: "todo",
    todo: todo(
      "Scout → demo → 15–30 s muted recording of a live run: company URL → agent browsing the board → ranked results (MP4 + WebM, ≤ 3 MB each, plus a poster)",
    ),
    aspect: "16/9",
  },
  meta: {
    role: todo("Scout → meta → your role (solo project?)"),
    team: todo("Scout → meta → team (solo?)"),
    timeline: todo("Scout → meta → when and how long"),
    stack: [
      "Next.js",
      "TypeScript",
      "Vercel eve",
      "Browser Use cloud browser (CDP)",
      "Gemini via the AI SDK",
      "Zod",
      "Playwright",
    ],
    builtByMe: [
      "The agent’s operating procedure, built on a browser-use template fork.",
      "The Zod-checked scrape → match hand-off and the id-based matcher.",
      "The operator console and its state machine.",
      "The fixture demo seam and the Playwright gate on it.",
    ],
    links: [
      { label: "Source", href: todo("Scout → meta → GitHub repo URL") },
      { label: "Live demo", href: todo("Scout → meta → live URL, if public") },
    ],
  },
  problem: [
    "Ask a language model which roles at a company fit you and it will happily make some up: titles, locations, links, the lot. An answer you can act on has to come from the company’s live careers board.",
    "Careers boards are hostile ground too: single-page apps, login walls, bot checks, or no board at all.",
  ],
  challenges: [
    {
      id: "invented",
      kind: "user",
      hmw: "How might we show a job seeker only roles that really exist right now?",
    },
    {
      id: "hostile",
      kind: "technical",
      hmw: "How might we get an agent through single-page apps, login walls and bot checks without cutting corners?",
    },
    {
      id: "business",
      kind: "business",
      hmw: `How might we ${todo("Scout → challenge → the business or product goal in plain words")}?`,
    },
  ],
  process: {
    stages: [
      {
        title: "Fork, then rules",
        body: "The agent’s operating procedure: find the board, wait out the SPA, search, never invent.",
      },
      {
        title: "Scrape → match",
        body: "A Zod-checked hand-off: the scrape is validated before the matcher sees it, and the matcher ranks by id.",
      },
      {
        title: "The console",
        body: "Profile form, live browser, timeline and match cards on one state machine.",
      },
      {
        title: "A demo seam",
        body: "Every UI state renders from fixtures without a key, so Playwright can gate each one.",
      },
    ],
    difficulty: {
      problem: todo(
        "Scout → process → one thing that didn’t work the first time (a board the agent couldn’t handle?)",
      ),
      fix: todo("Scout → process → what you changed"),
    },
  },
  before: [
    todo(
      "Scout → before → how you (or job seekers) did this before: manual board searches? aggregators? how long per company?",
    ),
  ],
  architecture: {
    diagramTitle: "One rule: roles come only from a live scrape",
    steps: [
      {
        label: "Company URL + profile",
        detail: "Field, years of experience, stack",
        kind: "input",
      },
      {
        label: "Scout agent",
        detail:
          "eve agent on Gemini: finds the board, waits for the SPA, searches with your stack",
        kind: "model",
      },
      {
        label: "Cloud browser",
        detail:
          "Browser Use, driven over the Chrome DevTools Protocol, streamed live to the user",
        kind: "code",
      },
      {
        label: "ScrapeResult (Zod)",
        detail: "Validated before the matcher ever sees it",
        kind: "code",
      },
      {
        label: "Matcher",
        detail:
          "Structured output with Zod; refers to roles by id and can’t restate them",
        kind: "model",
      },
      {
        label: "Ranked roles",
        detail: "Grounded reasons and honest gaps, rendered from MatchOutput",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Cloud browser",
        to: "Login or CAPTCHA: the agent pauses and the user takes the wheel in the live browser",
      },
    ],
    decisions: [
      {
        title: "The model ranks, it never writes listings",
        choice:
          "Listings flow agent → ScrapeResult → matcher → MatchOutput. The matcher references roles by id, so it can’t invent or restate a title, location, link or reason.",
        tradeoff:
          "Slower than asking a model, and limited to what the scrape actually returned (the top page of results).",
        resolves: ["invented"],
      },
      {
        title: "Zod at every boundary",
        choice:
          "The agent’s scrape and the matcher’s output are both validated against schemas.",
        tradeoff:
          "A malformed scrape fails the run visibly instead of being patched over by the model.",
      },
      {
        title: "Hand the wheel to the human",
        choice:
          "On a login wall the agent pauses and the user signs in inside the live browser. Credentials never reach the model or the server.",
        tradeoff:
          "Not fully autonomous, but it never bypasses auth or CAPTCHA and never handles passwords.",
        resolves: ["hostile"],
      },
      {
        title: "A cloud browser, not local headless",
        choice:
          "Browser Use provisions the browser; the API key stays server-side and the user watches the run live.",
        tradeoff: `Every run costs browser time, so the session is closed as soon as it’s done. ${todo("Scout → architecture → cost per run")}`,
      },
      {
        title: "Deterministic tests through a demo seam",
        choice:
          "Every UI state renders from fixtures (results, needs-login, no board, blocked), and the Playwright gate runs on those.",
        tradeoff:
          "The live end-to-end test needs a real Browser Use key; a live site can’t be deterministic.",
      },
    ],
  },
  result: [
    {
      caption:
        "Match cards: each role ranked by id, with its reasons and its gaps",
      visual: {
        todo: todo(
          "Scout → result → close-up of two match cards (reasons and gaps)",
        ),
        aspect: "16/10",
      },
    },
    {
      caption: "Ranked roles with grounded reasons and gaps",
      visual: {
        todo: todo("Scout → result → screenshot of the results state"),
        aspect: "16/10",
      },
    },
    {
      caption:
        "The login handoff: the agent pauses and the user signs in in the live browser",
      visual: {
        todo: todo("Scout → result → screenshot of the needs_login state"),
        aspect: "16/10",
      },
    },
  ],
  impact: [
    {
      label: "Time per company",
      value: todo("Scout → impact → median run time from URL to ranked list"),
    },
    {
      label: "Cost per run",
      value: todo("Scout → impact → Browser Use + Gemini cost per company"),
    },
    {
      label: "Success rate",
      resolves: ["hostile", "business"],
      value: todo(
        "Scout → impact → share of companies where it found and searched the board, across N tried",
      ),
    },
    {
      label: "Invented roles",
      resolves: ["invented"],
      value: todo(
        "Scout → impact → measured count of fabricated roles across your test runs",
      ),
    },
  ],
  failureModes: [
    {
      failure: "The model invents a role, title or link.",
      detection:
        "The matcher can only reference roles by id from a Zod-validated ScrapeResult.",
      handling:
        "There is nothing to invent with. An unknown id fails validation instead of reaching the UI.",
    },
    {
      failure: "The board sits behind a login or a CAPTCHA.",
      detection:
        "The agent’s procedure recognises the wall and moves the run into the needs_login state.",
      handling:
        "The agent pauses, the user signs in inside the live browser, and the run resumes.",
    },
    {
      failure: "The company has no careers board the agent can find.",
      detection: "The run ends in the no_board state.",
      handling:
        "The UI says so plainly instead of showing an empty or made-up list.",
    },
    {
      failure: "The site blocks the browser.",
      detection: "The run ends in the blocked state.",
      handling: "Scout reports it. It never tries to get around the block.",
    },
    {
      failure: "The search returns nothing that matches.",
      detection: "The run ends in the no_results state.",
      handling: "An honest empty result, not a stretch match.",
    },
  ],
  learnings: [
    todo(
      "Scout → learnings → 2–3 things you learned building a live browser agent",
    ),
  ],
};
