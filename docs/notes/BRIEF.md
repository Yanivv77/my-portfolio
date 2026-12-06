# Portfolio Prompt — Builder's Edition

**Goal.** Build a portfolio that could win Awwwards Site of the Day (SOTD) — proof that the subject *builds*. Restrained everywhere, unforgettable in exactly one place, fast enough that the performance is itself part of the aesthetic. This is not a design portfolio with code behind it — it is a developer's portfolio, where the work itself is the statement.

**Content: real.** The subject is a frontend and full-stack developer who builds web apps and brings in AI only where it genuinely helps. The projects are that person's own work, each pointing to a live demo and its source. Keep the copy plain and first-person, written for the people who do the hiring, and let every later choice trace back to the subject.

## The bar — what to hit, not how to hit it
- **One signature.** All the boldness lives in a single, unforgettable element. Everything else whispers. A second signature means you have none.
- **Everything justifies itself.** Every choice must name the thing about the subject it serves. If it can't, it's decoration — cut it.
- **No defaults.** The obvious palette, the safe type pairing, the move a jury has seen a thousand times. When you land on the default, treat it as the signal to push one step further.
- **Typography is the hero.** Treat type as the primary aesthetic surface, not one token among many — fearless display scale, real hierarchy, deliberate measure and leading, one well-chosen family carrying the display and the fine print alike. Most award-winning work lives or dies here.
- **Reward compositional tension.** Reject centered, stacked, template-shaped layouts. Build with asymmetry, deliberate scale jumps, generous negative space, and overlap so the page reads as *authored* — often the tell between competent and award-grade.
- **Static first.** The page must be excellent with zero motion. Motion is *applied to* a finished page, never co-designed with it. A page that isn't good static doesn't become good with animation.
- **Motion serves the signature only.** If a piece of motion would survive deletion without weakening the one memorable thing, delete it. Connective tissue, never wallpaper.
- **Choreograph motion, don't just trigger it.** One motion language, paced like a film — quiet throughout, one crescendo at the signature. "Serves the signature" is necessary; "choreographed, not uniform" is what reads as alive.
- **Speed is craft.** Fast, smooth, never fighting the user's input. Reduced motion fully respected. Keyboard-navigable with intent. Hit a high bar — you choose the means.
- **Score the seams.** Craft is judged at the seams — state transitions, hover and focus, the way numbers tick, loading, empty states, the 404. Spend real budget on micro-detail, not only the hero moment.
- **One risk worth defending.** Make the opinionated move a generic studio would have talked the subject out of, and own it.

## Generated media
Compose and refine stills with Nano Banana, then bring them to life as loops with Veo. Every asset — image or video — ships sharp and clean: crisp, correctly sized, free of blur, banding, or compression artifacts. Keep every video slow and clean — quiet motion that belongs on a restrained site like this, never busy, fast, or attention-seeking. Same rule as all motion: it exists only to serve the signature. Connective tissue, never wallpaper.

## Hero
Open on a full-screen cinematic background video — a calm, futuristic city at golden hour that reads as engineered and unhurried, never loud. It loops seamlessly and stays slow and quiet, more atmosphere than action. Lay a glass navigation bar over the top and anchor the display type and a short, plain lead to the bottom. Let the footage carry the mood while the type stays effortlessly legible, hold the motion to the same discipline as everything else (reduced-motion safe), and treat this as the prime candidate for the one signature.

## Process — build by self-evaluating, not by checklist
1. Lock the subject, the mock proof, and the one risk worth defending.
2. Draft the tokens and the single signature. **Then self-critique:** name every default you're reaching for and push past each one before continuing.
3. Revise against your own critique.
4. Build the static, responsive page. Judge it cold — would it win with the motion stripped out? If not, fix the page, not the animation.
5. Layer motion onto the finished page, then add the reduced-motion path.
6. **Self-evaluate against the bar — drive the live page with Playwright, don't just eyeball it.** It isn't done until the completion condition below is met. Then remove one thing, and ship.

## Lean on the skills
Use the available skills as heavily as you can rather than hand-rolling, and reach outside one only where the signature demands something it doesn't cover.
- **cinematic-sites** — the backbone of the build: structure, tokens, components, motion, and craft. Sets the feel.
- **ui-ux-pro-max** — the UX and interaction layer: flow, navigation, hierarchy, interaction patterns, and usability across every state. Where cinematic-sites sets the feel, this makes it work.
- **humanizer** — run all copy and text through it so it reads human and intentional, never templated or AI-flat.
- **ai-seo** — owns SEO: metadata, semantics, and structure for discovery.
- **impeccable** — the finishing pass: alignment, spacing rhythm, micro-interactions, and pixel-level consistency. Point it at the seams to push the last 1% from good to award-grade.

## Done — completion condition
Not complete until the Playwright suite passes against the live page. Every check green:
- **Loads and stays interactive** — no console errors; scroll is never blocked, intro included.
- **Reduced motion honored** — `prefers-reduced-motion` removes smooth scroll and stills the ambient background motion; reveals fall back to plain fades.
- **Keyboard-complete** — logical tab order, a visible designed focus state on every interactive element, focus never trapped.
- **All states reachable** — hover, focus, project reveals, loading, empty, and 404 each render correctly.
- **Steady under scroll** — no long tasks, no jank, no layout shift.
- **Accessibility clean** — an automated scan returns no critical violations.
- **Responsive intent holds** — at small viewports the layout stays deliberate (not a stacked desktop) and the motion stays calm.

Done only when the suite is green *and* the bar holds — exactly one signature, every choice traceable, SOTD-grade. Then remove one thing, and ship.