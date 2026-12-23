# Image inventory

Made with the `site-imagens` skill, 2026-12-01.

The generated images are futuristic concept visuals: each is an object standing for a case study, not a picture of the product. They contain no people, no text and no logos. Every prompt uses the `site-cinematografico` style block: photographed rather than rendered, 85mm, low-key light, real materials (sapphire glass, titanium, aluminium, frosted glass), and the page's exact background color.

| File                                   | Used on                                                      | Kind                          | Size        | Origin                                                 | Alt text                                                                                                                                                    |
| -------------------------------------- | ------------------------------------------------------------ | ----------------------------- | ----------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/media/me/portrait.jpg`         | Home hero, inside the ring of light                          | **Informative** (the person)  | 1153 × 1153 | Your photo, cropped 4% so the circle has no white edge | Yaniv Bialik                                                                                                                                                |
| `public/media/cases/estate-block.jpg` | Real-Estate Valuation case-study cover | Decorative concept | 2752 × 1536 | Own 3D scene, path traced in Blender (Cycles) | A miniature Tel Aviv block at dusk: a few buildings lit in amber, one glowing orange under a ring of light |
| `public/media/hero/estate-block.jpg` | Real-Estate Valuation scene (poster under its loop), case header, thumbnail | Decorative | 1920 × 1080 | First frame of the same scene | none |
| `public/media/hero/form-sheets.jpg` | FormCraftAI case header, card and share image | Decorative concept | 1920 × 1080 | Own 3D scene, path traced in Blender (Cycles) | Dark slate-blue sheets of blank paper around a stack, one sheet lifted out and glowing orange inside a ring of light |
| `public/media/cases/scout-future.jpg`  | Scout card, Scout case-study cover                           | Decorative concept            | 2752 × 1536 | Gemini (Nano Banana Pro), futuristic photoreal prompt  | A titanium optical scanner in a gimbal, an amber ring of light deep inside its lens                                                                         |
| `public/media/hero/*-future.jpg`       | Selected work scenes (posters under their loops), thumbnails | Decorative                    | 1920 × 1080 | First frame of each Veo 3.1 loop                       | none (`alt=""`; the scene's copy carries the meaning)                                                                                                       |
| `public/media/contact/workstation.jpg` | Contact section on every page (poster under its loop)        | Decorative                    | 1920 × 1080 | First frame of the Veo 3.1 loop from a Gemini still    | none                                                                                                                                                        |
| `public/media/work/support/*.png`      | AI Customer Support card and case study                      | **Informative** (real screen) | 1920–2880 w | Screenshots of the project in its own sample-data mode | Describes the screen (e.g. "The support overview: emails handled, share answered without a person, median time to reply, and emails per day (sample data)") |

**What keeps the images consistent:**

- Near-future objects photographed as if real.
- A floating ring of light behind every subject; the portrait's ring echoes it.
- A warm key light from the upper left.
- The subject right of center, with the left third empty for copy.
- Edges that dissolve into the scene's exact color: `#290606`, `#011d1d`, `#051427`, or the page's `#0d1013`.

**Not yet sharp enough:**

- **AI Customer Support screenshots:** they're 1280–1920px wide but render at about 1216px on case pages, so they need re-captures at least 2560px wide.
- **Siftt and Scout:** each still needs one real key screen, with synthetic data, to replace its concept visual on the cards.

Both are listed in `MISSING_CONTENT.md`.
