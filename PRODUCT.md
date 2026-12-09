# Product

## Register

brand

## Users

Recruiters and hiring managers for full-stack roles, especially on products with AI in them. They arrive from a job application, LinkedIn or a referral link, often on a laptop between other candidates, sometimes on a phone. They scan for under a minute: who is this, what level, what stack, is there proof. Engineers on the hiring panel come second and read one case study in depth.

## Product Purpose

Yaniv Bialik's portfolio. It exists to get him interviews for full-stack developer roles by showing, not claiming, that he ships production SaaS end to end, including the AI inside it: agents and LLM pipelines with evals, typed boundaries and human handoff. Success is a recruiter knowing his role, years and stack in seconds, and an engineer finishing a case study convinced he thinks about failure modes.

## Brand Personality

Calm, precise, confident. A Swiss-Japanese design-school sensibility: strict grid, hairline rules, big clean type, one orange accent, a lot of air, on a deep slate-blue ground lit by slow, drifting fields of light. The voice is plain first-person, written for the people who hire. The hero is his portrait inside a ring of warm light; the one moment of spectacle is that ring travelling from the person to the work as the page scrolls, where it becomes the first case study's ring. Everything else whispers.

## Anti-references

- Generic developer templates: centered hero, gradient blob, "Hi, I'm X 👋", skill-bar charts.
- SaaS landing-page clichés: hero-metric tiles, identical icon-card grids, glassmorphism as UI chrome (the case studies' rendered glass objects are imagery, not interface).
- Busy "creative coder" sites where motion hides the content or slows the reader down.
- Neon cyberpunk "AI" visuals (glowing brains, circuit boards, purple gradients).

## Design Principles

1. **Show, don't claim.** Case studies lead with measured results, his real system and its failure modes; the AI Customer Support case replays real decisions from its test set.
2. **Recruiter in five seconds.** Role, experience, stack and the way to the work are readable before any motion finishes.
3. **One signature, and the room's light points at it.** The ring of light (portrait to work) is the signature. Behind every page the grid itself lets the light in: the hairline under the header is a louvre whose slats are the 12 columns, and a light above the page falls through it as a fan of shafts through haze, aimed at the page's subject (the portrait, or the case study's render). The shafts that reach the ring warm toward its colour, and the ring answers: its glow rises while the light is on it. On arrival the slats ease open left to right over about two seconds and the light rises with them; then fine dust drifts in the light. It never reacts to the pointer: the light only breathes slowly, as if clouds passed its source. The light ends at its subject and never runs into text: over every text block it drops to a fifth, so every text colour keeps AA at every moment (measured, including the intro's peak). One ink family for the ground; the light is amber, deepening toward the orange accent as it falls, so it belongs to the ring's warmth. Dust drifts only in that light, around the subject. Still and settled under reduced motion; without a GPU, a still CSS version of the same light. The rest is grid, rules and type.
4. **Facts or a visible TODO.** No invented numbers; missing facts stay as highlighted TODOs until supplied.
5. **Fast is part of the look.** Mobile Lighthouse 100, LCP under 1 s, no layout shift.

## Accessibility & Inclusion

WCAG 2.2 AA: body text ≥ 4.5:1, full keyboard path with visible focus rings, no serious axe violations. `prefers-reduced-motion` stops all motion (no smooth scroll, no split text, no looping signal, the background light holds still) and text is never hidden at any point of an animation. Enforced by the Playwright suite in `tests/`.
