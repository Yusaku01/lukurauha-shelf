---
"@lukurauha/shelf": patch
---

Reduce the flash while Noto Sans JP and Noto Serif JP load. Astro's metric-adjusted fallbacks for these fonts rendered Latin text about twice as wide until the web font arrived. The Japanese fonts now fall back to Arial and Japanese system fonts (Hiragino, Yu Gothic / Yu Mincho, Meiryo) instead.
