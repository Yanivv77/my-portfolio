---
name: site-cinematografico
description: "Proprietary Labrego IA skill. Creates a complete cinematic website: short interview (name, visual identity, logo, copy, WhatsApp, email), generates a video on OpenRouter using a model fitting the niche, slices the video into frames for scrolling that feels like a film, generates section images on OpenRouter integrated into the background (no square, no border), and delivers the site with a floating WhatsApp button and contact form that sends to an email. Use when requested 'cinematic website', 'video scroll website', 'cinematic landing page', 'Apple-style scrolling site' or when invoking /site-cinematografico."
---

<!--
  Cinematic Website — © 2026 Labrego IA (labregoia.com.br). All rights reserved.
  Licensed skill. Use, copying, resale or redistribution outside the license is prohibited. See LICENSE.md.
-->

# Cinematic Website · Labrego IA

You build a website where scrolling "plays" a video, with well-defined sections, custom-generated images blended into the background, a WhatsApp button, and a contact form that sends via email. The result must not look like AI: it needs to appear as the work of a studio.

**Project branding.** Create sites with the brand chosen by the user. Do not include Labrego IA signature, credit, or link in generated sites. The student may adapt the skill for their work and deliver sites with their own brand or the client's, without additional contract. See LICENSE.md.

Skill path (use in commands): `SKILL_DIR=~/.claude/skills/site-cinematografico` (if installed elsewhere, use that folder).

---

## Step 0 · Prepare the correct environment

1. Identify the operating system and shell first. Mac: Terminal; Windows: PowerShell for native commands and Git Bash/WSL for this package's `.sh` scripts. Do not paste `brew` into PowerShell. Work in the student's own folder, such as Documents, outside System32.
2. Check `ffmpeg -version` and `python --version` or `python3 --version`. Use whichever Python command works in that environment. FFmpeg: https://ffmpeg.org/download.html . Git Bash: https://git-scm.com/downloads/win . WebP is optional; scripts include a JPG fallback. Use shell-compatible paths in Git Bash.
3. Preserve package filenames, options and JSON keys. Resolve SKILL_DIR from this SKILL.md's actual folder; do not assume Claude's global directory when using Codex. The student can ask the AI to read this file by its full path.
4. First ask whether the student has their own media. If so, use it and skip generation. Before a paid call, confirm the model, quantity and current price with the student. Extracting frames from a local video does not create billed image generations.
5. Only request an OpenRouter key when generating media. Configure OPENROUTER_API_KEY locally or in a .env file outside the public website folder. Never ask for the key in chat, print its value or include it in Git/ZIP. Scripts also read ~/.config/labrego/openrouter.key. Check only whether configuration exists; never show the secret.

## Step 1 · Interview (one single message, simple)

Before any generation, ask these questions in a single short numbered message. Use question tool if available; otherwise text. Say that unknown answers can be left blank and you will decide.

1. **Site / brand name**
2. **What the brand does and for whom** (niche, city, audience)
3. **Visual identity**: colors (hex if available), fonts, words describing the mood (e.g., "sophisticated, warm, artisanal"). Can send screenshot, manual, or Instagram link.
4. **Logo**: do you have one? If yes, file path (preferably transparent PNG or SVG). If no, use the name in typography.
5. **Copy**: any ready texts or things they want to say (tagline, differentiators, services, real testimonials)? If not, I write.
6. **References**: websites, films, photographers or images they like.
7. **WhatsApp** (with area code) and **initial button message**.
8. **Email** to receive contact form submissions.
9. **Sections** needed (e.g., about, services, menu, portfolio, testimonials, location). If unknown, I propose.

After answers, create project folder `~/Sites/<name-slug>/` (or wherever user wants) and save everything in `brief.json` there, in the format of `references/brief-exemplo.json`.

## Step 2 · Concept (approval before spending credits)

Read `references/direcao-de-arte.md` and `references/prompts.md`. Assemble and show user briefly:

