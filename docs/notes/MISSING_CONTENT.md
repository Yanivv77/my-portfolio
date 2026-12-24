# Missing content

17 placeholders in the content files. Each one renders on the page as a highlighted `[[TODO: …]]`. Builds allow placeholders by default, including on Vercel. To require complete content, set `REQUIRE_COMPLETE_CONTENT=1` when building; the error lists remaining placeholders and their paths. `ALLOW_TODOS=1` overrides that check for previews.

**Update 2026-12-22:** the Siftt case study was replaced by Israeli Real-Estate Valuation (`src/lib/case-studies/valuation.ts`), so the Siftt case items below no longer apply (the job stays on About). Still missing: how people check an asking price today, the valuation's measured accuracy, and 2–3 learnings.

**Update 2026-12-23:** the valuation app was redesigned, so its media was replaced (`public/media/work/estate/*-v2.*`). The demo is now the 21-second film that opens the app's README (1920 × 1080, silent loop, Hebrew captions, MP4 and WebM). Its figures come from a real report on Ibn Gabirol 100. The three result screens are one live run: Dizengoff 50, Tel Aviv, 85 m², 3.5 rooms, no condition set, asking ₪5,200,000. Use those inputs to retake them.

**Update 2026-12-23, IdeaRank:** the Scout case study was replaced by IdeaRank (`src/lib/case-studies/idearank.ts`), so the Scout items are gone from this file, and with them the agent trace, whose code no longer exists. The numbers of the other items are unchanged. How its screens were made is under "IdeaRank" below.

**Update 2026-12-23, FormCraftAI:** added as the fourth case study (`src/lib/case-studies/form-craft-ai.ts`) and removed from Other work. What it still needs, and how its screens were made, is under “FormCraftAI” below.

**Update 2026-12-23, AI Customer Support:** the app was redesigned, so its media was replaced (`public/media/work/support/*-v2.*` and `knowledge-base.png`, `public/media/hero/sites/support-*-v3.webp`), and the case study and About link to the public demo. The demo film is 23 seconds (1920 × 1080, silent loop, MP4 only). The masters are in the app's repo, in `demo-video/portfolio/`.

**Selected work images (2026-12-23):** each Home scene shows the real site in a browser window, one page then the next (`public/media/hero/sites/`, captions in `src/lib/case-visuals.ts`), and the project’s 3D icon on its round button and in the window’s bar (`*-mark-v2.webp`, one set drawn in three.js on 2026-12-24: an orange object with ivory and blue on navy). To retake them, 16:9 and at least 1700 px wide: the valuation is the live site’s form filled in for Dizengoff 50 (the inputs above plus floor 4), then its report; Support is the live demo’s front page (1280 px wide, once the reply is in), then its demo film (`demo-v2.mp4`) at 13.2 s, the hand-off; IdeaRank is the board described under “IdeaRank”, whole, then its ranked list; FormCraftAI is the prompt and the draft described under “FormCraftAI”. Give a retaken image a new file name, or browsers keep the old one.

**Where to edit:** `src/lib/case-studies/valuation.ts`, `idearank.ts`, `support.ts`, `form-craft-ai.ts` and `src/lib/content.ts`. Replace the `todo("…")` call with the real text.

Format: **page → section → what I need from you.**

## Before anything else: please check these

These aren't placeholders, but please confirm or correct them:

