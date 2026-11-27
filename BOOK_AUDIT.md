# Book audit: _Product Design Portfolio Final Final_ checklist, adapted for an AI engineer

**Status:** before. Measured on the production preview build on 2026-12-01 with Playwright at 1440×900, plus Lighthouse mobile from `tests/07`. "After" columns are filled in as fixes land.

## UX

| #   | Check                                                                           | Before          | Evidence                                                                                                                      | Fix                                                             |
| --- | ------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | LCP < 2.5s on mobile                                                            | **Pass**        | Lighthouse mobile median LCP is about 760 ms on every route; Perf is 100.                                                     | Keep. Re-check after the revamp.                                |
| 2   | Case teasers on Home with no extra clicks; header links to Work, About, Contact | **Partial**     | 3 case cards sit directly under the hero. The header shows Work, About and "Email me", so there's no link labelled "Contact". | Rename the header mailto link to "Contact". It stays `mailto:`. |
| 3   | Protected work is reachable (password flow, request access)                     | **N/A for now** | No page is password-protected.                                                                                                | Decide whether Siftt needs NDA protection (Phase 5).            |
| 4   | Contact is obvious: mailto in header and footer, plus LinkedIn and GitHub       | **Pass**        | There's a mailto link in both the header and the footer, and the footer links GitHub and LinkedIn.                            | –                                                               |

## UI

| #   | Check                                                   | Before                                                                                                                                                                | Evidence                                                                                                                                                                                                                       | Fix                                                                                                                                                   |
| --- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5   | Text blocks over 2 lines are left-aligned               | **Partial**                                                                                                                                                           | Only the TODO placeholder text inside empty visual slots is centered (on `/about` and the Siftt and Scout demos). Real copy is all left-aligned.                                                                               | Left-align the `.visual-todo` text.                                                                                                                   |
| 6   | No rendered text under 14px; AA contrast                | **Fail → Pass** (after the revamp: the smallest token is 14px, and 18 palette pairs are checked at ≥ 4.5:1. Only the dev-only `[[TODO]]` marks still render smaller.) | 13px: the hero fact `dt`, `.copy-chip`, the footer base, `.diagram-kind`, `.timeline-period`, `.video-toggle`. 12px: `.other-year`. The TODO marks render at 10–12.75px. Contrast passes, with axe and Lighthouse A11y at 100. | Raise `--text-xs` to 0.875rem (14px), and stop shrinking `.other-year` and `mark.todo` below it.                                                      |
| 7   | Images are retina-crisp (intrinsic width ≥ 2× rendered) | **Fail**                                                                                                                                                              | `support/poster.png` is 1280px wide, and `overview.png` and `activity.png` are 1920px; all three render at about 1216px. The case-hero poster needs to be at least 2432px wide.                                                | Re-export at ≥2560px wide. The masters are in `media-src/`, but `support-poster.png` is the same file, so I need higher-resolution captures from you. |

## Content

| #   | Check                                                         | Before      | Evidence                                                                                                                                                                                                                                       | Fix                                                                                                                                                                                    |
| --- | ------------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8   | The intro is concrete, not a tagline                          | **Partial** | The h1 "I build production AI agents and LLM pipelines." is a positioning line, not the book's formula. The line under it ("Most recently at Siftt…, before that PlasBit and ZioNet") already follows the formula's Currently/previously half. | Phase 2: three variants of "Yaniv Bialik (location) is a [role] focused on…". This needs `jobs/` and your location. The h1 text is pinned by `tests/01`, so changing it needs your OK. |
| 9   | Language matches the market (English; Hebrew UI gets English) | **Check**   | All site copy is in English. The Support case handles Hebrew emails, so its screenshots may show Hebrew UI.                                                                                                                                    | Caption any Hebrew screenshot in English, or supply an English-language run.                                                                                                           |

## Case studies

| #   | Check                                                                  | Siftt    | Scout    | Support  | Evidence / Fix                                                                                                                                                                                                        |
| --- | ---------------------------------------------------------------------- | -------- | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10  | 2–3 case studies, chosen relevant > remarkable > recent                | Pass     |          |          | There are 3. Home order is Support → Siftt → Scout. The spec says to make Siftt the template, and `jobs/` should decide which comes first.                                                                            |
| 11  | The challenge is clear                                                 | Partial  | Pass     | Pass     | Siftt has no "problem" headline sentence. The Phase 3 interview turns challenges into "How might we…" statements.                                                                                                     |
| 12  | Final result shown visually at the very top                            | **Fail** | **Fail** | Pass     | The Siftt and Scout demos and posters are TODOs.                                                                                                                                                                      |
| 13  | Role is explicit                                                       | Partial  | **Fail** | Partial  | Siftt has a role ("Full-stack developer") but its team is a TODO. Scout's role, team and timeline are all TODOs. Support's team is a TODO.                                                                            |
| 14  | Solution is clearly shown                                              | Partial  | Partial  | Pass     | There's an architecture diagram on every case, but the result visuals for Siftt and Scout are TODOs.                                                                                                                  |
| 15  | More visuals than text (≤900 words, ≥ ceil(words/150) visuals)         | **Fail** | **Fail** | **Fail** | Body copy is about 1022, 1136 and 1105 words, against a 900-word budget. Visual slots exist, but most are still TODOs. Fix: cut each case to ≤900 words, and track the visual count against the budget in the schema. |
| 16  | Text inside visuals is legible                                         | ?        | ?        | Pass     | It can only be checked once the real Siftt and Scout visuals exist.                                                                                                                                                   |
| 17  | Easy to move between cases (next link at the end, header back to Work) | Pass     | Pass     | Pass     | Each case ends with "Next case study →" and then the contact CTA, and the header links to `/#work`.                                                                                                                   |

