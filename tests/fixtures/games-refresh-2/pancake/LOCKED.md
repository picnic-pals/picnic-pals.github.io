# Pancake Stack Race — Option A, Sunny Menu Board

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art. That includes the one and ten bins where they are shown.

`pancake_option_A.png` is the approved 1280×800 landscape reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected option.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. The stage is scaled by 1.25, so a CSS pixel inside the stage is 1.25 screen pixels. Code references are to `origin/develop` at `a302906`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `pancake_option_A.png` | 1280×800 | `c845fbdc7a17180399081d632bdb6da92ea9aee68daff2d19b0743e7d4e65901` | `pancake/options/pancake_option_A.png` |
| `layers/pancake_A_background_sunny_stand.png` | 1280×800 | `f1f289d638d816753efc97acdd5a27c8bc8a04a9b6a9dd97f3a05c7f3ed4a283` | `pancake/options/layers/pancake_A_background_sunny_stand.png` |
| `layers/pancake_A_menu_board_wood.png` | 663×294 | `69afc78e8252866b0e6b5247212020f80fd7a2b40db09ad58d81d33516288541` | `pancake/options/layers/pancake_A_menu_board_wood.png` |

## Layers, placement and code targets

Layer order, bottom to top: stand background, wooden menu board, live prompt and number, bins, stacking plate, Check with syrup button, buddy, existing header. The big white order panel is removed so the painted counter, placemats, mugs and griddle stay visible.

### `layers/pancake_A_background_sunny_stand.png` — 1280×800

- **Purpose:** the existing sunny breakfast stand, fitted to 1280×800, including the window, shelves, counter, placemats, mugs and griddle.
- **Placement:** fill `#pcStand`, x=0, y=0, 1280×800. CSS used in the mockup: `background-size: 100% 100%`.
- **Replaces:** the landscape stand background on `.pc-stand` (`#pcStand`) in `games/pancake/pancake.css`, currently `url("../../art/pancake/stand_bg_landscape.webp")` with `background-size: cover` and `background-position: center 58%`. This layer is that same sunny stand, resized to 1280×800. Use it as the full-screen stand background, `background-size: 100% 100%`, and do not cover it with the old white card.

### `layers/pancake_A_menu_board_wood.png` — 663×294

- **Purpose:** wooden menu board on the left wall, behind the prompt and the target number.
- **Placement:** screen box x=36, y=140, 250×190. In the mockup it was a `position: fixed` child of `#pcStand`, with left, top, width and height divided by the 1.25 stage scale: left 28.8px, top 112px, width 200px, height 152px in stage CSS. `z-index: 4`.
- **Replaces:** the plain white panel. In `games/pancake/pancake.css`, `.pc-card` is `background: #fffef8; border: 3px solid #5a3d1c;` with a radius and shadow. The mockup set `.pc-card` background, border and shadow to transparent. `#pcCard` / `.pc-card` remains the layout host at x=75, y=100, 1130×313, but it is no longer a visible panel. `#pcCardHost` and `.pc-card` need `overflow: visible` so the moved pieces can sit on the counter.

### Moved controls, existing art

These keep their existing art. Only their positions change, and the bins stay as shown.

| Element | Screen box | Notes |
| --- | --- | --- |
| `#pcAsk` “Make 31.” | x=78, y=168, 133×38 | On the menu board. |
| `.pc-num` “31” | x=96, y=214, 111×73 | On the menu board, under the prompt. |
| `#pcBins` | x=36, y=612, 208×106 | Row on the front face of the counter, lower left. `flex-direction: row; align-items: flex-end; gap: 10px;` |
| one bin | x=36, y=640, 78×78 | Unchanged art. |
| ten bin | x=126, y=612, 118×106 | Unchanged art. |
| `.pc-plate-col` stacking plate | x=508, y=392, 263×205 | On the center griddle. |
| `#pcReady` “Check with syrup” | x=500, y=648, 263×70 | Centered on the front of the counter. |

The mockup moved each piece with `transform: translate(...)` from its laid-out position, dividing the screen delta by 1.25. `position: relative; z-index: 8;`.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers.

| Sprite | Source | Placement in the mockup | SHA-256 |
| --- | --- | --- | --- |
| `strawberry/front_512.webp` | `/workspace/kids-games/_incoming/characters/locked/strawberry/front_512.webp` | Buddy `img.pc-buddy`, x=1006, y=568, 238×238. | `88907ba4f77bac0cc292abfe6a65490a52ab87a79df41737e647a9eafd759bda` |

The buddy is chosen by the game and can be another friend. This mockup uses strawberry, swapped to the locked light-gloss `front_512.webp`. `friendImg()` in the pancake game loads the buddy from the picnic friends folder. To match this mockup when the buddy is strawberry, install the refreshed light-gloss sprite into that folder so the same code composites it. The opponent plate label in this mockup reads “Jammy”.