1. **"Most recently at Siftt … Before that, PlasBit and ZioNet."** (Home hero; this is the book's "Currently at X, previously Y" format). The brief said _"Currently: Siftt"_, but your resume lists Siftt.Ai as **Mar 2025 – Aug 2026**, so I wrote "Most recently". If you're still there, change `subject.current` in `src/lib/content.ts`.
2. **Email: decided.** The site uses `yanivv77@gmail.com` (confirmed 2026-12-01). Your resume PDF still says `YanivBialik77@gmail.com`; update the resume so they match.
3. **Role label "AI engineer"** (you asked me to pick). I didn't write "Senior": the resume shows 3+ years, and the label should hold up in an interview. Change `subject.role` if you prefer something else.
4. **Siftt trade-off wording.** I wrote three trade-offs from the facts you gave, for mapping transparency, human sign-off and validation agents. They're flagged "confirm or correct" (items 13–15 below).
5. **"How I work"** (About). These four principles are paraphrased from your own READMEs ("the model proposes, Python decides", "code does the numbers, AI does the words", Zod at every boundary, golden evals). Make sure they sound like you.
6. **Scout's stack.** No longer applies: IdeaRank replaced Scout.
7. **The AI Customer Support demo and screenshots** use scripted emails and that project's own _sample-data mode_ (invented customers). The on-screen numbers (43 of 47 emails, 91%, 13 s) are sample data and are labelled that way. I did **not** use them as impact metrics.
8. **co-helper is left out on purpose.** Its README describes a screen-capture "interview copilot" that streams answers to a second screen during interviews. On a portfolio aimed at interviewers, that's likely to hurt you. Tell me if you want it in anyway.
9. **Section headlines** (the book's "bottom line up front"). I wrote nine, each from facts already on its page: e.g. IdeaRank's "People decide the order, AI helps with the words." and Siftt's "Every number shows its source, and a person signs off before it reaches the workbook." They're in the `headlines` field of each `src/lib/case-studies/*.ts`. Reword them freely, and add one for each section without one as you fill in the facts.

## Added in the content pass (2026-12-01)

| Where                                 | What I need                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Site title (every page)               | Your city and country, for "Yaniv Bialik — AI engineer, [location]"                                                                  |
| Siftt → challenges                    | The old pain in plain words (challenge 1), and the business goal (challenge 3)                                                       |
| Siftt → before                        | How analysts did this without Siftt, in one or two sentences                                                                         |
| Siftt → process                       | One thing that didn't work the first time, and the fix                                                                               |
| Home → Siftt card                     | One key screen (synthetic deal), ≥ 2560 px wide, to replace the render on the card (`src/lib/case-visuals.ts`, `teaser`) |

**AI Customer Support** (template carried over): it needs the business goal for its third or fourth "How might we" and its one "what broke / the fix".

## Siftt (`/work/siftt`, Home card)

**Backend and extraction stack**: the resume confirms only React, Next.js and TypeScript for Siftt. Confirm the backend language (the brief said Python) and the model or document tools used for extraction.

**Subtitle** (interview block 1, 3 new placeholders): time per deal before Siftt, time per deal with Siftt, and who the user is. It reads "Turning a deal's offering memo, rent roll and T12 into an underwriting workbook, from **[before]** to **[after]** for **[who]**." Approximate numbers are fine if exact ones are under NDA.

| #   | Section                                                | What I need                                                                                                                                                                        |
| --- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | card → metric                                          | One headline number (`value`) and what it measures (`label`), e.g. "6 h" / "saved per underwritten deal". It's the big number on the Home card                                     |
| 2   | card                                                   | Poster image from a **synthetic** deal (underwriting view or Excel output), 16:10                                                                                                  |
| 3   | hero                                                   | The measured result, e.g. time per deal before vs. after                                                                                                                           |
| 4   | demo                                                   | 15–30 s muted screen recording on a **synthetic** deal: upload docs → mapping review → Excel export. Send any screen capture and I'll encode it to MP4 + WebM ≤ 3 MB with a poster |
| 5   | meta                                                   | Team size and who else worked on it                                                                                                                                                |
| 6   | meta                                                   | Which parts of the extraction and data-mapping pipeline you built yourself                                                                                                         |
| 7   | meta                                                   | Public product URL, if it can be linked                                                                                                                                            |
| 8   | problem                                                | Who the users are (acquisitions analysts? lenders?) and what made this painful for them                                                                                            |
| 9   | before                                                 | How teams did this before Siftt: manual entry into Excel? How long per deal? Where did errors creep in?                                                                            |
| 10  | architecture → diagram                                 | Model(s) used for extraction                                                                                                                                                       |
| 11  | architecture → decision "Model choice"                 | Which model(s) and why (accuracy on tables vs. cost vs. latency)                                                                                                                   |
| 12  | architecture → decision "Model choice"                 | What that choice cost you                                                                                                                                                          |
| 13  | architecture → decision "Show the mapping"             | Confirm or correct the trade-off                                                                                                                                                   |
| 14  | architecture → decision "A person signs off"           | Confirm or correct the trade-off                                                                                                                                                   |
| 15  | architecture → decision "Agents that check the agents" | Confirm, and say how prompt changes are gated                                                                                                                                      |
| 16  | architecture → decision "Excel as the output"          | Why Excel, and what it cost (formatting work? versioning?)                                                                                                                         |
| 17  | result                                                 | Screenshot of the Excel output (synthetic deal)                                                                                                                                    |
| 18  | result                                                 | Screenshot of the mapping review screen (synthetic deal)                                                                                                                           |
| 19  | result                                                 | Screenshot of the deal dashboard (synthetic deals)                                                                                                                                 |
| 20  | impact                                                 | Field-level extraction accuracy, and how it was measured                                                                                                                           |
| 21  | impact                                                 | Average hours saved per underwritten deal                                                                                                                                          |
| 22  | impact                                                 | Model cost per deal                                                                                                                                                                |
| 23  | impact                                                 | Time from upload to workbook                                                                                                                                                       |
| 24  | impact                                                 | Deals processed / active teams (shareable numbers only)                                                                                                                            |
| 25  | failure-modes                                          | Concrete checks on extraction, e.g. totals reconciliation                                                                                                                          |
| 26  | failure-modes                                          | How low-confidence or unmapped fields are flagged                                                                                                                                  |
| 27  | failure-modes                                          | Is there a fixed eval set? How big?                                                                                                                                                |
| 28  | failure-modes                                          | What happens when a regression is caught                                                                                                                                           |
| 29  | failure-modes                                          | The failure you saw most in production                                                                                                                                             |
| 30  | failure-modes                                          | How you noticed it                                                                                                                                                                 |
| 31  | failure-modes                                          | What you changed                                                                                                                                                                   |
| 32  | learnings                                              | 2–3 things you'd tell someone building document AI for finance                                                                                                                     |

## IdeaRank (in Other work for now)

**Update 2026-12-24:** moved from Selected work to Other work for now; its files stay. To bring it back, see the comment in `src/lib/case-studies/index.ts`.

Nothing is required. The before and learnings sections were left out on purpose (2026-12-23). Optional: take the clean-up and themes screens again with a real AI answer, which needs a Groq key.

**How the screens were made (2026-12-23):** the real app on a throwaway local database, with a made-up swim club of 16 members. Votes for and against: Open before work 8 and 0, Warm up the water 12 and 1, Fix the lockers 11 and 1, A lane for slow swimmers 8 and 3, Hooks by the showers 4 and 1, Stay open later on Fridays 5 and 2. No Groq key was set, so the AI's two answers were stand-ins, and the captions say so.

## FormCraftAI (`/work/form-craft-ai`, Home card)

| Section   | What I need                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------- |
| before    | How you, or someone you know, made a form like this before, in one or two sentences                     |
| learnings | 2–3 things you learned from rebuilding your 2024 app                                                    |

**Left out, because the project doesn't record them:** the first language test (3 of 9 English drafts in Spanish or Portuguese before the fix, 11 of 11 in English after it), and that the Gemini key has a low rate limit. If you confirm them, add the first to `process.difficulty` and the second to `failureModes`.

**How the screens were made (2026-12-23):** the live app, signed in with a Clerk test address (`…+clerk_test@example.com`, code 424242; a person has to tick “Verify you are human”). The prompt is the README's Design Week one, and the same text in Hebrew. The forms use the Emerald theme. The six people are the ones in the film, all at example.com. The test forms were deleted afterwards. The film is the README's, without sound, at 30 fps.

**How “≈ 3 s” was measured:** from the click on “Create form” until the editor's address opened. Three English drafts took 3.1, 5.6 and 2.7 s and one Hebrew draft 3.4 s.

**Artwork:** `hero/form-sheets.jpg` is an own 3D scene made in Blender (Cycles), with the same light, ring and camera as IdeaRank's tiles.

## AI Customer Support (`/work/ai-customer-support`)

| #   | Section                              | What I need                                                                                                                                                                                                                                                                                                                                                              |
| --- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 51  | hero                                 | Measured result: golden-set pass rate, and/or share of emails answered without a person. **Note:** I tried `uv run python -m evals.run_evals` on 2026-12-01; every case failed because the project's Supabase database no longer exists (`tenant/user … not found`). Point `.env` at a live database, seed the knowledge base, and re-run to get the 23-email pass rate. |
| 52  | meta                                 | ~~Solo, or who else?~~ Filled from git: solo (all 23 commits yours), Nov 3–10 2026.                                                                                                                                                                                                                                                                                      |
| 53  | before                               | How the shop (or a shop like it) handled support email before: who answered, how long it took                                                                                                                                                                                                                                                                            |
| 54  | architecture → decision "Two models" | Cost per email for each path (Haiku-only escalation vs. Haiku + Sonnet answer)                                                                                                                                                                                                                                                                                           |
| 55  | impact                               | Latest eval pass rate (section / action / language). `uv run python -m evals.run_evals` prints it                                                                                                                                                                                                                                                                        |
| 56  | impact                               | Average model cost per handled email                                                                                                                                                                                                                                                                                                                                     |
| 57  | impact                               | Emails handled in production, or say it's a demo deployment                                                                                                                                                                                                                                                                                                              |
| 58  | failure-modes                        | Is the eval run in CI, or by hand before a deploy?                                                                                                                                                                                                                                                                                                                       |
| 59  | learnings                            | 2–3 things you learned about putting an LLM in front of customers                                                                                                                                                                                                                                                                                                        |

## Home and About

| #   | Page → section       | What I need                                                                                             |
| --- | -------------------- | ------------------------------------------------------------------------------------------------------- |
| 61  | About → Outside work | 2–4 things you do or care about outside work                                                            |
| 62  | About → portrait     | ~~A photo of you~~ Done 2026-12-01: your portrait (`public/media/me/portrait.jpg`) is on Home and About |

Note: the first three rows of each case study's **Impact** list now also show at the top of its page, so order them by importance once they're filled in.
