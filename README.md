# Yaniv Bialik: portfolio

The source of my portfolio: a full-stack developer's site with three case studies
(Israeli Real-Estate Valuation, AI Customer Support, FormCraftAI), each told through its
problem, the system's architecture and decisions, its results and the ways it fails.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript in strict mode
- Tailwind CSS v4 with hand-written CSS on design tokens
- Lenis for smooth scrolling; CSS scroll timelines and View Transitions for
  motion
- Zod schemas for all content
- pnpm

## How it's built

- **Server Components by default.** Client code is limited to small leaves
  that need the browser: the Selected work controller, the scroll-driven
  ring hand-off, the motion runtime and the demo video.
- **Content is data.** Every case study is a typed object
  (`src/lib/case-studies/`) validated by a Zod schema at build time. Missing
  facts are written as `[[TODO: …]]` markers: they're highlighted in
  development and collapse in production, so the live site never shows an
  invented number or a placeholder.
- **One source for design values.** Colors (OKLCH), type, spacing and motion
  live only in `src/styles/tokens.css`, `src/lib/color-tokens.ts` and
  `src/lib/motion-tokens.ts`. `pnpm lint:tokens` fails on a raw value
  written anywhere else, and checks every text color pair against WCAG AA
  contrast.
- **Motion is documented.** Every animation carries a `motion-id` that is
  listed in `MOTION.md`, with its trigger, timing and reduced-motion
  behavior. Under `prefers-reduced-motion` nothing moves.
- **Metadata.** Per-page Open Graph images generated at build time,
  canonical URLs, a sitemap, and schema.org JSON-LD (Person, ProfilePage and
  one CreativeWork per case study).

## Running it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # production build
pnpm start        # serve the build
```

Checks:

```bash
pnpm typecheck
pnpm lint
pnpm lint:tokens  # raw design values + AA contrast
```

Set `NEXT_PUBLIC_SITE_URL` to the deployed address for canonical URLs and
link previews (on Vercel it falls back to the production domain).

## Layout

```
src/app/            routes: Home, About, /work/[slug], 404, OG images
src/components/     shared UI (header, contact, portrait, demo video)
src/lib/            content, case studies, tokens, JSON-LD, site config
src/styles/         design tokens
public/media/       encoded images and video
docs/notes/         working notes: briefs, audits, missing content
```

`PRODUCT.md` describes who the site is for and its design principles.

## Adding a project to Selected work

The number of scenes comes from the data, so nothing counts them by hand.
Search for `idearank` to see every place a project is registered. IdeaRank
itself is in Other work for now: its files stay, but it's left out of the list in
`src/lib/case-studies/index.ts` and `next.config.ts` redirects its page.

From five projects on, the round buttons take rows of three on wide screens, and
phones show only the current project's name under them (`.showcase-nav` in
`globals.css`).

**Files that need an entry**

1. `src/lib/case-studies/<slug>.ts`: the case study. Start with a comment that
   names its sources, close every challenge with a `resolves`, and use
   `todo("…")` for facts you don't have. Give it a `shortTitle` if the title
   takes more than two lines under its round button.
2. `src/lib/case-studies/index.ts`: its place in the order. The Home scenes,
   "next case study", the sitemap and the share image follow from it.
3. `src/lib/case-visuals.ts`: a new `World`, its artwork in `ART`, and its two
   steps, round button and teaser in `VISUALS`.
4. `src/lib/color-tokens.ts`: `world-` and `glow-` colors, a small step
   of the same navy with the same orange glow.
5. `src/app/globals.css`: every `data-world` block, including the phone ones
   that place the artwork (`object-position` and `--cx`).
6. `src/components/bg/runtime.ts`: its glow in `WORLDS`.
7. `scripts/check-tokens.mjs`: its three pairs in `TEXT_PAIRS`.
8. `docs/notes/MISSING_CONTENT.md`: what's missing and how the screens were made.
9. `src/lib/content.ts`: remove it from `otherWork` if it's listed there.
10. This file: the number and names of the case studies.

**Images and video** (made-up data only; a replaced image gets a new file name)

| File in `public/media/`        | Size                                                                    |
| ------------------------------ | ----------------------------------------------------------------------- |
| `hero/sites/<name>.webp`, two  | 16:9, at least 1700 px wide: the site in use, one step each             |
| `hero/<world>-mark-v2.webp`    | 256 × 256: a 3D icon, one orange object with ivory and blue on navy     |
| `hero/<artwork>.jpg`           | 1920 × 1080: dark slate-blue, one orange object in a ring, ~65% across  |
| `work/<slug>/demo.mp4`         | 10 to 30 s, silent, about 3 MB or less                                  |
| `work/<slug>/poster.png`       | One frame of the demo, at the demo's size                               |
| `work/<slug>/film-*.mp4`       | Optional, with speech: 720 × 1280, about 2 MB, English `.vtt` subtitles |
| `work/<slug>/<screen>.png`     | 1920 × 1080: at least three real screens                                |

**Checks**

- `pnpm lint`, `pnpm lint:tokens`, `pnpm typecheck`, `pnpm format:check`, `pnpm build`
- In a browser at 1440, 1024, 768, 390 and 360 px, and with reduced motion:
  every scene in Selected work and the new case page. Look for sideways
  scrolling, console errors, and names under the round buttons that are cut or
  touch each other.
- Scroll from the first project to the last. The length of each stretch is
  `--scene-run` in `src/styles/tokens.css`.
