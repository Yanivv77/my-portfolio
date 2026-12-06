# Audit: current portfolio (branch `v2`, 2026-11-30)

Measured against a production build (`pnpm build && pnpm start`, port 3210) with the
uncommitted working tree as-is. Screenshots: `screenshots/before/` (full page and
above-the-fold, at 1440×900 and 390×844, for `/` and the 404).

## Stack detected

- Next.js 16.2.9 (App Router, Turbopack), React 19.2, TypeScript strict, Tailwind v4 (`@theme` in `globals.css`, 1,061 lines of mostly hand-written CSS), pnpm 11.
- Content lives in typed TS objects in `src/lib/content.ts` (`server-only`). There is no Zod schema on the content, and there's no MDX.
- Motion: `motion` is installed but unused. Entrance effects are hand-rolled (`AnimatedHeading`, `FadeIn`, an IntersectionObserver in `SiteMotion`). `lenis` and `split-type` are **not** installed.
- Font: Inter via `next/font` (4 weights). The site has no `<img>`; it has two background `<video>`s.
- Deploy target: Vercel (`.vercel/`, `.vercelignore`).
- Tests: 7 Playwright specs in `tests/` written for the previous brief (filter empty state, hero video plays, and so on). Most of them won't apply after this rework.
- Routes: `/` and the 404. Nothing else exists.

## Mobile Lighthouse (3 runs, Lighthouse 12.8.2, default mobile emulation)

| Metric         | Run 1  | Run 2  | Run 3  | Budget   |     |
| -------------- | ------ | ------ | ------ | -------- | --- |
| Performance    | 78     | 81     | 77     | ≥ 90     | ❌  |
| Accessibility  | 100    | 100    | 100    | ≥ 95     | ✅  |
| SEO            | 100    | 100    | 100    | ≥ 95     | ✅  |
| Best Practices | 100    | 100    | 100    | —        | ✅  |
| LCP            | 4.2 s  | 4.5 s  | 4.8 s  | < 2.5 s  | ❌  |
| CLS            | 0      | 0      | 0      | < 0.1    | ✅  |
| TBT            | 340 ms | 200 ms | 260 ms | < 200 ms | ❌  |
| FCP            | 0.8 s  | 0.8 s  | 0.8 s  | —        |     |

- **JS shipped on Home:** 156.7 KB transferred across 10 scripts. That's under the 200 KB budget, but adding lenis, split-type and motion will eat into the headroom.
- **Total page weight:** 9.0 MB.
- **LCP element:** `p.kicker`. The `<h1>` doesn't qualify because every character is rendered at `opacity: 0` until React hydrates and a 200 ms timer fires.

**10 largest assets**

| Size     | Type   | Asset                                            |
| -------- | ------ | ------------------------------------------------ |
| 6,896 KB | video  | `/hero-bg.mp4` (decorative, autoplays on mobile) |
| 1,391 KB | video  | `/sections-bg.mp4` (decorative)                  |
| 316 KB   | image  | `/hero-poster.jpg`                               |
| 139 KB   | image  | `/sections-poster.jpg`                           |
| 70 KB    | script | framework chunk                                  |
| 48 KB    | font   | Inter woff2                                      |
| 38 KB    | script | app chunk                                        |
| 26 KB    | other  | `favicon.ico`                                    |
| 13 KB    | script | chunk                                            |
| 10 KB    | css    | stylesheet                                       |

## Acceptance criteria: current state

