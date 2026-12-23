import { todo } from "@/lib/todo";

/**
 * Source: the israeli-rental-property-pricing-prediction repo (README, code
 * and git history) and the live app, checked on 2026-12-23, after its redesign.
 * The three result screens are one real run: Dizengoff 50, Tel Aviv, 85 m²,
 * 3.5 rooms, no condition set, asking ₪5,200,000. The demo is the film that
 * opens the app's README: another real report (Ibn Gabirol 100), redrawn.
 */
export const valuation = {
  slug: "real-estate-valuation",
  // \u2011 is a hyphen that never breaks across lines.
  title: "Israeli Real\u2011Estate Valuation",
  shortTitle: "Real\u2011Estate Valuation",
  kicker: "Sale price and rent for an Israeli address",
  card: {
    outcome:
      "Code works out every number from official sales records. Gemini only explains them, in Hebrew.",
    metric: { value: "$0.00013", label: "of AI per valuation" },
    // The same run as the first result screen.
    readout: {
      label: "Estimated value",
      value: "₪4,848,315",
      note: "from 6 similar sales out of 18",
    },
    visual: {
      src: "/media/hero/estate-block.jpg",
      width: 1920,
      height: 1080,
      alt: "A miniature Tel Aviv block at dusk: a few buildings lit in amber, one glowing orange under a ring of light",
    },
  },
  hero: {
    subtitle:
      "Checking whether an asking price in Israel is fair, from official sales records, with a Hebrew explanation that costs about a hundredth of a cent.",
    summary:
      "Type an Israeli address and get an estimated sale price, a monthly rent and a verdict on the asking price. Every number is worked out in code from official records, and the report shows the sum. Gemini only writes the explanation, in Hebrew.",
  },
  headlines: {
    problem: "Is this asking price fair?",
    architecture: "Code does the numbers, the model does the words",
    result: "One address in, a verdict you can trace",
    failureModes: "When the data is thin or missing, the report says so",
  },
  demo: {
    status: "ready",
    mp4: "/media/work/estate/demo-v2.mp4",
    webm: "/media/work/estate/demo-v2.webm",
    poster: {
      src: "/media/work/estate/poster-v2.png",
      width: 1920,
      height: 1080,
      alt: "The sum in large type on dark green: 80 × ₪68,056 × 1.08 = ₪5,880,038, labelled “estimated value” in Hebrew",
    },
    durationSec: 21,
    note: "The screens are redrawn and simplified, and the map is a drawing, not the real block. The figures and Gemini’s text come from a real report.",
    transcript: [
      "The home page, then an address is typed: Ibn Gabirol 100, Tel Aviv. The other details are 80 m², 3 rooms, renovated, and an asking price of ₪5,200,000.",
      "A map of the block lights up: 117 sales in the last two years.",
      "The 27 sales similar in size and rooms stay green and the rest turn grey. Then they all become dots on a chart of price per m² over time.",
      "A line settles at the median: ₪68,056 per m².",
      "The sum fills the screen: 80 × ₪68,056 × 1.08 = ₪5,880,038, the estimated value.",
      "The report: the asking price is 12% below the estimate, with high confidence. Gemini’s Hebrew explanation appears under the line “The code calculates. The AI only explains.”",
    ],
  },
  meta: {
    role: "Designed and built the whole app",
    team: "Solo",
    timeline: "May to June 2026, new data source in December",
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "Neon Postgres",
      "Drizzle",
      "Zod",
      "Gemini Flash-Lite",
      "Recharts",
    ],
    builtByMe: [
      "The data pipeline: address lookup, recent sales, cleaning and the Postgres cache.",
      "The valuation and rent calculations, in plain TypeScript.",
      "The Gemini explanation, given finished numbers and told never to calculate.",
      "The Hebrew, right-to-left interface with its charts.",
    ],
    links: [
      {
        label: "Live app",
        href: "https://israeli-rental-property-pricing-pre.vercel.app",
      },
      {
        label: "Source",
        href: "https://github.com/Yanivv77/israeli-rental-property-pricing-prediction",
      },
    ],
  },
  problem: [
    "To judge an asking price you need what similar homes nearby really sold for. Israel records those sales, but the raw rows mix flats with shops, offices and land, include typos, and list a third of a flat as if it were a whole one.",
    "A language model asked for a price will give a confident one. A valuation has to come from the sales themselves, and show how sure it is.",
  ],
  challenges: [
    {
      id: "trust",
      kind: "user",
      hmw: "How might we give a buyer a number they can trace back to real sales?",
    },
    {
      id: "plain",
      kind: "user",
      hmw: "How might we explain a valuation in plain Hebrew without letting the model near the maths?",
    },
    {
      id: "sources",
      kind: "technical",
      hmw: "How might we keep working when a public data source is slow, down or closed for good?",
    },
  ],
  before: [
    todo(
      "Real-Estate Valuation → before → how people check an asking price today, in one or two sentences",
    ),
  ],
  process: {
    stages: [
      {
        title: "The data",
        body: "Find the address, find its block, and pull the last two years of sales there.",
      },
      {
        title: "The maths",
        body: "Pick the closest sales by size and rooms, take the median price per m², multiply by the area and condition, and rate the confidence by how many sales there are.",
      },
      {
        title: "The words",
        body: "Gemini gets the finished numbers and writes three to five sentences in Hebrew.",
      },
      {
        title: "The cache",
        body: "Addresses, sales and explanations are stored, so a repeat search calls nobody.",
      },
    ],
    difficulty: {
      problem:
        "The register has a row per tax declaration, not per sale. A third of a flat shows a third of the price with the full area, so it looks like a bargain.",
      fix: "Shares sold together are joined back into one whole sale before any price per m² is worked out. A share sold alone is dropped.",
    },
  },
  architecture: {
    diagramTitle: "From an address to an explained valuation",
    steps: [
      {
        label: "Address + details",
        detail: "Size, rooms, floor, condition and asking price",
        kind: "input",
      },
      {
        label: "Find the block",
        detail: "The address becomes a land-registry block",
        kind: "code",
      },
      {
        label: "Clean the sales",
        detail:
          "Homes only, last two years, partial shares joined, typos dropped",
        kind: "code",
      },
      {
        label: "Value and rent",
        detail:
          "Median price per m² of similar sales × area × condition; rent from official averages",
        kind: "code",
      },
      {
        label: "Gemini",
        detail: "Explains the finished numbers in Hebrew, no maths",
        kind: "model",
      },
      {
        label: "Report",
        detail: "Verdict, the sum behind it, confidence and every sale used",
        kind: "output",
      },
    ],
    sidePaths: [
      {
        from: "Clean the sales",
        to: "Saved in Postgres: a repeat search within a week calls no outside source",
      },
      {
        from: "Gemini",
        to: "If it’s down: a fixed Hebrew sentence with the same numbers",
      },
    ],
    decisions: [
      {
        title: "The model never calculates",
        choice:
          "Values come from one pure TypeScript module. Gemini receives them already formatted, with orders to copy them word for word, and the report shows the code’s figures.",
        tradeoff:
          "The explanation is held to those rules by its prompt; nothing checks its sentences afterwards. The report says so, and that its own figures win.",
        resolves: ["trust", "plain"],
      },
      {
        title: "Cache first",
        choice:
          "Sales are kept for 7 days and addresses for 180. Explanations are stored under a hash of the exact numbers they describe, so new numbers always get a new explanation.",
        tradeoff:
          "A sale can be up to a week late, in exchange for quick repeats and fewer calls to a slow source.",
        resolves: ["sources"],
      },
      {
        title: "Replace a blocked source, don’t sneak past the block",
        choice:
          "The government map service the app first used began refusing servers. I moved to an open copy of the Tax Authority’s sales register instead. Both sit behind one interface, so the maths didn’t have to know.",
        tradeoff:
          "The open copy stops at 17 September 2026, so newer sales are missing. Every report prints that date.",
        resolves: ["sources", "trust"],
      },
      {
        title: "Official averages for rent",
        choice:
          "Israel has no public record of individual rents, so rent uses Central Bureau of Statistics averages by city and size, and the page names the source and period.",
        tradeoff: "It describes the area, not the flat, and the page says so.",
        resolves: ["trust"],
      },
    ],
  },
  result: [
    {
      caption:
        "The verdict, and the sum behind it: 18 sales in the block, 6 similar ones, their median, times the area",
      resolves: ["trust"],
      visual: {
        src: "/media/work/estate/verdict-v2.png",
        width: 1920,
        height: 1080,
        rtl: true,
        alt: "A Hebrew report for Dizengoff 50, Tel Aviv: estimated value ₪4,848,315, asking price ₪5,200,000, 7% above the estimate, then the calculation in four steps ending in 85 × ₪57,039 = ₪4,848,315",
      },
    },
    {
      caption:
        "Gemini’s explanation, labelled as Gemini’s, above the figures it had to copy and the rent estimate",
      resolves: ["plain"],
      visual: {
        src: "/media/work/estate/words-v2.png",
        width: 1920,
        height: 1080,
        rtl: true,
        alt: "A five-line Hebrew explanation with a note that Gemini wrote it, then four figures (median ₪57,039 per m², mean ₪58,508, 6 comparable sales of 18, low confidence) and an estimated monthly rent of ₪8,919",
      },
    },
    {
      caption: "Home sales in the block over two years, against the median",
      visual: {
        src: "/media/work/estate/sales-v2.png",
        width: 1920,
        height: 1080,
        rtl: true,
        alt: "Scatter chart of price per m² from December 2024 to March 2026, most points close to a dashed median line at ₪57,039",
      },
    },
  ],
  impact: [
    {
      label: "AI cost per valuation",
      value: "$0.00013",
      note: "About 388 tokens in and 231 out on Gemini Flash-Lite",
    },
    {
      label: "Repeat search",
      value: "≈ 1 s",
      note: "0.7 and 0.9 s on the live app, with no call to the data source or to Gemini",
      resolves: ["sources"],
    },
    {
      label: "Accuracy",
      value: todo(
        "Real-Estate Valuation → impact → median error against real sale prices, and how many sales it was tested on",
      ),
    },
  ],
  failureModes: [
    {
      failure: "Too few similar sales to trust the estimate.",
      detection:
        "Confidence follows the number of comparable sales: high from 15, medium from 8, low from 3.",
      handling:
        "The report shows the confidence level and the count, lists the sales it used, and gives the explanation both. If nothing similar sold, the whole block is used and marked very low confidence.",
    },
    {
      failure: "The sales source is down.",
      detection:
        "A call gets 15 seconds and up to two retries. A plain refusal isn’t retried.",
      handling:
        "Saved sales are used even if they’re older than a week. With none saved, the page says the service is unavailable.",
    },
    {
      failure: "Gemini is down or returns nothing.",
      detection: "An error or an empty answer.",
      handling:
        "A fixed Hebrew sentence carries the same numbers, and says the AI explanation isn’t available.",
    },
    {
      failure: "The address could mean several places.",
      detection: "The house isn’t registered, or no city was given.",
      handling:
        "The app lists real addresses nearby, or the cities with that street, instead of picking one.",
    },
    {
      failure: "A flat’s condition moves its price.",
      detection: "Sales records don’t say what state a home was in.",
      handling:
        "The user picks the condition, and the form shows its fixed effect: +8% renovated, −12% needs work. These are my assumptions, not taken from data.",
    },
  ],
  learnings: [
    todo(
      "Real-Estate Valuation → learnings → 2–3 things you learned building on public data",
    ),
  ],
};
