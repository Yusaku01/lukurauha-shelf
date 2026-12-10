# lukurauha — Brand Guidelines

## 1. Logo

**Concept**: A solid book block carved with a spine groove (**l**) and a thin fore-edge groove (**r**), revealing the initials of _luku_ (reading) and _rauha_ (peace/quiet). Most of the surface remains filled; only the grooves are cut away, with a generously rounded fore-edge corner.

**Variants**: Horizontal (primary), stacked, mark only, wordmark only.

| Use case                         | File                                                                                                                                                                                                                                                             |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Horizontal (primary)             | `horizontal.svg`                                                                                                                                                                                                                                                 |
| Horizontal with lamp accent      | `horizontal-lamp.svg`                                                                                                                                                                                                                                            |
| Horizontal for dark surfaces     | `horizontal-reversed.svg`                                                                                                                                                                                                                                        |
| Product lockup (lukurauha shelf) | `shelf-horizontal.svg`                                                                                                                                                                                                                                           |
| Product lockup with lamp         | `shelf-horizontal-lamp.svg`                                                                                                                                                                                                                                      |
| Product lockup, dark surfaces    | `shelf-horizontal-reversed.svg`                                                                                                                                                                                                                                  |
| Stacked                          | `stacked.svg`                                                                                                                                                                                                                                                    |
| Wordmark only                    | `wordmark.svg`                                                                                                                                                                                                                                                   |
| Mark                             | `symbol.svg` / `symbol-lamp.svg` / `symbol-reversed.svg`                                                                                                                                                                                                         |
| Small mark (16–24 px)            | `symbol-small.svg` (wider grooves)                                                                                                                                                                                                                               |
| Monochrome (black / white)       | `lukurauha-*-black.svg` / `lukurauha-*-white.svg`                                                                                                                                                                                                                |
| Favicon & PWA icons              | `packages/create-lukurauha-shelf/template/public/` and `demos/shelf/public/` (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `site.webmanifest`); `sites/docs/public/` (`favicon.ico`, `favicon.svg`) |

## 2. Clear space

Keep clear space on all sides equal to at least the width of the **l** spine bar (roughly 1/6 of the mark height), scaling proportionally with the logo.

## 3. Minimum size

| Variant    | Screen                                  | Print      |
| ---------- | --------------------------------------- | ---------- |
| Horizontal | 96 px wide                              | 25 mm wide |
| Mark       | 24 px (`symbol-small.svg` for 16–24 px) | 6 mm       |

## 4. Palette

| Name   | HEX       | RGB         | CMYK (reference; proof before print) |
| ------ | --------- | ----------- | ------------------------------------ |
| Spruce | `#1E2B27` | 30 43 39    | 30 0 9 83                            |
| Paper  | `#F7F5EE` | 247 245 238 | 0 1 4 3                              |
| Lamp   | `#D9963A` | 217 150 58  | 0 31 73 15                           |
| Night  | `#161D1B` | 22 29 27    | 25 0 7 89                            |

**Approved combinations**:

- Spruce logo on Paper or Birch surfaces (primary)
- Paper logo on Spruce or Night surfaces (`reversed`)
- Black logo on white surfaces

**Lamp accent usage**: Only color the `r` groove (`*-lamp`). Always use a non-lamp variant when printing in a single ink color.

## 5. Typography

- Wordmark: **Literata** (weight 480, tracking +12/1000, outlined SVG paths), licensed under the SIL Open Font License 1.1.

## 6. Avoid

- Stretching, rotating, drop shadows, outlines, or gradients
- Filling in or altering the width/position of the grooves
- Coloring anything outside the `r` groove with Lamp
- Changing proportions or spacing between mark and wordmark
- Re-typesetting the wordmark from live font text
- Placing the logo directly over busy photography (use solid backgrounds)

## 7. Pending before commercial print/trademark use

- Trademark clearance across target jurisdictions before commercial registration
- Pantone matching and print proofing for physical production
