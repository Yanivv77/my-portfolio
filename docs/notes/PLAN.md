# Plan: AI-engineer portfolio upgrade

Status: **approved and implemented** (2026-11-30).

Your decisions:

1. Role: my pick, **AI engineer**.
2. Projects: use all of them. Siftt, Scout and **AI Customer Support** became the three case studies (AI Customer Support was stronger than Real-Estate Valuation: it has evals, human handoff and a real demo recording). Everything else went to "Other work".
3. Email: `yanivv77@gmail.com`.
4. Siftt: public, synthetic data only, no password gate.
5. Videos: **keep them**, re-encoded to be sharp.
6. Facts come from the resume and the project READMEs.
7. Add dependencies as needed, verified with Playwright.

How the plan changed during the build:

- The hero video is now a fixed, full-viewport backdrop. A half-height media element always became the LCP element and blew the 2.5 s budget, while full-viewport media is treated by Chrome as a background, so the headline stays the LCP. See the final summary.
- Criterion 8 uses the `lighthouse` Node API from a Playwright test (median of 3 runs), not `@lhci/cli`.

The original plan as approved follows.

Each slice ships end to end (content → layout → motion → its Playwright tests green) before the next one starts.

## Information architecture

| Route          | Status  | Notes                                                                                     |
| -------------- | ------- | ----------------------------------------------------------------------------------------- |
| `/`            | rework  | Intro, case-study cards, "Other work", contact                                            |
| `/work/[slug]` | **new** | `siftt`, `scout`, plus an optional third. Statically generated via `generateStaticParams` |
| `/about`       | **new** | Absorbs the "Approach" block currently on Home                                            |
| 404            | keep    | Gains the shared header and footer                                                        |

Merges and removals: the Home "Approach" section moves to `/about`. The project filter (`WorkFilter`) is removed, since a 2–3 item list doesn't need search. Nothing else exists to merge.

A shared `SiteHeader` and `SiteFooter` in the root layout put a `mailto:` link in both on every page, the 404 included.

## Slices

### Slice 0: Foundations (no visible UI change yet)

- **Content schema.** `src/lib/case-studies/schema.ts` holds one Zod schema covering hero, demo, meta, problem, before, architecture (diagram plus 3–5 decisions with trade-offs), result, impact, failure modes and learnings. Content is typed TS objects, which matches the current stack; MDX isn't needed. Parsing happens at module load, so a bad entry fails `next build` (criterion 9).
- **TODO system.** A `todo("…")` helper and `<Todo>` component render `[[TODO: …]]` with a visible highlight in dev. A `src/lib/todo-guard.ts`, called at module load when `NODE_ENV=production`, throws if any `[[TODO` string remains in the content, so `pnpm build` fails (criterion 10). `MISSING_CONTENT.md` is written from the same list.
- **Motion tokens.** `src/lib/motion-tokens.ts` is the one place for durations, easings and spring configs.
- **Dependencies.** Add `lenis` and `split-type`, which the spec mandates; `motion` is already installed. Add `@lhci/cli` as a devDependency for criterion 8. All of these go in via `pnpm add`.
- **Tests.** The old specs are tied to the previous brief, so I'll retire them: `states.spec` (filter, hero video) and parts of `reduced-motion` and `keyboard`. `tests/acceptance/*.spec.ts` will cover criteria 1–10. Per AGENTS.md, test files are never committed unless you ask, and I'm not committing anything anyway.
- Files: `src/lib/case-studies/*`, `src/lib/motion-tokens.ts`, `src/components/Todo.tsx`, `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`, `src/app/layout.tsx`, `package.json`, `playwright.config.ts`, `tests/`.

### Slice 1: Home, the first 15 seconds

- Hero: name, a one-line positioning statement (draft below), email CTA. Everything is server-rendered and visible on first paint. Split-text animation runs only after hydration and never starts from hidden: lines animate from about 0.6 opacity plus a small y offset. It's skipped entirely under reduced motion.
- The hero gets short enough that the **first card's poster image and title sit above the fold** at 390×844 and 1440×900.
- Cards in the order Siftt → Scout → [third]: poster (`next/image`, priority on the first), title, a one-line outcome with a number or `[[TODO]]`, linking to `/work/<slug>`.
- "Other work" is a compact one-line-per-item list: Israeli Real-Estate Valuation and Form Craft AI (unless one of them becomes the third case study).
- Contact block.
- **Remove both decorative background videos** (8.3 MB) and their posters. This is the biggest LCP and weight fix.
- Lenis smooth scroll goes in a small client component, disabled under reduced motion.
- Files: `src/app/page.tsx`, `src/app/_components/*` (Hero rewritten; Work → `CaseCards` + `OtherWork`; delete `WorkFilter`, `AnimatedHeading`, `FadeIn`, `Magnetic`, `SectionVideo`, `Outro`), `src/app/globals.css`, `src/lib/content.ts`.
- Tests: criteria 1, 2, 3, 5, 6, 7 on `/`.

Draft positioning line:

