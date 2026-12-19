# @lukurauha/shelf

Astro integration and EmDash native plugin for **lukurauha shelf**.

Requires Node.js 24+, Astro 7+, EmDash 1.6+, `@astrojs/react` 7+, and React 19+.

## Install

```sh
pnpm add @lukurauha/shelf
# or scaffold a standalone project:
pnpm create lukurauha-shelf my-shelf
```

Add `shelfPlugin()` to `emdash({ plugins })` and `lukurauhaShelf()` to Astro `integrations`. See [Add to an existing Astro + EmDash site](https://shelf.lukurauha.me/docs/getting-started/#add-to-an-existing-astro--emdash-site) for the full `astro.config.mjs`, `src/live.config.ts`, and EmDash collection setup.

## Documentation

- Offline docs (English): [`./docs/README.md`](./docs/README.md)
- Online docs: https://shelf.lukurauha.me/docs/ ([日本語](https://shelf.lukurauha.me/ja/docs/))
- Roles, visibility, and limits: https://shelf.lukurauha.me/docs/data/
- Options and component overrides: https://shelf.lukurauha.me/docs/customizing/
- LLM indexes: https://shelf.lukurauha.me/llms.txt (EN), https://shelf.lukurauha.me/ja/llms.txt (JA)

## Term explanations

The seeded `books` collection includes a **Term explanations** repeater. In EmDash, add a row with an ID such as `iot`, the term and its explanation. Link the term in the body to `#note-iot`. Preview the draft to check where the note opens.

Markdown imports can create both the links and the notes:

```markdown
IoT[^iot] devices can exchange measurements.

[^iot]: Internet of Things. Devices exchange data over a network.
```

Use `[the full term][^id]` for a multiword term. Start footnote definitions on separate lines. For an existing collection, add an optional `repeater` field with `id` and `term` as `string` subfields and `body` as a `text` subfield. Shelf uses `notes` on the `books` collection by default. Set `fields.notes` to use another field or collection.

Readers can open the published explanation near the term or hide the annotations in display settings.
