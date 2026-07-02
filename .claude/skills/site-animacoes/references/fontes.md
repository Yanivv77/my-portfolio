# Sources for implementation

- [WCAG: animation on interaction](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions): recommends allowing disabling of non-essential movements triggered by interaction; this criterion is level AAA. Do not present the isolated implementation as accessibility certification.
- [CSS Technique C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html): reference to respect the reduced motion preference. The alternative must preserve information and navigation.

Also consult the documentation of the installed version of the library used by the project. Before adding dependencies, check if CSS and APIs already available meet the effect. Do not load entire sequences of images without evaluating weight, memory, and mobile experience.