| #   | Criterion                                                                         | Result         | Evidence                                                                                                                                                                                                                     |
| --- | --------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Name, positioning line and first case-study card above the fold at both viewports | ❌ **Fail**    | The name is visible. The positioning line doesn't exist (the H1 reads "Full-stack apps, AI where it counts."). The first project card starts at y = 1318 px on desktop (900 px viewport) and y = 1212 px on mobile (844 px). |
| 2   | Visible `mailto:` in header **and** footer on every page                          | ❌ **Fail**    | Home passes (1 in nav, 2 in footer). The 404 has no header, no footer and no mailto. Home has no `<header>` element; the nav sits inside the hero `<section>`.                                                               |
| 3   | Case-study card `href`s are internal                                              | ❌ **Fail**    | Both cards link off-site: `israeli-rental-property-pricing-pre.vercel.app` and `form-craft-ai.yanivv77.workers.dev`.                                                                                                         |
| 4   | Case-study pages render every `data-section` in order                             | ❌ **Fail**    | No `/work/[slug]` route exists.                                                                                                                                                                                              |
| 5   | No console errors or failed requests                                              | ⚠️ Pass on `/` | Zero errors and zero failed requests on Home. The 404 logs its own expected 404 document response, so the test will need to allow that one.                                                                                  |
| 6   | Reduced motion: all content visible, no smooth-scroll or split-text code runs     | ❌ **Fail**    | H1 characters do become visible. But 9 text elements still sit at `opacity: 0` until they're scrolled into view (reveals only switch to fades, they aren't removed), and the hero video keeps autoplaying (`paused: false`). |
| 7   | Keyboard reachable, visible focus                                                 | ✅ Pass (Home) | 19 tab stops, each with a 2 px solid outline, in logical order, with no trap.                                                                                                                                                |
| 8   | Lighthouse budgets                                                                | ❌ **Fail**    | Perf 77–81, LCP 4.2–4.8 s, TBT 200–340 ms (see the table above).                                                                                                                                                             |
| 9   | Zod validation of case studies at build                                           | ❌ **Fail**    | No schema. `Project` is a plain TS type.                                                                                                                                                                                     |
| 10  | `[[TODO]]` highlighted in dev, production build fails while any remain            | ❌ **Fail**    | Not implemented.                                                                                                                                                                                                             |

**Score: 1 pass, 1 partial, 8 fail.**

## Findings ranked by impact on the 60-second reader

1. **The site sells the wrong person.** The title, H1, kicker, meta description and "Open to" line all say _frontend & full-stack developer, AI where it helps_. Siftt and Scout, the two strongest proofs for an AI-engineer role, don't appear anywhere. A hiring manager sorting AI-engineer applicants would file this under "web dev" within 5 seconds. _Fix: content and positioning (slices 1–3)._
2. **No work is visible in the first viewport.** A full-screen decorative city video takes up the whole fold at both sizes. The first project appears after roughly 1.5 screens of scrolling. _Fix: compress the hero so the first card's poster peeks above the fold._
3. **Cards send the reader off-site,** to live demos with no framing: no problem statement, no role, no architecture, no results. The reader leaves and doesn't come back. _Fix: internal case-study pages, with live and repo links inside them._
4. **There's no evidence of engineering depth.** No case-study pages, no architecture, no failure modes, no metrics. For an AI-engineer screen, a failure-modes section is the differentiator, and it's absent.
5. **Text is hidden until JavaScript runs.** The H1 renders per character at `opacity: 0` and only fades in after hydration plus 200 ms plus a stagger. The lead and CTAs wait 800–1,200 ms. This is the root cause of the 4.2–4.8 s LCP, and it breaks the "text visible on first paint" rule.
6. **Page weight is 9 MB, most of it decorative video.** `hero-bg.mp4` is 6.9 MB and autoplays on mobile data; `sections-bg.mp4` adds 1.4 MB. Neither shows any work. A demo video earns its bytes; scenery doesn't.
7. **Canonical and OG URLs point to `http://localhost:3000`** in this build, because `.env.local` sets `NEXT_PUBLIC_SITE_URL` to localhost. Please confirm the Vercel production env has the real domain. I can't verify it from here.
8. **SEO gaps:** no `Person` JSON-LD, the sitemap lists only `/`, and the meta description has the same off-target positioning.
9. **Reduced motion is incomplete:** the background video doesn't pause and reveals stay hidden until scroll (criterion 6).
10. **Noise for a 2-item list:** a search filter ("2 / 2") over two projects, a "magnetic" email link, and an "Approach" section that belongs on `/about`.
11. **The 404 has no header or footer,** so there's no contact path from a dead link.
12. **Housekeeping:** `next.config.ts` hard-codes a WSL host IP in `allowedDevOrigins`. `BRIEF.md` (the Awwwards brief built around a cinematic video hero) contradicts the new spec on several points, and Playwright tests written for that brief will fail by design once the hero and filter change.

## What already works (keep)

- Accessibility 100, CLS 0, no console errors, skip link, solid focus rings, semantic landmarks in the footer.
- Server Components by default with small client islands. Data stays in `src/lib` behind `server-only`.
- `opengraph-image.tsx`, `robots.ts` and `sitemap.ts` are already wired, so they only need extending.
- The writing voice in the bio is plain and first-person. That's a good base to build on.