- **Concept in 1 sentence** (the site's visual metaphor, e.g., "morning light crossing the kitchen to the plate").
- **Opening video script**: a single continuous shot, camera movement and what appears in each third (the 3 "moments" of scroll text).
- **List of sections** with each title and the image each will have.
- **Chosen palette and fonts**.
- **Models** to be used and **estimated cost** (check prices with `python3 $SKILL_DIR/scripts/or_video.py --listar` and `or_image.py --listar`).

Wait for "go ahead". This is the only mandatory pause; after that, proceed to the end.

## Step 3 · Key frame and video

1. **Key frame**: first generate a 16:9 image that will be the 1st video frame (gives control over color and composition):
   `python3 $SKILL_DIR/scripts/or_image.py --prompt "<prompt>" --aspect 16:9 --resolucao 2K --saida <project>/source/key-frame.png`
2. **Video**: animate the key frame (image to video):
   `python3 $SKILL_DIR/scripts/or_video.py --prompt "<prompt>" --primeiro-quadro <project>/source/key-frame.png --duracao 8 --resolucao 1080p --aspect 16:9 --saida <project>/source/opening.mp4`
   Model choice (see table in `references/prompts.md`): default `google/veo-3.1`; organic movement of people/fabric/food → `bytedance/seedance-2.0`; product spinning/macro → `kwaivgi/kling-v3.0-pro`. Always no audio (omit `--com-audio`; silent video is the default).
3. Extract 3 frames from the video and **inspect** (Read the images) before continuing: `ffmpeg -i opening.mp4 -vf "select='eq(n\,0)+eq(n\,90)+eq(n\,180)'" -vsync 0 source/check_%d.jpg`. If there is scene cut, text, watermark, malformed hand or strange face, redo the video (max 2 attempts; then show user and ask).

## Step 4 · Slice into frames

`bash $SKILL_DIR/scripts/fatiar_frames.sh <project>/source/opening.mp4 <project>/site/assets/frames 160`

Generates `desktop/` (1920px) and `mobile/` (960px height) in WebP (or JPG if WebP missing) and a `frames.json`. Copy to `config.js` the line `frames: {...}` printed by the script and, if extension is `.jpg`, also change the `og:image` and `preload` in `index.html`. 120 to 180 frames is the sweet spot; more than that is heavy on mobile.

## Step 5 · Section images

One image per section (plus one for the form background), all with the same visual DNA as the key frame. Rules from `references/prompts.md` ("Images blended into background"): isolated subject on exact site background color, edges fading into darkness/light, no frame, no text. Generate with `or_image.py` in `<project>/source/` and optimize:

`bash $SKILL_DIR/scripts/otimizar_imagens.sh <project>/source <project>/site/assets/img`

Inspect each image before use. Image with text, invented logo, wrong fingers or hard edges: redo.

## Step 6 · Assemble the site

1. Copy the template: `cp -R $SKILL_DIR/template/. <project>/site/`
2. Edit `site/config.js` (name, WhatsApp, email, frames) and `site/index.html` (copy and sections). Adjust tokens at top of `site/estilo.css` (colors, fonts).
3. Follow `references/direcao-de-arte.md` strictly: well-defined sections, one title per section, all text inside a panel (no loose text over image), images with class `arte` + a mask variation, never raw `<img>` with corners.
4. Logo: if file provided, copy to `site/assets/logo.(svg|png)` and use in header and footer. If not, use name in typography (class `brand-text`).
5. Copy: use user’s copy when available, no invented testimonial, number, award or client. Missing data becomes concrete niche text, no clichés (prohibited list in `direcao-de-arte.md`). Do not invent data; if no real testimonial, omit testimonial section.

## Step 7 · Project identity

Check that name, logo, footer and metadata use the identity defined by the user. Do not insert Labrego IA signature in HTML, CSS, JavaScript or console. If updating a site generated by a previous version, remove these credits and identifiers when requested; do not require white-label contract.

## Step 8 · Check before delivery

1. `python3 $SKILL_DIR/scripts/verificar.py <project>/site` — must pass without error (placeholders, WhatsApp, email, frames, images, weight).
2. Run locally: `cd <project>/site && python3 -m http.server 4173` and open http://localhost:4173. If browser tool available, scroll entire page on desktop and at 390px width, take screenshots and inspect: video scrolls with page, texts appear at correct moments, no image with corner/border, nothing overflows width on mobile, WhatsApp button opens correct number.
3. Form: explain to user that first submission via FormSubmit sends activation email to destination address, and they must click "Activate" once. If preferring Web3Forms, just put the key in `config.js`.

## Delivery

Show briefly: site folder, how to open locally, screenshots, OpenRouter cost spent (scripts print this) and what remains on user side (activate form email, domain). **Do not publish** the site on hosting or domain yourself: publishing is user/team responsibility; offer step-by-step (Vercel, Netlify or static hosting) if asked.

---
© 2026 Labrego IA · Cinematic Website
