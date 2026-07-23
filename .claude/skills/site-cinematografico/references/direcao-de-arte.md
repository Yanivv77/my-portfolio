<!-- Cinematic Website · © 2026 Labrego IA · LBG-SC-2026-v1 -->
# Art Direction: the site must not look like AI-made

## What reveals "made by AI" (forbidden)

**Visual**
- Generic purple/neon blue gradient, blurred "blob" in the background, glow on everything.
- Loose rectangular image with rounded corner and shadow. Every section image uses `.arte` with mask (`--right`, `--left` or `--background`).
- Emoji icon, generic library icon on every card, grid of 3 identical cards with icon + title + 2 lines repeated multiple times.
- Everything centered. Alternate: text on left / art on right, then the reverse, then full.
- Inter/Roboto/Poppins font in title. Title calls for serif or grotesque with personality.
- Loose text over photo. All text lives inside a `.painel` (glass card), including opening moments.
- Stack of titles (over-title + title + subtitle saying the same thing). One title per section; numeric label `01`, `02` suffices as marker.

**Copy**
- Banned words: "transform", "revolutionize", "elevate", "unlock", "boost", "journey", "complete solution", "innovative", "cutting-edge", "unique experience", "next level", "not just X, it’s Y".
- Excessive em dashes (—), lists of three adjectives, rhetorical question in title.
- Invented numbers, awards, clients or testimonials. If user didn’t provide, it doesn’t exist.
- Write as the business owner would speak to a good client: concrete, with niche nouns (dish name, technique, neighborhood, material).

## Section structure (well defined)

Each section has: 1 numeric label, 1 title (h2), 1 block of text or list, 1 own artwork. Minimum height of one screen on desktop. Suggested order, adapt to niche:

1. **Cinematic opening** (scroll video, 3 text moments, CTA on last)
2. **About / Manifesto** (art on right)
3. **What we do** (dissolved background art + cards)
4. **How it works / Process / Menu / Portfolio** (art on left)
5. **Proof** (only with real testimonials/numbers; omit if none)
6. **Contact** (form + soft background art)
7. **Footer** (panel with project brand name, city and year)

## Palette and fonts

- Start from client identity. Without identity, derive from concept: 1 background (almost warm black or off-white), 1 text, 1 accent. No 5 colors.
- `--background` in CSS must be **exactly** the color cited in image prompts; that’s what makes the image blend into the background.
- Dark theme → `--mix: lighten`. Light theme → `--mix: multiply`.
- Google font pairs that work:
  - Sophisticated/gastronomy/fashion: **Fraunces** + **Inter Tight**
  - Architecture/premium tech: **Instrument Serif** + **Geist** (or **Manrope**)
  - Health/esthetic/wellness: **Cormorant Garamond** + **Figtree**
  - Sports/automotive/industry: **Archivo** (expanded, 600) + **Archivo** 400
  - Childlike/affectionate: **Bricolage Grotesque** + **Nunito Sans**
- Replace the `<link>` of fonts in `index.html` and the tokens `--font-title`/`--font-text`.

## Opening rhythm

- `--height` of `.cine` between 380vh and 500vh: less is rushed, more tires.
- 3 moments: (1) who we are / impactful phrase with h1, (2) concrete differential, (3) invitation + button.
- Moments follow the video script: text appears when the image reaches what it talks about.

## Logo

- With logo: SVG or transparent PNG at top (34px height) and footer. Dark logo on dark theme: apply `filter: invert(1)` only if brand is monochrome; otherwise, request light version.
- Without logo: name in `.marca-texto` with title font. Do not invent logo with AI.

## Visual checklist (check screenshots before delivery)

- [ ] No image shows corner, border or straight crop.
- [ ] No text outside panel.
- [ ] Text contrast readable over video at all moments.
- [ ] At 390px width nothing overflows sideways and WhatsApp button does not cover send button.
- [ ] Video scrolls smoothly in both scroll directions.
