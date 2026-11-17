# Design audit: before

Phase 0 baseline for the visual and motion revamp. It covers the current editorial-serif build (Bodoni Moda, Geist and Geist Mono on paper white, with a red accent).

**Captures** are in `screenshots/before/`:

- `home-{1440,390}-fold.png` and `home-{1440,390}-full.png`: Home stills.
- `home-scroll-{1440,390}.webm`: load, then a scroll to the bottom.
- `card-to-case-{1440,390}.webm`: a click from a card through to its page, then back.
- `hover/*.png` and `hover-1440.webm`: a hover over every link and button on Home and the Support case study.

## Lighthouse (mobile, median of runs, `tests/07-lighthouse`)

| Route                       | Perf | A11y | SEO | LCP    | CLS | TBT   |
| --------------------------- | ---- | ---- | --- | ------ | --- | ----- |
| `/`                         | 100  | 100  | 100 | 761 ms | 0   | 46 ms |
| `/work/siftt`               | 100  | 100  | 100 | 760 ms | 0   | 59 ms |
| `/work/scout`               | 100  | 100  | 100 | 761 ms | 0   | 67 ms |
| `/work/ai-customer-support` | 100  | 100  | 100 | 759 ms | 0   | 36 ms |
| `/about`                    | 100  | 100  | 100 | 760 ms | 0   | 66 ms |

## Findings, ranked by impact

### 1. Motion that breaks the new rules

- **Hero headline:** the h1 is split into words and each word animates color and a rise on load (`MotionRuntime` ignite). The new rule is that the headline is static on first paint, and any split text goes by line, below the fold.
- **Easing:** the curve is `cubic-bezier(0.23,1,0.32,1)` plus a second "settle" curve. The spec wants one `ease.out` of `0.22,1,0.36,1`, plus `ease.drawer`.
- **Ad-hoc easings:** CSS uses the bare keywords `ease-out` (18×) and `ease` (2×) next to the tokens.
- **Duration tokens:** they are `fast .16 / base .3 / slow .6 / hover .2 / ignite .9`, which don't match the spec's `micro .12 / ui .2 / panel .28 / reveal .6`. `160ms` is also hard-coded once.
- **Press feedback:** only `.btn` has an `:active` scale. Cards, nav links, the copy chip and other-work rows have none.
- **Card → case study:** the navigation is a hard cut, with no shared-element transition.

### 2. Color is not tokenized end to end

- **Format:** 10 hex and 10 one-off `rgba()` values; none are OKLCH.
- **Leftovers:** the amber values (`#c98a2c`, `#6b4000`, `rgba(201,138,44,…)`, `rgba(240,179,90,…)`) remain from the old dark theme in the diagram and TODO styles. They are a second accent next to red `#c8321b` and teal `#1f7a66`.
- **Missing tokens:** there is no custom `::selection` token.

### 3. Radius and shadow sprawl

- **Radius:** 7 distinct values: `0`, `3px`, `4px`, `8px`, `10px`, `999px`, `50%`, plus `var(--radius)` and `calc(var(--radius) - 4px)`. The spec allows at most 2.
- **Shadow:** all shadows are inset 1px hairlines in 5 colors. There are no elevation levels, so card hover can't "raise one level".

### 4. Type scale leaks

- **Raw font sizes:** 9 declarations bypass the `--text-*` scale: five separate display `clamp()`s, plus `1.75rem`, `1.25rem`, `1.0625rem` and `0.75rem` (2×).
- **Labels below 14px:** `--text-xs` renders at 13px, which also fails the book checklist. It's used by the hero fact `dt`, `.other-year` (12px), `.copy-chip`, the footer base, `.diagram-kind`, `.timeline-period` and `.video-toggle`.

### 5. Spacing has no scale

There are about 36 distinct padding, margin and gap values, including `0.35rem`, `0.45rem`, `0.65rem`, `0.85rem`, `1.1rem`, `1.2rem`, `1.4rem` and `2.75rem`. Section gaps vary per section; there's no single rhythm token.

### 6. Missing interaction states

- **`:focus-visible`:** a global rule covers everything, plus custom rules on `.skip-link`, `.card` and `.section-nav a`.
- **`:active`:** only `.btn` has one.
- **Disabled:** there are no disabled styles anywhere. The copy button has none while it shows "Copied".
- **Link underline:** colour-only on hover. The offset and thickness aren't tokens.

### 7. Layout grid

There's no explicit 12- or 4-column grid. Each section sets its own `grid-template-columns`, for example hero `8fr/4fr` and cards `5fr/7fr`.

### 8. Media

- **Retina sharpness:** the Support images are 1280px (poster) and 1920px wide but render at 1216px. They aren't 2×.
- **Aspect ratios:** `16/10`, `16/9` and `4/5` are mixed, and there's no single frame treatment.

### Kept (already right)

