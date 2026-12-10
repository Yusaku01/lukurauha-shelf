---
"@lukurauha/shelf": patch
---

Keeps a signed-in reader's saved position when they leave a book right after opening it for the first time. Previously, if the "opened" and "progress" saves for a book with no reading history arrived at the same moment, the position could be lost and the book would start again from page one.
