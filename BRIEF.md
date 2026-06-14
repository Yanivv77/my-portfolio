# Portfolio Brief

**Goal.** Build a portfolio that could win Awwwards Site of the Day (SOTD) — proof that the subject builds. Restrained everywhere, unforgettable in exactly one place, fast enough that the performance is itself part of the aesthetic. This is not a design portfolio with code behind it — it is a builder's portfolio, where the system is the statement.

**Content:** mock for now. Invent a believable subject and a handful of mock projects — a name, a real-feeling stack and domain, and a true-looking year / stack / role for each. Commit to them as if they were real; every later choice must trace back to them. Real content swaps in later, so keep the structure honest.

## The bar — what to hit, not how to hit it

- **One signature.** All the boldness lives in a single, unforgettable element. Everything else whispers. A second signature means you have none.
- **Everything justifies itself.** Every choice must name the thing about the subject it serves. If it can't, it's decoration — cut it.
- **No defaults.** The obvious palette, the safe type pairing, the move a jury has seen a thousand times. When you land on the default, treat it as the signal to push one step further.
- **Typography is the hero.** Treat type as the primary aesthetic surface, not one token among many — fearless display scale, real hierarchy, deliberate measure and leading, a variable axis doing something static type can't. Most award-winning work lives or dies here.
- **Reward compositional tension.** Reject centered, stacked, template-shaped layouts. Build with asymmetry, deliberate scale jumps, generous negative space, and overlap so the page reads as authored — often the tell between competent and award-grade.
- **Static first.** The page must be excellent with zero motion. Motion is applied to a finished page, never co-designed with it. A page that isn't good static doesn't become good with animation.
- **Motion serves the signature only.** If a piece of motion would survive deletion without weakening the one memorable thing, delete it. Connective tissue, never wallpaper.
- **Choreograph motion, don't just trigger it.** One motion language, paced like a film — quiet throughout, one crescendo at the signature. "Serves the signature" is necessary; "choreographed, not uniform" is what reads as alive.
- **Speed is craft.** Fast, smooth, never fighting the user's input. Reduced motion fully respected. Keyboard-navigable with intent. Hit a high bar — you choose the means.
- **Score the seams.** Craft is judged at the seams — state transitions, hover and focus, the way numbers tick, loading, empty states, the 404. Spend real budget on micro-detail, not only the hero moment.
- **One risk worth defending.** Make the opinionated move a generic studio would have talked the subject out of, and own it.

## Generated media

use google aistudio GEMINI_API_KEY is loaded Compose and refine stills with  Nano Banana, then bring them to life as loops with Veo. Keep every video slow and clean — quiet motion that belongs on a restrained site like this, never busy, fast, or attention-seeking. Same rule as all motion: it exists only to serve the signature. Connective tissue, never wallpaper.

## Process — build by self-evaluating, not by checklist

1. Lock the subject, the mock proof, and the one risk worth defending.
2. Draft the tokens and the single signature. Then self-critique: name every default you're reaching for and push past each one before continuing.
3. Revise against your own critique.
4. Build the static, responsive page. Judge it cold — would it win with the motion stripped out? If not, fix the page, not the animation.
5. Layer motion onto the finished page, then add the reduced-motion path.
6. Self-evaluate against the bar — drive the live page with Playwright, don't just eyeball it. It isn't done until the completion condition below is met. Then remove one thing, and ship.

## Use the cinematic-sites skill

Lean on the cinematic-sites skill as then on ui-ux-pro-max impeccable
 and  let it drive structure, tokens, components, motion, and craft. Default to what it does well rather than hand-rolling, and reach outside it only where the signature demands something it doesn't cover.

## Done — completion condition

Not complete until the Playwright suite passes against the live page. Every check green:

- **Loads and stays interactive** — no console errors; scroll is never blocked, intro included.
- **Reduced motion honored** — prefers-reduced-motion removes smooth scroll, velocity effects, and the custom cursor; reveals fall back to plain fades.
- **Keyboard-complete** — logical tab order, a visible designed focus state on every interactive element, focus never trapped.
- **All states reachable** — hover, focus, project reveals, loading, empty, and 404 each render correctly.
- **Steady under scroll** — no long tasks, no jank, no layout shift.
- **Accessibility clean** — an automated scan returns no critical violations.
- **Responsive intent holds** — at small viewports the layout stays deliberate (not a stacked desktop) and velocity effects are off.

Done only when the suite is green and the bar holds — exactly one signature, every choice traceable, SOTD-grade. Then remove one thing, and ship.
