import { todo } from "@/lib/todo";

/**
 * Source: the IdeaRank repo (README, AGENTS.md, code, tests and git history),
 * checked on 2026-12-23. The film opens the app's README. The three result
 * screens are the real app on a local database with made-up data. No AI key
 * was set, so the AI's answers in them are stand-ins, like in the app's tests.
 */
export const idearank = {
  slug: "idearank",
  title: "IdeaRank",
  kicker: "Idea boards for groups",
  card: {
    outcome:
      "People post ideas and vote, and their votes decide the order. AI only helps with the words.",
    // test_concurrency.py: 40 upvotes and 20 downvotes together.
    metric: {
      value: "60 of 60",
      label: "votes sent at once in a test, all counted",
    },
    // The same board as the first result screen.
    readout: {
      label: "Ranked first",
      value: "8 to 0",
      note: "beats 12 to 1",
    },
    visual: {
      src: "/media/hero/idearank-tiles.jpg",
      width: 1920,
      height: 1080,
      alt: "Dark slate-blue tiles scattered on the ground, one lifted out and glowing orange inside a ring of light",
    },
  },
  hero: {
    subtitle:
      "Turning a group’s messy feedback into a ranked list, where 8 votes to 0 beats 12 to 1.",
    summary:
      "Messy feedback in. Clear plan out. People join a group through an invite link, post ideas, vote and see a ranked list. The votes decide the order. AI only helps with the words: it can tidy an idea’s text or sort ideas into themes.",
  },
  headlines: {
    problem: "The most votes isn’t always the best idea",
    architecture: "People decide the order, AI helps with the words",
    result: "From a messy draft to a ranked board",
    failureModes: "When the AI fails, the board still works",
  },
  demo: {
    status: "ready",
    mp4: "/media/work/idearank/demo.mp4",
    poster: {
      src: "/media/work/idearank/poster.png",
      width: 1920,
      height: 1080,
      alt: "The board of a made-up swim club, with “Open before work” in first place on 8 votes for and none against",
    },
    durationSec: 13,
    note: "The screens are redrawn and the swim club is made up. The scores come from the app’s own formula.",
    transcript: [
      "Complaints from a swim club pile up above the words “Messy feedback in.”",
      "They fall into a ranked board. “Warm up the water” is first with 12 votes for and 1 against, and “Open before work” is third with 7 for and none against.",
      "One upvote takes “Open before work” from third place to first. Its score is now 0.676, just above 0.667.",
      "Its “1” grows until it fills the screen.",
      "“Clear plan out.” appears under “Messy feedback in.”",
    ],
  },
  meta: {
    role: "Designed and built the whole app",
    team: "Solo",
    timeline: "21 to 23 December 2026",
    stack: [
      "React",
      "Vite",
      "TanStack Query",
      "Tailwind CSS",
      "Motion",
      "FastAPI",
      "SQLAlchemy",
      "Python",
      "Neon Postgres",
      "Clerk",
      "Groq",
      "Playwright",
    ],
    builtByMe: [
      "The ranking, in plain Python, and the votes behind it.",
      "Private groups with invite links.",
      "The two AI buttons, the checks on their answers and the daily limits.",
      "The interface, where cards move to their new place after a vote.",
      "The tests, from single functions to signed-in browser runs.",
    ],
    links: [
      { label: "Live app", href: "https://test-app-theta-lilac.vercel.app" },
    ],
  },
  problem: [
    "Groups have plenty of ideas and no clear order. If you just count upvotes, an idea that many people have seen beats one that everybody who voted liked.",
    "AI could sort the list, but then nobody knows why an idea came first. I wanted people to decide the order, and AI to help only with the wording.",
  ],
  challenges: [
    {
      id: "fair",
      kind: "user",
      hmw: "How might we rank ideas so that a few clear votes can beat many mixed ones?",
    },
    {
      id: "words",
      kind: "user",
      hmw: "How might we let AI tidy the words without letting it touch the votes?",
    },
    {
      id: "private",
      kind: "user",
      hmw: "How might we keep a group’s ideas away from everyone who isn’t in it?",
    },
    {
      id: "cost",
      kind: "business",
      hmw: "How might we offer AI without a bill that can run away?",
    },
    {
      id: "exact",
      kind: "technical",
      hmw: "How might we keep the count exact when many people vote at once?",
    },
  ],
  before: [
    todo(
      "IdeaRank → before → how a group you know collects and picks ideas today, in one or two sentences",
    ),
  ],
  process: {
    stages: [
      {
        title: "The board",
        body: "Post an idea, vote, and see the list reorder by score.",
      },
      {
        title: "The proof",
        body: "Checks on every push, and browser runs that sign in, post and vote on a fresh database.",
      },
      {
        title: "The AI buttons",
        body: "Clean up a draft, or sort the ideas into themes. Both are optional.",
      },
      {
        title: "The groups",
        body: "Every idea moved inside a private group that people join through a link.",
      },
    ],
    difficulty: {
      problem:
        "An idea with 11 downvotes and no upvotes could rank above an idea nobody had voted on. Rounding left its score a hair above zero.",
      fix: "With no upvotes, the score is now exactly zero, and a tie goes to the idea with fewer downvotes. A test covers every count from 1 to 500 downvotes.",
    },
  },
  architecture: {
    diagramTitle: "From loose ideas to a ranked list and its themes",
    steps: [
      {
        label: "Idea or vote",
        detail: "From a signed-in person",
        kind: "input",
      },
      {
        label: "Member check",
        detail: "Everything inside a group asks here first",
        kind: "code",
      },
      {
        label: "Ranking",
        detail: "Counts the votes in Postgres and scores each idea",
        kind: "code",
      },
      {
        label: "Groq",
        detail: "Only when asked: groups similar ideas and names each theme",
        kind: "model",
      },
      {
        label: "Check the answer",
        detail:
          "Drops invented and repeated ideas, counts votes and orders themes",
        kind: "code",
      },
      {
        label: "Board",
        detail: "The ranked list, or the same ideas in themes",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Member check",
        to: "Not a member: the same 404 as for a group that doesn’t exist",
      },
      {
        from: "Ranking",
        to: "No AI needed: the ranked list goes straight to the board",
      },
      {
        from: "Check the answer",
        to: "Nothing usable left: a short message, and the board stays",
      },
    ],
    decisions: [
      {
        title: "Rank by the Wilson lower bound, not by raw votes",
        choice:
          "The score is the lowest share of upvotes that the votes still support, at 95% confidence. More votes make it surer. So 8 for and 0 against (0.676) beats 12 for and 1 against (0.667).",
        tradeoff:
          "A score like 0.676 is harder to explain than a vote count. The board shows both, and says in one sentence how the ranking works.",
        resolves: ["fair"],
      },
      {
        title: "The model groups ideas, code does the rest",
        choice:
          "Idea text is sent as data, apart from the instructions. The model answers with short references to ideas. Code drops the ones it invented or repeated, refuses a theme with a number its ideas don’t have, counts the votes and orders the themes. An idea in no theme is listed under “Everything else”, so none is lost.",
        tradeoff:
          "The checks can’t tell whether a theme’s title is a good one. The page says that an AI wrote the titles, and shows the ideas in the members’ own words.",
        resolves: ["words"],
      },
      {
        title: "A daily limit on AI, per person and for everyone",
        choice:
          "A person gets 15 clean-ups and 4 summaries a day, and the whole app gets 60 and 14. A summary is kept until the group’s ideas change. New votes are counted into it without asking the AI again.",
        tradeoff:
          "A failed answer uses up a turn too. On a busy day, the app’s limit can stop someone who hasn’t used theirs.",
        resolves: ["cost"],
      },
      {
        title: "A stranger can’t tell that a group exists",
        choice:
          "Every request inside a group passes one member check. Someone who isn’t a member gets the same 404 as for a group that doesn’t exist. Posts and votes show no names.",
        tradeoff:
          "Whoever has the invite link can join, and there is no way yet to replace a link that got out.",
        resolves: ["private"],
      },
      {
        title: "One vote per person, enforced by the database",
        choice:
          "A vote is saved in one statement, and the table can’t hold two votes by the same person on one idea. Totals are counted from the votes, never kept in a separate counter.",
        tradeoff:
          "Only a real Postgres can prove it, so every test run starts its own and deletes it afterwards.",
        resolves: ["exact"],
      },
    ],
  },
  result: [
    {
      caption:
        "The ranked board, with made-up data: 8 votes to 0 in first place, 12 to 1 in second",
      resolves: ["fair"],
      visual: {
        src: "/media/work/idearank/board.png",
        width: 1920,
        height: 1080,
        alt: "The board of Harbor swim club, 16 members. First is “Open before work”, score 0.676, 8 up and 0 down. Second is “Warm up the water”, score 0.667, 12 up and 1 down. Third is “Fix the lockers”, score 0.646, 11 up and 1 down",
      },
    },
    {
      caption:
        "A clean-up, before and after: the member picks “Use this” or “Keep mine”. The data is made up, and the AI’s answer here is a stand-in",
      resolves: ["words"],
      visual: {
        src: "/media/work/idearank/clean-up.png",
        width: 1920,
        height: 1246,
        alt: "Beside the ranked board, a draft reads “i start work at 8!! can u PLS open the pool earlier, like 6:30??”. Under it, the suggestion reads “Open the pool at 6:30 so members can swim before work.”, category Feature, with the buttons Use this and Keep mine",
      },
    },
    {
      caption:
        "The same ideas in themes: code counted the votes and set the order. The themes’ words here are a stand-in for the AI’s",
      resolves: ["words"],
      visual: {
        src: "/media/work/idearank/themes.png",
        width: 1920,
        height: 1080,
        alt: "Six ideas in two themes. “Better changing rooms” is first with 15 up and 2 down, “Longer opening hours” is second with 13 up and 2 down. Two more ideas are listed under Everything else",
      },
    },
  ],
  impact: [
    {
      label: "Fair ranking",
      value: "0.676 > 0.667",
      note: "8 votes for and 0 against rank above 12 for and 1 against",
      resolves: ["fair"],
    },
    {
      label: "Votes sent at once",
      value: "60 of 60",
      note: "A test sends 40 upvotes and 20 downvotes together, and the total is exact",
      resolves: ["exact"],
    },
    {
      label: "AI requests a day",
      value: "74 at most",
      note: "60 clean-ups and 14 summaries for the whole app",
      resolves: ["cost"],
    },
    {
      label: "Real use",
      value: todo(
        "IdeaRank → impact → how many groups or people use it, if any do",
      ),
    },
  ],
  failureModes: [
    {
      failure: "The AI gives a bad answer.",
      detection:
        "Every answer is checked against a schema. References to ideas that don’t exist, second uses and made-up numbers are caught in code.",
      handling:
        "Bad themes are dropped and their ideas stay on the page. If nothing usable is left, the answer is refused and not kept.",
    },
    {
      failure: "Someone writes instructions to the AI inside an idea.",
      detection:
        "Idea text is never part of the instructions. It’s sent apart from them, as data.",
      handling:
        "Whatever the model does with it, it can’t change a vote, a score or the order.",
    },
    {
      failure: "The day’s AI limit is reached.",
      detection:
        "Each use is counted in the database before the AI is asked, so requests sent together can’t slip past the limit.",
      handling:
        "The app says that no clean-ups or summaries are left for today. A summary that was already kept still opens.",
    },
    {
      failure: "The AI is down, slow or has no key.",
      detection: "An error, a cut-off answer, or no answer within 20 seconds.",
      handling:
        "The app says “The AI has no answer right now. Everything else still works.” Posting, voting and ranking don’t use it.",
    },
    {
      failure: "Someone who isn’t a member opens a group.",
      detection:
        "One check looks for the signed-in person in the group before anything is read.",
      handling:
        "They get a 404, word for word the one for a group that doesn’t exist.",
    },
  ],
  learnings: [
    todo("IdeaRank → learnings → 2–3 things you learned building it"),
  ],
};
