---
id: journey-id
site: shelf-reading
device: phone
status: ready
requires: []
---

# Journey title

The coordinator sends only the `Tester brief` section to the tester. Keep setup details, control labels, routes, and success checks outside that section.

Set `device` to `phone` (`390x844`) or `desktop` (`1280x800`). Set `status` to `needs-profile` until the selected site profile provides every item in `requires`.

## Bootstrap requirements

Describe the starting data, authenticated role, locale, and device configuration the profile must provide. Keep this section brief when the named profile already provides the required state.

## Tester brief

### Persona

Describe the user's role, relevant experience, and reason for doing the task. Include only knowledge a real user in that situation would have. Write in the persona's language.

### Goal

State the result the user needs. Do not name controls, routes, labels, keyboard shortcuts, or the expected interaction path.

### Starting knowledge

List information the user has before opening the page. Omit product instructions that the interface must communicate.

### Supplied material

Include exact titles, text, or other inputs needed to complete the goal. Remove this section when the journey supplies nothing.

## Coordinator checks

Describe the observable final state and how the coordinator can verify it independently. Prefer the read-only books API and guest HTTP requests; use SQLite inspection only when public surfaces cannot establish the result, and use screenshots for browser-only preferences.

## Areas to observe

List journey-specific questions that help interpret the tester's report. Do not use these questions as an expected click path.
