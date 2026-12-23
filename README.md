# Yaniv Bialik: portfolio

The source of my portfolio: a full-stack developer's site with three case studies
(Israeli Real-Estate Valuation, AI Customer Support, IdeaRank), each told through its problem, the
system's architecture and decisions, its results and the ways it fails.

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
