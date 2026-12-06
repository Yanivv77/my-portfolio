# Site audit: Home showcase hero

Audit made with the `site-auditoria` skill (plus `site-animacoes` and `site-responsivo`), 2026-12-01, against a local production build (`pnpm build:preview`, `next start`).

**Verdict:** the main flow works. A visitor lands on the showcase, sees a case study, opens it through its link and gets back with the in-app back link. The full Playwright suite passes. Nothing blocks delivery except the content placeholders listed in `MISSING_CONTENT.md`, which `pnpm build` still refuses to ship on purpose.

## How it was checked

| What                       | Tool                                                      | Device and network                               | Result                                                                   |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------ |
| Every page, lab metrics    | Lighthouse (mobile preset), median of 3, `tests/07`       | Emulated Moto G Power, simulated slow 4G, 4× CPU | Performance 99–100, Accessibility 100, SEO 100; LCP ≈ 0.91 s; CLS 0      |
| Long tasks while scrolling | `tests/09`, PerformanceObserver                           | Desktop Chromium at 4× CPU throttle              | No task over 50 ms                                                       |
| Layout at 7 widths         | Playwright script (320, 390, 768, 1024, 1280, 1440, 1920) | Chromium, reduced motion                         | No horizontal overflow, no headline overflow, no copy/panel overlap      |
| Keyboard and focus         | `tests/06`                                                | Chromium                                         | Every control reachable, visible 2px focus ring                          |
| Reduced motion             | `tests/05`, `tests/09`                                    | Chromium with `prefers-reduced-motion: reduce`   | No autoplay, no video, nothing hidden; thumbnails still switch scenes    |
| No-JS first paint          | `tests/01`                                                | Chromium with JavaScript off                     | Headline, lead line and the first case study's link visible at opacity 1 |

These are lab numbers from an emulated device, not real-user data.

## Findings

| #   | Status           | Finding                                                                                                                                                                                              | Fix                                                                                                                                               |
| --- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Confirmed, fixed | The showcase advanced on its own with no way to stop it except hovering or focusing. WCAG 2.2.2 (Pause, Stop, Hide) asks for a pause control on anything that moves automatically for more than 5 s. | A visible **Pause / Play** button after the thumbnails stops the autoplay and the loop. It shows only when motion is on. Covered by `tests/05`.   |
| 2   | Confirmed, fixed | A 58 ms long task while scrolling Home at 4× CPU, after the clear-header rule used `body:has(.showcase)`, which makes the browser restyle the whole page when the scroll flag flips.                 | The header is clear at the top of every page (it sits on the page's own background there), so the `:has()` selector is gone. 3 of 3 reruns clean. |
| 3   | Confirmed, fixed | At 1024 and 1920 px the lead line ran into the render's object.                                                                                                                                      | The lead line is capped at 30rem, and on 960–1279 px the render is smaller and sits further right.                                                |
| 4   | Confirmed, fixed | On phones, the AI Customer Support demo poster became the largest element (2.9 s LCP) once the duplicate summary was removed.                                                                        | One lead per case page, at lead size, so text stays the largest element. LCP is back to ≈ 0.91 s.                                                 |
| 5   | Confirmed, open  | Siftt and Scout show placeholder text in the light number card.                                                                                                                                      | Needs the real numbers (`MISSING_CONTENT.md`). AI Customer Support already shows ≈ 1 min.                                                         |
| 6   | Hypothesis       | iOS Low Power Mode blocks autoplaying video. The page should simply keep the still, because the loop only fades in on its `playing` event.                                                           | Check on a real iPhone.                                                                                                                           |
| 7   | Untested         | Safari and Firefox rendering of the render's edge mask (`mask-composite: intersect`), and touch swipe between scenes (there is none; thumbnails only).                                               | Check on real devices. Swipe can be added if wanted.                                                                                              |

## The media

The three scenes are generated, not photographed: Gemini made each still and Kling 4.0 animated it into a 5-second loop, using the same image as first and last frame so the loop has no seam. They show abstract objects only: no people, no text, no logos. Each scene loads as a 1924 px still (the clip's own first frame, so nothing jumps when the video starts) and a 100–360 KB loop in WebM or MP4. The loop loads only after the page has loaded, plays only while on screen, and never plays under reduced motion or Save-Data.
