---
name: responsive-site
description: "Diagnoses and corrects site layouts for mobile, tablet, and desktop, preserving content, identity, and functionality. Use for overflow, navigation, cutoffs, forms, and inappropriate effects on small screens."
---

# Adapting sites for mobile

Fix the root cause of the layout problem. Read existing components and styles before adding breakpoints. Preserve the content necessary for the task; do not hide a section just to make the screen fit.

## Diagnose
If authorized visual access is available, reproduce the problem and record width, orientation, and responsible element. If not, identify hypotheses in the code and state what was not observed.
Look for rigid minimum widths, images without limits, grid/flex without shrinking, long texts, absolute elements, fixed bars, and areas that depend on hover. Do not use `overflow-x: hidden` in the document as a generic fix: it can mask inaccessible content.
Select breakpoints when the content stops working, preserving the project conventions. Include an intermediate width, not just a mobile and a desktop.

## Fix
Use fluid dimensions, width limits, text breaking, and grid reorganization according to the cause. Ensure coherent reading order and focus. Menus must open, close, receive keyboard input, and return focus when appropriate.
Adapt cinematography: specific cropping, complexity reduction, or static poster, maintaining message and CTA. Consider virtual keyboard in forms and mobile navigation bars. Do not assume every person on mobile accepts heavy media.

## Validate
Review zoom, long text, form error, orientation, and touch/keyboard navigation. Check that important actions remain accessible and that focuses are not covered by fixed elements.
Deliver a list of corrected causes, changed files, and matrix of widths/states actually tested. Do not mark a width or interaction as tested without corresponding execution; CSS analysis can point to probable causes but does not prove absence of rendered overflow. Respect browser prohibition and indicate pending visual tests.

## Application examples
Read [references/exemplos.md](references/exemplos.md) for a concrete case and delivery limits.
