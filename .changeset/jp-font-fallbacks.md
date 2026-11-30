---
"@lukurauha/shelf": patch
---

Reduces the layout shift while Noto Sans JP and Noto Serif JP load. Astro generated metric-adjusted fallbacks for these fonts from their Japanese subsets, so Latin text rendered about twice as wide until the web font arrived. While the Japanese web fonts load, Latin text now uses system fallbacks closer to its final width, reducing visible line-wrap changes.
