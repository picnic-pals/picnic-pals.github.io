# Tap & Giggle — Option C, Spring Garden Deck

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`tiny_option_C.png` is the approved 1280×800 reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected option.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. Code references are to `origin/develop` at `45f1bf9`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `tiny_option_C.png` | 1280×800 | `c183fe2d0328512d8fc509acbef5a51f49db0a90a42d36fb2491b5d4cd56002c` | `tiny/options/tiny_option_C.png` |
| `layers/tiny_C_background.jpg` | 1280×720 | `cb76bf6a7c96797ac64adc99bf6a043c7b0f122dbf41bd11e41cf6570b94b524` | `tiny/options/layers/tiny_C_background.jpg` |
| `layers/tiny_C_card_frame_napkin.png` | 368×374 | `12d713d2f1c3e28f2629a720750430c67145a42dad3156a0ff61bf4754c79f28` | `tiny/options/layers/tiny_C_card_frame_napkin.png` |

## Layers, placement and code targets

Layer order, bottom to top: background, card frames, friend sprites, prompt and existing controls. Keep the existing layout and tap targets. The existing Home, repeat, help and settings buttons remain unchanged; the answer cards are the only tappable elements in this game that use new art.

### `layers/tiny_C_background.jpg` — 1280×720

- **Purpose:** full-screen Spring Garden Deck scene: sky, picket fence, flowers, wooden deck and mint gingham blanket.
- **Placement:** cover the full 1280×800 screen, anchored at the center. Scale uniformly to 1422.2×800 and crop about 71.1 px from each side. CSS: `background: url(...) center / cover no-repeat`.
- **Replaces:** the cream-to-pink gradient in `body` in `games/tiny/tiny.css` (`linear-gradient(#fff6e8, #ffe9f1)`). Change only this game's stylesheet, not the shared `body` rule in `css/core.css`. Suggested new asset location: `art/tiny/`.

### `layers/tiny_C_card_frame_napkin.png` — 368×374

- **Purpose:** transparent scalloped cream napkin frame with a mint inner border. It is both the card frame and the visual for each answer button.
- **Placement:** stretch to fill each `.ttile` and anchor the whole image to the tile's four edges. The three tiles are 280×280, each at y=378, with x=196, x=500 and x=804 (24 px gaps). For other numbers of choices, let the existing `.tgrid` place the same frame on every tile.
- **CSS as shown:** `background: url(...) center / 100% 100% no-repeat; box-shadow: none; filter: drop-shadow(0 10px 8px rgba(60,40,30,.28));`
- **Replaces:** the white background and pink box shadow of `.ttile` in `games/tiny/tiny.css`. Keep the existing tile dimensions, padding and animations. Restore or preserve a visible correct-answer highlight for `.ttile.yay`, because the mockup removed the tile box shadows (the shown round did not include that state).

### Prompt

The prompt `#askTxt` (`.asktxt`) stays live text, to the right of the host friend. In the mockup it is at x=598, y=151, about 242×50, 28 px. The shown cream backing is CSS in `games/tiny/tiny.css`: `background: rgba(255,253,245,.88); padding: 8px 22px; border-radius: 26px; box-shadow: 0 4px 0 rgba(120,80,50,.18); max-width: none;`.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers.

| Sprite | Source | Placement in the mockup | SHA-256 |
| --- | --- | --- | --- |
| `strawberry/front_512.webp` | `/workspace/kids-games/_incoming/characters/locked/strawberry/front_512.webp` | Host at `#pal`, x=440, y=104, 144×144. | `88907ba4f77bac0cc292abfe6a65490a52ab87a79df41737e647a9eafd759bda` |
| `cookie/front_512.webp` | `/workspace/kids-games/_incoming/characters/locked/cookie/front_512.webp` | Left answer card, centered image box x=231, y=413, 210×210. | `a78e079d24a51492a7efd965aafad5434461cbdd22a3459e2cf1826514121a25` |
| `strawberry/front_512.webp` | `/workspace/kids-games/_incoming/characters/locked/strawberry/front_512.webp` | Middle answer card, centered image box x=535, y=413, 210×210. | `88907ba4f77bac0cc292abfe6a65490a52ab87a79df41737e647a9eafd759bda` |
| `corn/front_256.webp` | `assets/picnic/friends/corn/front_256.webp (repo)` | Right answer card, centered image box x=839, y=413, 210×210. | `2ac8b3a08d54bdc2f3406556a9e5b6918665962147d6149f21daa497e003356d` |

`img()`, `foodArt()` and `pal()` in `games/tiny/tiny.js` load `assets/picnic/friends/<friend>/<pose>_256.webp`. To match this mockup, install the refreshed light-gloss sprites into that friends folder so the same code composites them.
