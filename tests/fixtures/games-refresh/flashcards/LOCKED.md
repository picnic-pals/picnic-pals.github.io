# Flash Cards — Option B, Picnic Table

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`flashcards_option_B.png` is the approved 1280×800 reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected option.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. Code references are to `origin/develop` at `45f1bf9`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `flashcards_option_B.png` | 1280×800 | `43e207b345b70c1db28c671aff5e4fc901d05e46c08c1e7e45df568e40a82e5c` | `flashcards/options/flashcards_option_B.png` |
| `layers/flashcards_B_background.jpg` | 1280×720 | `17c3a275eaeb500e1a6669764b6ed36d96adb7af96e78e3da3fbf994fb62ead2` | `flashcards/options/layers/flashcards_B_background.jpg` |
| `layers/flashcards_B_card_frame_wood.png` | 372×286 | `6f9e5808f97059661b10c01331a28ce62cfd27e2295285db0b5bebe93e0074e1` | `flashcards/options/layers/flashcards_B_card_frame_wood.png` |

## Layers, placement and code targets

Layer order, bottom to top: background, question and answer cards with live text, friend, existing header and controls. `#fc` is a 1024×640 stage scaled by 1.25 to fill 1280×800; CSS pixels inside `#fc` are given where relevant. Keep the existing equation and answer sizes: the equation is 130 px and answers are 64 px in stage CSS (`.eq`, `.fc-ans`).

### `layers/flashcards_B_background.jpg` — 1280×720

- **Purpose:** wooden picnic table with a park, napkins and lemonade in the surrounding scene.
- **Placement:** cover the full 1280×800 screen, anchored at the center. Scale uniformly to 1422.2×800 and crop about 71.1 px from each side. CSS: `background: url(...) center / cover no-repeat`.
- **Replaces:** the `#fc` background in `games/flashcards/flashcards.css`, currently `#f6d6df url('../../art/flashcards/bg.webp') center / cover no-repeat`, which uses `art/flashcards/bg.webp`. Keep the existing basket (`art/flashcards/basket_back.png` and `basket_front.png`).

### `layers/flashcards_B_card_frame_wood.png` — 372×286

- **Purpose:** transparent wooden frame with a cream center, shared by the question card and all answer cards.
- **Placement:** nine-slice border image on `.fc-card .face` and `.fc-ans`, anchored to each element's outer edges.
  - Question card `#fcCard`: x=30, y=170, 650×525.
  - Answer cards, 2×2 grid, each about 258.8×253.8: top-left (715, 170), top-right (991.3, 170), bottom-left (715, 441.3), bottom-right (991.3, 441.3).
- **CSS as shown:** `border-style: solid; border-width: 24px; border-image: url(...) 26 fill / 24px stretch; background: none; box-shadow: none; filter: drop-shadow(0 8px 6px rgba(50,30,20,.30));` These border widths are CSS pixels inside the scaled stage (30 px on the 1280×800 screen).
- **Replaces, in `games/flashcards/flashcards.css`:**
  - `.fc-card .face`: `border-image` using `art/flashcards/flashcard_front.png`, and the later white background override for `.fc-card .face`.
  - `.fc-card .face.back`: `border-image-source` using `art/flashcards/flashcard_back.png`, and its light blue background override, because the mockup rule applied to every `.fc-card .face`.
  - `.fc-ans`: white background, dark border and box shadow.
  - `.fc-ans::before`: the red-and-white answer-card stripe; hide it with `display: none`.
  - Update the card entries in `games/flashcards/flashcards-art.js` only if the installed asset names change. The decorative `.fc-deck` cards were not restyled in the play mockup; update them only if consistency across screens is wanted.
  - Preserve correct and incorrect feedback (`.fc-ans.right`, `.fc-ans.show`, `.fc-ans.miss`), which currently depends on background colors and the stripe that the mockup hides. Those states are not shown in the mockup.
- **Buttons:** the answer cards use this same wooden frame. The existing Home, sound, help and settings buttons remain unchanged. The shared colored Flash Cards buttons that were saved as extra assets were not used in the chosen mockup and are not part of this lock.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers.

| Sprite | Source | Placement in the mockup | SHA-256 |
| --- | --- | --- | --- |
| `pancake/thinking_512.webp` | `/workspace/kids-games/_incoming/characters/locked/pancake/thinking_512.webp` | Header area, image box x=950, y=0, 130×130; `object-fit: contain`. | `919861d17f9e774da8fc4ad8f52c75e637f23b7e1fcb609e4b9cdac00c8b393d` |

The current Flash Cards play screen does not show a friend there. Add a decorative, non-tappable image directly inside `#fc` in `games/flashcards/index.html` (or in `games/flashcards/flashcards.js`), using `A.FlashArt.friend()` from `games/flashcards/flashcards-art.js`. Set it to `position: absolute; left: 760px; top: 0; width: 104px; height: 104px; object-fit: contain; z-index: 25; pointer-events: none;` in stage CSS. This puts it above the table, between the progress indicator and the settings button. `.fc-header` has z-index 30, so the existing header controls stay above it.