## Link preview

| #   | Check                                                                | Before                                                         | Evidence                                                                                                                                                                             | Fix                                                                                            |
| --- | -------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 18  | Every page has a 1200×630 OG image with best work, name and headline | **Partial → mostly fixed** (`/about` now has its own OG image) | Home, the case pages and the 404 have one. `/about` has **no** `og:image`, because its `openGraph` override drops the inherited one. The images show name and headline, but no work. | Give `/about` an OG image, and show a key visual in the case OG images once the visuals exist. |
| 19  | Title is "Yaniv Bialik — [role], [location]"                         | **Fail**                                                       | It's currently "Yaniv Bialik · AI engineer: production agents and LLM pipelines".                                                                                                    | Change it to "Yaniv Bialik — AI engineer, [location]". I need your location.                   |
| 20  | Meta description reuses the Home intro                               | **Partial**                                                    | The description is its own sentence, not the hero intro.                                                                                                                             | Reuse the intro chosen in Phase 2.                                                             |
| 21  | PageSpeed Insights gives a fix list                                  | **Blocked**                                                    | Local Lighthouse scores 100 on Perf, A11y and SEO. Real PageSpeed Insights needs a public URL.                                                                                       | Run it after you deploy.                                                                       |

## Other acceptance items

| Check                                                         | Before                                                           |
| ------------------------------------------------------------- | ---------------------------------------------------------------- |
| No banned tagline phrases in rendered copy                    | **Pass** (none found on any route).                              |
| Production build fails on any `[[TODO]]`; dev highlights them | **Pass** (`tests/08`).                                           |
| Story rule: every challenge closes                            | **Not modeled yet.** The schema has no challenge or outcome IDs. |

## What I need from you to continue

1. **`jobs/`:** 3–5 target job descriptions. These drive the intro keywords, the case order and the stack wording.
2. **Your location,** for the title and the intro.
3. **Higher-resolution screenshots** for Support (≥2560px wide).
4. **The Phase 3 interview answers,** starting with Siftt.

---

## Phase 2: Introduction (draft; `jobs/` not provided yet)

Formula: _Name (location) is a [precise role] focused on [2–3 concrete skill areas] in [domain]. Currently [current work], previously [relevant past]._ All facts come from the resume. `[[TODO]]` marks what's missing.

**A (recommended).** Yaniv Bialik ([[TODO: city, country]]) is a full-stack engineer focused on LLM pipelines, AI agents with human handoff, and React/Next.js product UI. Most recently at Siftt.Ai, AI underwriting for commercial real estate; previously PlasBit and ZioNet.

**B.** Yaniv Bialik ([[TODO: city, country]]) is a full-stack developer who ships AI products: document-to-data pipelines, agents that check their own output, and the TypeScript frontends around them. Most recently he took Siftt.Ai from the first investor demo to production.

**C.** Yaniv Bialik ([[TODO: city, country]]) builds AI software for real-estate and finance workflows: document extraction, validation agents and client-facing product flows in React and Python. Most recently at Siftt.Ai; previously PlasBit (crypto payments) and ZioNet.

**Why A:** it matches the resume title ("full stack") while naming the AI work a recruiter screens for, and it doesn't box you into one domain before `jobs/` says which one to target.

**Where it goes:** the Home meta description and `SNIPPETS.md` now reuse the hero's own lines. When you approve an intro, it replaces the `.hero-current` line. The h1 stays unless you also approve changing it, because `tests/01` pins its text.

**Banned phrases:** none appear in rendered copy, and `tests/10-content.spec.ts` enforces it.

## Phase 4: Personality and About (draft)

- **Two qualities to come through** (placeholder until you choose): **production reliability**, through the failure-mode tables, "a person signs off" and agents that check agents; and **bilingual product sense**, through the Hebrew/English email agents and the Hebrew Shorts RTL engine. Both are carried by content and design, never stated as adjectives.
- **About now has:** a short intro, how I work, side projects one line each with links (Israeli Real-Estate Valuation, Form Craft AI, Hebrew Shorts Generator, Marginalia), interests, and the contact CTA. There's no life story.

## Phase 5: Access, NDA, sharing

- No case study is password-protected, so no request-access form was built. Siftt visuals are specified as **synthetic deals only** in every TODO.
- `SNIPPETS.md` is written.

## Phase 6–7

`FEEDBACK.md`, `APPLY.md` and `REVIEW_OUTLINE.md` are written, with `[[TODO]]` slots for the role and company details that would come from `jobs/`.

## After (content pass, so far)

| #     | Before                                       | After                                                                                                                                                     |
| ----- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2     | Header link said "Email me"                  | "Contact" (still `mailto:`)                                                                                                                               |
| 5     | Centered TODO text inside visual slots       | Left-aligned                                                                                                                                              |
| 10–17 | Siftt had no subtitle, challenges or process | Subtitle (with placeholders), 3 "How might we" challenges closed by the story rule, a 0→1 status quo, 5 process stages plus a "what broke / the fix" slot |
| 13    | Siftt stack included unconfirmed Vite/Python | Resume-confirmed stack only; the backend is a TODO                                                                                                        |
| 15    | Visual budget unchecked                      | Every case has ≥ ceil(words / 150) visuals (Scout and Support each got one more slot)                                                                     |
| 19    | Title "Yaniv Bialik · AI engineer: …"        | "Yaniv Bialik — AI engineer, [[TODO: location]]"; subpages are "Yaniv Bialik — …"                                                                         |
| 20    | Meta description written separately          | Reuses the hero's own lines                                                                                                                               |
