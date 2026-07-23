<!-- Cinematic Site · © 2026 Labrego AI · LBG-SC-2026-v1 -->
# Prompts and Models

Write the prompts in **English** (the models perform better) and the site copy in English.

## Video Model Selection

The list changes; confirm with `or_video.py --listar` beforehand. Defaults as of Oct/2026:

| Niche / what appears | Model | Why |
|---|---|---|
| Standard, architecture, landscape, interiors, luxury | `google/veo-3.1` (1080p, 8s) | best light physics and stable camera |
| People, fabric, food, liquids, organic movement | `bytedance/seedance-2.0` (1080p, up to 15s) | natural movement, good with first frame |
| Rotating product, macro, jewelry, cosmetic | `kwaivgi/kling-v3.0-pro` (720p) | object consistency |
| Low budget / test | `google/veo-3.1-fast` or `bytedance/seedance-2.0-fast` | cheap to validate script |

8 seconds suffice: 160 frames in a scroll of ~4 screens. Always 16:9; the phone crops in the center, so keep the subject in the **center third**.

## Image Model Selection

| Use | Model |
|---|---|
| Standard (keyframe and sections) | `google/gemini-3-pro-image` |
| Photorealism of product/person | `openai/gpt-image-2` |
| Editorial aesthetic, texture | `black-forest-labs/flux.2-pro` |

Use the **same model** for all site images to maintain visual DNA.

## Style Block (repeat in all site prompts)

Assemble once from the brief and paste at the end of each prompt:

```
STYLE: <mood in 3 words>, cinematic still, <lens: 35mm/50mm/85mm>, <light: soft window light / golden hour / low-key chiaroscuro>, color palette <background hex>, <accent hex>, film grain, shallow depth of field, editorial photography, no text, no letters, no logo, no watermark, no frame, no border.
```

## Keyframe (1st video frame)

```
Wide establishing shot of <concept scene>, <main subject> placed in the center third, generous negative space, background falls off into <background color in words> (<hex>). <niche details: materials, objects, place>. STYLE: ...
```

## Video (image for video)

Rules: single shot, no cuts; slow and continuous camera movement; nothing appears "out of nowhere"; no text; no people looking at the camera.

```
Single continuous shot, no cuts. The camera <slow dolly-in / slow orbit 40 degrees to the right / slow crane up / push through> <path>. First third: <what is seen>. Middle: <reveal>. Final third: <closing image matching the CTA>. Smooth, steady, cinematic motion, constant speed, no camera shake, no text, no logos, no people looking at the camera. Lighting stays consistent. STYLE: ...
```

Movements that work well in scrolling (scrolling can go back and forth, so the movement must make sense both ways):
- **Dolly-in** through a space (door → hall → table).
- **Slow orbit** around the product/dish.
- **Crane up** revealing the place from above.
- **Macro → wide** (texture detail that becomes the environment).

Avoid: digital zoom, people walking toward the camera (looks odd when scrolling back), particle explosions, transformations.

## Images that blend into the background

Goal: CSS dissolves the edge, but the image must be ready for this.

```
<section subject/object>, isolated, emerging from a seamless <background color in words> (<hex>) background, the edges of the frame dissolve into pure <color>, subject placed <on the left / on the right / in the center>, lots of empty <color> space around it, <light> rim light, no horizon line, no walls, no floor edge. STYLE: ...
```

- Right art (`.arte--direita`): subject **on the right**, empty space on the left (where the text panel is). Aspect 16:9 or 3:2.
- Left art: the mirror.
- Background art (`.arte--fundo`): central composition, texture or diffuse environment, "out of focus, atmospheric". Aspect 16:9.
- Light theme: replace "dissolve into darkness" with "fades into a seamless warm off-white (<hex>) haze, high key".

## Complete example (high-end restaurant, dark theme #0b0a09, accent #c8a46a)

Concept: "the fire of the open kitchen reaching the plate".

- Keyframe: `Wide establishing shot of an open kitchen at night, a single copper pan over a live flame in the center third, chefs blurred in the background, background falls off into deep warm black (#0b0a09). STYLE: intimate, warm, artisanal, cinematic still, 35mm, low-key chiaroscuro, color palette #0b0a09, #c8a46a, film grain, shallow depth of field, editorial photography, no text, no letters, no logo, no watermark, no frame, no border.`
- Video: `Single continuous shot, no cuts. The camera performs a slow dolly-in from the kitchen pass toward the copper pan. First third: flames and steam rising. Middle: the pan comes into sharp focus, sauce glistening. Final third: the camera settles above a finished plate on a dark stone counter. Smooth, steady, cinematic motion, constant speed, no camera shake, no text, no logos, no people looking at the camera. Lighting stays consistent. STYLE: ...`
- Overlay (right): `Hands of a chef plating with tweezers, isolated, emerging from a seamless deep warm black (#0b0a09) background, the edges of the frame dissolve into pure black, subject placed on the right, lots of empty black space on the left, warm rim light from a candle, no horizon line, no walls, no floor edge. STYLE: ...`