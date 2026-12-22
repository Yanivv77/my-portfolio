# Video manifest

Made with the `site-videos-cinematograficos` skill, 2026-12-01.

Every clip is a seamless ambient loop, made with Google Veo 3.1 on OpenRouter using the skill's `or_video.py`. Each one is animated from a futuristic photoreal Gemini still, with that same still as the first and the last frame, so the loop has no seam.

Every clip is one continuous shot: a locked-off camera, slow physical motion, no cuts, no text, no logos, no people. The originals are kept untouched outside the repo, and the site uses the encoded copies below. Each poster is the clip's own first frame, so nothing jumps when the loop starts.

| Scene                          | Purpose                                           | Source clip         | Web files (`public/media/…`)                     | Web size   | Duration | Motion                                                                             |
| ------------------------------ | ------------------------------------------------- | ------------------- | ------------------------------------------------ | ---------- | -------- | ---------------------------------------------------------------------------------- |
| Real-Estate Valuation | Selected work scene | 1600 × 900, 24 fps, own Blender scene (not Veo) | `hero/estate-block.{jpg,mp4,webm}` (1600 wide) | 1.1–1.3 MB | 8 s | The camera sways a few degrees; six similar homes light up one by one, light runs along the streets, and the valued home glows |
| Scout                          | Selected work scene; card hover loop              | 1920 × 1080, 24 fps | `hero/scout-future.{jpg,mp4,webm}` (1280 wide)   | 0.4–0.5 MB | 6 s      | The scanner turns a few degrees and refocuses; the amber ring in the lens breathes |
| AI Customer Support            | Selected work scene                               | 1920 × 1080, 24 fps | `hero/support-future.{jpg,mp4,webm}` (1280 wide) | 0.4–0.6 MB | 6 s      | The glass capsule drifts and turns; its edge light breathes; the seal glints       |
| Contact (workstation at night) | Framed loop beside the contact copy on every page | 1920 × 1080, 24 fps | `contact/workstation.{jpg,mp4,webm}` (960 wide)  | 145–168 KB | 6 s      | Steam rises from the cup; the screen glow shifts; the city bokeh twinkles          |

**How the page uses them:**

- A loop loads only when its section is near the viewport.
- It plays only while on screen and the tab is visible.
- It fades in over its poster once it is actually playing.
- It never loads under reduced motion or Save-Data.
- In Selected work, scrolling switches scenes and the Pause button stops the loop.
- Card loops play on hover, on mouse or trackpad only.

**Cost:** 4 Veo 3.1 jobs at $1.20 each (6 s, 1080p, silent): **$4.80** of OpenRouter credit. The earlier Kling loops (500 Kling credits in this session) are no longer used; their files were removed.

**Checked:** frames sampled at 1 s from every clip, with no warping, flicker, text or scene cuts. On-page playback, scroll switching and Pause are covered by `tests/05` and `tests/09`.

**Not checked:** iOS Low Power Mode (expected to keep the posters) and Safari's rendering of the edge masks.