- Hover motion is gated behind `(hover:hover) and (pointer:fine)`.
- Everything animates transform or opacity only.
- Reduced motion is honored everywhere.
- CLS is 0.
- No banned patterns (preloader, count-up, custom cursor, marquee).

## After (direction B, "Dark instrument")

**Captures** are in `screenshots/after/`, named as in `before/`, plus `trace-loop-1440.webm`.

### Lighthouse (mobile, median)

| Route                       | Perf | A11y | SEO | LCP before → after | CLS | TBT before → after |
| --------------------------- | ---- | ---- | --- | ------------------ | --- | ------------------ |
| `/`                         | 100  | 100  | 100 | 761 → 759 ms       | 0   | 46 → 44 ms         |
| `/work/siftt`               | 100  | 100  | 100 | 760 → 759 ms       | 0   | 59 → 82 ms         |
| `/work/scout`               | 100  | 100  | 100 | 761 → 757 ms       | 0   | 67 → 73 ms         |
| `/work/ai-customer-support` | 100  | 100  | 100 | 759 → 907 ms       | 0   | 36 → 38 ms         |
| `/about`                    | 100  | 100  | 100 | 760 → 758 ms       | 0   | 66 → 68 ms         |

All routes are still far inside the budgets (LCP < 2.5 s, TBT < 200 ms, CLS < 0.1). The Support LCP rose about 150 ms: its poster now sits inside the view-transition wrapper.

### Fixes, by finding

| #   | Before                                                                                                                                                          | After                                                                                                                                                                                                                                                                                                                                                                                                           |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The headline animated word by word on load; easing `0.23,1,0.32,1` plus a "settle" curve; bare `ease`; press feedback on `.btn` only; no card → case transition | The headline is static: it's the LCP element. One `ease.out` `0.22,1,0.36,1` and one `ease.drawer`. Durations are `micro .12 / ui .2 / panel .28 / reveal .6`, and exits run ×0.8. Press feedback covers buttons, chips, nav email, video toggle and cards. The shared-element morph from card to case study uses React `<ViewTransition>`. Every animation is listed in `MOTION.md`, and a test enforces that. |
| 2   | 10 hex and 10 `rgba()` colors, two accents                                                                                                                      | One OKLCH palette in `src/lib/color-tokens.ts`, with one accent, teal for "human" and amber for TODOs only. OG images and theme-color are generated from it. 18 text pairs are checked at ≥ 4.5:1 (lowest 6.2:1).                                                                                                                                                                                               |
| 3   | 7 radii, shadows only as hairlines                                                                                                                              | 2 radii (`--radius`, `--radius-pill`), 2 elevation levels (`--shadow-1/2`), and hairline edges as tokens. Card hover raises one level.                                                                                                                                                                                                                                                                          |
| 4   | 9 raw font sizes, labels at 12–13px                                                                                                                             | Everything is on the `--text-*` scale. The smallest text is 14px.                                                                                                                                                                                                                                                                                                                                               |
| 5   | About 36 spacing values                                                                                                                                         | An 8-step 4px scale (`--space-1…8`), one `--section-gap` for every section, and layout tokens (`--header-h`, `--tap`, `--scroll-offset`).                                                                                                                                                                                                                                                                       |
| 6   | `:active` on `.btn` only, no disabled styles, color-only link hovers                                                                                            | Press on everything pressable, a disabled style, an underline-draw on UI links (transform only), and offset and thickness as tokens.                                                                                                                                                                                                                                                                            |
| 7   | No real grid                                                                                                                                                    | A 12-column desktop / 4-column phone grid (`--grid-cols`, `--grid-gap`). The hero sits on it with a subgrid fact strip, and the columns are drawn as hairlines.                                                                                                                                                                                                                                                 |
| 8   | Support media at 1×                                                                                                                                             | **Still open.** It needs higher-resolution captures (≥ 2560px wide) from Yaniv.                                                                                                                                                                                                                                                                                                                                 |

### Also new

- **Hero agent trace:** a recorded Scout run, replayed while in view. It pauses on hover, focus, an off-screen scroll or a hidden tab, and has a Pause/Play button. It shows the final state under reduced motion. The data is a Zod-validated `content/traces/scout.json`, currently a TODO placeholder.
- **Header:** hides on scroll down and returns on scroll up. The hairline appears after 8px.
- **Fonts:** Bodoni is gone. Geist covers display and text, and Geist Mono covers data. That's one font family fewer.
- **Favicon set** (`icon`, `apple-icon`) generated from the palette, replacing the default Next.js favicon.
- **`/about` OG image**, a designed 404 status line and a loading state.
- **`pnpm lint:tokens`** fails on any raw color, spacing, radius, shadow, font-size, duration or easing value outside the token files.
- **`tests/09-revamp.spec.ts`** covers:
  - first-paint visibility and the LCP element having no animation
  - CLS < 0.1 with motion on
  - the trace's static final state under reduced motion
  - no long tasks at 4× CPU
  - the view transition forward and back, plus the fallback
  - the token gate
  - `MOTION.md` coverage