> **I build production AI agents and LLM pipelines.**
> Currently: Siftt, AI underwriting for real estate.

### Slice 2: Case-study template + Siftt

- `src/app/work/[slug]/page.tsx` with `loading.tsx` and `error.tsx` (using `unstable_retry`), plus `generateStaticParams`, `generateMetadata`, and an `opengraph-image.tsx` per case study.
- The template renders the ten `data-section` blocks in the required order, followed by "Next case study →" and a contact CTA.
- Demo block: `<video muted loop playsInline preload="none" poster>` with MP4 + WebM sources, lazy-mounted when it enters view, with a text alternative. Until you supply recordings, it shows a `[[TODO]]` poster slot.
- Architecture diagram: hand-written inline SVG, so no new dependency.
- Siftt content comes only from the seed facts; everything else is `[[TODO]]`.
- **Confidentiality gate** (only if you want it, see the open questions): `src/proxy.ts` (Next 16's renamed middleware) with an HTTP Basic or cookie password checked against an env var, scoped to `/work/siftt`. I'll flag it to you either way.
- Files: `src/app/work/[slug]/*`, `src/app/work/_components/*`, `src/lib/case-studies/siftt.ts`.
- Tests: criteria 4, 9, 10, plus 2, 5 and 7 on this route.

### Slice 3: Scout (+ third case study)

- Content files only, since the template is already done. Scout uses the seed facts; the rest is `[[TODO]]`.
- Tests: the same suite, parameterized over every slug.

### Slice 4: About

- `src/app/about/page.tsx` with `loading.tsx` and `error.tsx`: intro (AI systems and real-estate tech), how I work, side projects, interests, contact. The voice is reused from the current bio; anything new and personal is `[[TODO]]`.

### Slice 5: SEO and sharing

- A unique `title` and `description` per page, `alternates.canonical` per page, `Person` JSON-LD on Home, a sitemap covering every route, and an OG image per case study.

### Slice 6: Performance gate + polish

- `lighthouserc` with the budgets as assertions (mobile: perf ≥ 0.9, a11y ≥ 0.95, SEO ≥ 0.95, LCP < 2500, CLS < 0.1, TBT < 200), run against `pnpm start`. Criterion 8 runs through `@lhci/cli` wrapped in a Playwright test.
- Check the JS budget with a script that sums gzipped first-load chunks for `/`.
- Skills pass: `ui-ux-pro-max` (layout and UX review), then `impeccable` (final polish). `humanizer` and `ai-seo` **aren't installed** in this environment, so I'll do those passes by hand. I'm skipping `cinematic-sites` because the direction is moving _away_ from cinematic.
- Capture `screenshots/after/`, write the final summary.

## Design direction

- **The one signature:** the display-scale name and positioning statement in a single bold typeface, nothing else loud. Inter is a safe default, so I'll propose one characterful variable face via `next/font` (decided in slice 1, shown to you in screenshots).
- Palette: near-black, off-white, plus one accent, checked for AA. That's well under the 3-colour cap.
- Motion: split-text on the hero H1 only, Lenis scroll, gentle reveals. None of it is allowed to hide content.

## Risks

1. **The production build will fail until every `[[TODO]]` is filled** (criterion 10, working as designed). That means **Vercel deploys from this branch will fail** until `MISSING_CONTENT.md` is cleared. Keep deploying from `main` meanwhile.
2. **Demo videos can't be produced by me.** Siftt needs a screen recording on synthetic deals and Scout needs a live agent run. Until then, demo sections show a TODO poster, which also keeps the build red.
3. **Lighthouse variance under WSL** is ±4 points between runs. I'll gate on the median of 3 runs and leave headroom (target ≥ 93).
4. **The JS budget:** adding lenis (~5 KB), split-type (~4 KB) and motion (~30 KB+, depending on what's imported) on top of 157 KB leaves little headroom. I'll use the `motion/mini` or `animate` APIs and load split-type only on the client after paint.
5. **Removing the hero video** is a big visual change from the current site. It's justified by the spec (typography as hero, LCP, weight), but it's your call.
6. **Retiring the old tests** loses some coverage (axe scan, no long tasks). I'll fold the axe scan and the CLS check into the new suite rather than drop them.

## Open decisions (needed before slice 1)

1. **`[TARGET ROLE]`**, which shapes the positioning line, title and meta description.
2. **`[THIRD CASE STUDY or "none"]`.** Candidates in the repo: _Israeli Real-Estate Valuation_ (strong fit: real estate plus an LLM, with "code does the numbers, AI does the words") or _Form Craft AI_. Whatever isn't picked goes into "Other work".
3. **Email:** use `yanivv77@gmail.com` (from `src/lib/content.ts`)?
4. **Siftt gating:** a public page with synthetic data only, or password-protected?
5. **Hero video:** OK to remove both decorative videos?
6. **Sources:** may I read `../job-browser` (is that Scout?) and `../Resume` to pull real facts? Without them, almost every metric and detail will be `[[TODO]]`.
7. **New dependencies:** OK to add `lenis`, `split-type` and `@lhci/cli`?
