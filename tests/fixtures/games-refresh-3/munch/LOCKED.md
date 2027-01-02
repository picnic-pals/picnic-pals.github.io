# Chomp Champ — Option A, Picnic Plates

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`munch_option_A_play.png` and `munch_option_A_menu.png` are the approved 1280×800 landscape reference mockups. They are flattened references only; do not install either one as a game background. All files below are byte-for-byte copies of the selected option A files.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. Code references are to `origin/develop` at `8d14049`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `munch_option_A_play.png` | 1280×800 | `adaff79c4566f89966c80c443d6cdf37598aa5246537c916773afe61df054eeb` | `munch/options/munch_option_A_play.png` |
| `munch_option_A_menu.png` | 1280×800 | `0ceaaf60b81291bd433e14d836190dd4641e238b523b62b50154709041cb6201` | `munch/options/munch_option_A_menu.png` |
| `layers/munch_A_plate_blue.png` | 270×273 | `9d0ec1141cb97b53f52a870ca401c1b435ce0e75972049c653739e464bec54ce` | `munch/options/layers/munch_A_plate_blue.png` |
| `layers/munch_A_plate_pink.png` | 267×272 | `1f6921e520382e3dcfe8cabe366b2663848b83f60c2ca35878dc83d8719fa880` | `munch/options/layers/munch_A_plate_pink.png` |
| `layers/munch_A_plate_yellow_selected.png` | 269×273 | `31c6b1f91622948d026f6bc7986f763c419ecc5b10df451bd892f9ca0832cf14` | `munch/options/layers/munch_A_plate_yellow_selected.png` |
| `layers/munch_A_menu_sunny_picnic.jpg` | 1280×800 | `8fcdf912527fa9c56ab0553a3d781cdbc67e3853df84edab505260c5fc806da5` | `munch/options/layers/munch_A_menu_sunny_picnic.jpg` |

## Play screen

The play background stays the existing blanket, `games/munch/art/meadow-picnic-day.jpg` (1280×720, SHA-256 `0986f41e3998586fd1731d3092a61219442f4dd0b16857a81570e6893563de07`), shown by `.m2-bg` with `background-size: cover` and `background-position: center`. It is retained game art, not a new option A layer, so it is not copied here.

`#board` is at x=188, y=189, 904×506. The board is 5 columns by 4 rows. Each cell is 174×120. Column left edges are x=188, 371, 553, 736 and 918. Row top edges are y=189, 318, 447 and 576.

Plate art is stretched to the cell: `background: ... center / 100% 100% no-repeat`. Use the full `background` shorthand, because `.cell.here` sets `background` and would otherwise reset `background-size`.

### `layers/munch_A_plate_blue.png` — 270×273

- **Purpose:** light blue picnic plate for the odd board cells that are not the current tile.
- **Placement:** each matching `.cell`, filling the 174×120 cell.
- **Replaces:** in `games/munch/munch-2.css`, the translucent cream fill, white border and shadows on `html body.munch2 #game#game #board .cell` (around lines 260–266). Mockup rule: odd DOM children that are not `.here` use the blue plate, with `border-color: transparent` and `box-shadow: none`.

### `layers/munch_A_plate_pink.png` — 267×272

- **Purpose:** pink picnic plate for the even board cells that are not the current tile.
- **Placement:** each matching `.cell`, filling the 174×120 cell.
- **Replaces:** the same cream cell fill. Mockup rule: even DOM children that are not `.here` use the pink plate. In the shown board, the first row reads yellow (current), pink, blue, pink, blue.

### `layers/munch_A_plate_yellow_selected.png` — 269×273

- **Purpose:** yellow picnic plate marking the current tile.
- **Placement:** `.cell.here`. In the shown board this is the first cell, x=188, y=189, 174×120. The equation stays at the top of the current tile (`.cell.here:has(.st-eq) > .lbl` keeps `height: 35%`).
- **Replaces:** `html body.munch2 #game#game #board .cell.here` (around lines 307–312), which currently uses `background: rgba(255,247,211,.9)` and the pink ring `box-shadow: 0 0 0 3px #c95c80, 0 4px 10px #71404a44`. The yellow plate replaces that fill, border and ring.

Night rules at lines 578–584 of `munch-2.css` still paint the old cell fills. This lock is the daytime look shown. Night would need the same plate backgrounds if night play should match.

Owned, tried and eaten states keep their current meaning. They were not restyled in the approved mockup beyond the plate art on the ordinary and current tiles.

## Start menu

### `layers/munch_A_menu_sunny_picnic.jpg` — 1280×800

- **Purpose:** sunny meadow picnic background for the start menu, with the blanket, baskets, berries and bunting.
- **Placement:** full screen behind the menu, `center / cover no-repeat`.
- **Replaces:** the current menu page background on `body.menu`, `body` and `.stage-frame`. `#menu` is made transparent so this picture shows through.
- **Readability pills kept from the mockup:** `#menuHi` (“Hi, Player 1!”) at about x=582, y=113, 117×28 gets `background: rgba(255,250,240,.9)`, `border-radius: 999px`, `padding: 2px 14px`, and `color: #4a3560`. `#menu .keys` at about x=393, y=655, 440×43 gets `background: rgba(255,250,240,.82)`, `border-radius: 16px`, `padding: 4px 12px`.
- **Unchanged menu controls:** Let's munch `button.mtile.lets` x=121, y=229, 375×289. Free Play x=513, y=229, 288×289. 2 Players x=818, y=229, 288×289. High scores x=538, y=555, 150×75. Home x=23, y=41, 75×75. Music x=1093, y=41, 75×75.

## Friend sprites

Friends are composited by the game code. They are not baked into the plate or menu art.

- Play screen player: blueberry, `assets/picnic/friends/blueberry/front_256.webp`, in `#me.actor.p1`. The actor is at x=215, y=189, 120×120. The holder is at x=229, y=233, 91×77. The mockup enlarges the holder with `transform: scale(1.22)` and `transform-origin: 50% 70%`.
- Start menu: the existing blueberry on Let's munch, and the existing blueberry and apple on 2 Players. Those menu friends are unchanged.

The flattened mockups already include these friends. Install the layers, not the mockups.
