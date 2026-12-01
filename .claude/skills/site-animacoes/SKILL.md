---
name: site-animacoes
description: "Implements movement on websites: scrolling, transitions, and microinteractions with fallback, loading control, and reduced motion preference. Use in existing code or when integrating ready media; does not generate videos."
---

# Animations and interactions for websites

Implement movement that reinforces reading. Inspect existing stack, components, and dependencies. Choose CSS for simple effects; adopt additional libraries only when they solve a concrete need and fit the project.

## Plan the behavior
Define trigger, start/end, animated element, content that remains readable, and mobile behavior. For video or frame sequences, define the relationship between section progress and media time/index. Normalize and limit progress to the valid range; do not use total page scroll when only one section controls the scene.
Do not intercept scrolling or impose scroll-jacking by default. If using a fixed section, keep reserved space and clear exit. Use semantic text in HTML; canvas or video cannot be the only way to present the message.

## Implement
Prioritize transforms and opacity when appropriate. Consolidate scroll updates per frame, remove listeners, and suspend work offscreen. Control media not yet loaded, network errors, resize, and back navigation.
In frame sequences, size cache and progressive loading according to the real weight of assets; do not preload all large images automatically. Show poster as needed and ensure the page remains useful without media.
Respect `prefers-reduced-motion`: replace non-essential movement with a static state that preserves content and CTA. Provide pause control when applicable to automatically moving content. Consult sources at [references/fontes.md](references/fontes.md) for current criteria.

## Verify
If the user allows the browser or there is an appropriate test environment, check fast scrolling, return, resize, keyboard, touch, unavailable media, and reduced motion. If the browser is prohibited, perform code/build inspection and record visual as untested. Deliver changes, expected behavior, and evidence; do not declare measured smoothness without measurement.

## Application examples
Read [references/exemplos.md](references/exemplos.md) for a concrete case and delivery limits.
