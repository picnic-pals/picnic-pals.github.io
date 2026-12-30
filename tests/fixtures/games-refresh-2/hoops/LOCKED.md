# Spelling Basketball — v2 Option A, Daytime Court Boards

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`hoops_option_A_v2.png` is the approved 1280×800 landscape reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected v2 option. The shown clue is a red soup can, “A metal soup container.”, with the letter tiles a, k, n, c, m and u.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. The spelling screen `#sb` fills the screen at x=0, y=0, and CSS pixels correspond directly to screen pixels at this size. Code references are to `origin/develop` at `a302906`. These changes apply to the landscape spelling screen in `renderSpell()` in `games/hoops/hoops.js`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `hoops_option_A_v2.png` | 1280×800 | `23bb200ace968964797d6ff7aca2e4b1b97d9b9e54fefe5bb7ce32afdff57a5c` | `hoops/options/hoops_option_A_v2.png` |
| `layers/hoops_A_background_day_court.png` | 864×1152 | `cf3bcb8444ac213a20817495b22f9e8c9d53ddb2f14546571061fcfbae5f025e` | `hoops/options/layers/v2/hoops_A_background_day_court.png` |
| `layers/hoops_A_board_wood_cream.png` | 418×282 | `0bf78939b66936eeff312d026c534eefd6cffa9af6a3c2f6c2242a42012e9d33` | `hoops/options/layers/v2/hoops_A_board_wood_cream.png` |
| `layers/hoops_hoop.webp` | 481×851 | `c4630ee10dfab1243968fd0f78fe9e6010087732a07d02b5c1f1c16f31691f02` | `hoops/options/layers/v2/hoops_hoop.webp` |
| `layers/hoops_letter_tile_orange.png` | 217×229 | `f8f0dcb8618ec6f2e2ec0bdf608faeee38d562273bf0a10f8910baf1dd752384` | `hoops/options/layers/v2/hoops_letter_tile_orange.png` |
| `layers/hoops_word_slot_blue.png` | 259×260 | `0385d542078216eb02764a9dff9bfbf0d05dddc5896add4de10078819fd72c59` | `hoops/options/layers/v2/hoops_word_slot_blue.png` |

## Layers, placement and code targets

Layer order, bottom to top: daytime court, wooden boards (letter board z-index 3), hoop (4), tile sockets (4), clue board and word slots (5), letter tiles (6), speaker button (7), friends (8), existing header. The large cream panel `.sb-card` at x=18, y=94, 1244×688 is made invisible: in `games/hoops/hoops.css`, `#sb .sb-card` currently has `background: rgba(255,250,242,.95)` and a white inset ring and shadows. Clear its background and box shadow.

The two boards share the same top edge, y=150. The clue board is 28 px from the left edge and the letter board is 24 px from the right edge.

### `layers/hoops_A_background_day_court.png` — 864×1152

- **Purpose:** sunny daytime park with blue sky, trees and the basketball court.
- **Placement:** `img.sb-bg`, x=0, y=-453.3, 1280×1706.7. The screen clips this to 1280×800. It is a centered cover crop, calculated by `base()` in `games/hoops/hoops.js`.
- **Replaces:** retains the same daytime picture as `art/hoops/court_port.webp`, loaded as `img.sb-bg` by `base()` and also used by `body.sb-page` in `games/hoops/hoops.css`. This PNG has identical pixels to that existing WebP (SHA-256 `175c3e00b04436adfc702ae69f40373db28736520fcbf7a5bec9e45963db2d2c`), so the existing WebP can remain installed. Show the court without the soft overlays: disable `body.sb-page::before` (dimming and blur), `#sb .sb-soft` (cream blur added by `base({ soft: true, ... })`), and `#sb .sb-day-sun` (sunlight overlay from `addCourtAtmosphere()`) on this screen.

### `layers/hoops_A_board_wood_cream.png` — 418×282

- **Purpose:** wooden board with a cream center, used twice: the clue board on the left and the letter board on the right.
- **Clue placement:** `#sb .sb-pic-wrap`, x=28, y=150, 430×420, z-index 5. The picture is above the live clue text. Set `#sb .sb-pic-wrap img { max-height: 210px; }` and `#sb .sb-pic-wrap span { transform: translateY(-8px); max-width: 86%; margin-left: auto; margin-right: auto; text-align: center; }`.
- **Letter board placement:** new decorative element `.sb-letter-board`, a child of `#sb`, x=756, y=150, 500×430, z-index 3, `pointer-events: none`. Insert it before `.sb-card`.
- **CSS as shown:** both use `background: url(...) center / 100% 100% no-repeat`, stretching the whole board to fill its box.
- **Replaces:** the plain cream radial gradient and inset shadow of `#sb .sb-pic-wrap` in `games/hoops/hoops.css`, and the large single `.sb-card` panel. Clear the clue board's shadow and border color. Update the `wordCard()` position and size (previous clue box x=46, y=203, 378×290) in the landscape branch of `renderSpell()`.

### `layers/hoops_hoop.webp` — 481×851

- **Purpose:** basketball hoop with backboard, orange rim, net, teal pole and base, standing on the court between the two boards.
- **Placement:** x=528, y=214, 226×400, z-index 4, `position: absolute; pointer-events: none;`, as a child of `#sb`. The mockup class was `.sb-mock-hoop`. Center x=641; bottom of the box y=614. The ratio matches the source image (851/481). The friends stand in front of the lower hoop area, while the base remains visible between them.
- **Replaces:** adds a hoop to the spelling screen, which previously had none. Use the game's existing `art/hoops/hoop.webp`, which is byte-for-byte identical to this locked copy. The free-throw screen already loads it in `games/hoops/hoops.js` around lines 768 and 825 (`I('hoop', ART + hoopImg, 'sb-hoop', hx, hy, hw, hh)`). Add a separate instance in `renderSpell()`; leave the free-throw hoop and its front net overlay (`art/hoops/hoop_front.webp`, `.sb-hoopf`) as they are. The spelling mockup uses only the single `hoop.webp` image.

### `layers/hoops_word_slot_blue.png` — 259×260

- **Purpose:** blue outlined slot for each letter of the word. Letters are rendered live by code.
- **Placement:** three `#sb .sb-box` slots, each 96×96, at y=191 and x=846, 956 and 1066, z-index 5. Horizontal gap 14 px. The row is centered at x=1004 on the right board (board center x=1006).
- **CSS as shown:** `background: url(...) center / 100% 100% no-repeat; border-color: transparent; box-shadow: none;`. Keep the dark live letters (63 px in this layout).
- **Replaces:** the plain cream background, tan border and shadow of `#sb .sb-box` in `games/hoops/hoops.css`. The mockup applied this appearance to the slots, including `.sb-box.next`, which previously used a blue CSS border. If implementing other states (`.over`, `.fill`, `.good`, `.bad`, `.show`), preserve their feedback without changing the resting appearance shown here.

### `layers/hoops_letter_tile_orange.png` — 217×229

- **Purpose:** orange-edged, cream letter tile. Letters are rendered live by code.
- **Placement:** six `#sb .sb-tile` buttons, each 96×96, z-index 6.
  - First row: y=321, x=788, 900, 1012 and 1124.
  - Second row: y=433, x=900 and 1012.
  - Horizontal gap 16 px; vertical gap 16 px.
- **CSS as shown:** `background: url(...) center / 100% 100% no-repeat; border-color: transparent; box-shadow: none;`. Keep the dark live letters (60 px in this layout).
- **Replaces:** the plain cream gradient, border and shadows of `#sb .sb-tile` in `games/hoops/hoops.css`.

The mockup moved all landscape spelling slots, tiles and their sockets (`.sb-box`, `.sb-sock`, `.sb-tile`) by +118 px horizontally and −78 px vertically from the original layout. Apply this arrangement in the landscape branch of `renderSpell()`, including the corresponding layout positions used for dragging and moving letters. Keep the existing `.sb-sock` sockets underneath the tiles.

## Speaker button

The existing blue round speaker button `#sb .sb-speak` sits under the clue board at **x=204, y=582, 74×74**, z-index 7. The clue board ends at y=570, leaving a 12 px gap. The button center is x=241; the clue board center is x=243.

Keep its existing art and behavior. Previously it was to the right of the clue at x=432, y=309, 78×78. Change its position and size in the landscape branch of `renderSpell()`, where it is created with `E('speaker', 'sb-speak', ...)`, and set z-index 7 instead of the default 6 in `games/hoops/hoops.css`.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers. They stand on the court on either side of the hoop.

| Character | Source | Placement in the mockup |
| --- | --- | --- |
| Apple player | Inline SVG rendered by `A.Blobs.forProfile(P, { expr: 'idle' })` from `js/core/blobs.js`, called by `addPlayer()` in `games/hoops/hoops.js`. Profile blob `apple`, classic color. | `.sb-player`, **x=430, y=545, 245×245**, z-index 8. Left of the hoop; box bottom y=790. Previously 170×170 at x=104, y=592. |
| Banana friend | Locked light-gloss `/workspace/kids-games/_incoming/characters/locked/banana/front_512.webp` (512×512), SHA-256 `0988562c9e01c07d7072a17e8cab78001301833bf1b09f9a3550d37e2d5a18f7`. | `img.sb-friend`, **x=705, y=555, 230×230**, z-index 8. Right of the hoop; box bottom y=785. Previously 153×153 at x=282, y=609. |

Replace the landscape positions and sizes in `renderSpell()` for `addPlayer()` and the `img.sb-friend` creation, and set both to z-index 8 (currently 4 in `#sb .sb-player` and `#sb .sb-friend`). The game loads the banana from `art/hoops/banana/front_512.webp`. To match this mockup, use the locked light-gloss banana for the spelling screen; if other poses from `art/hoops/banana/` remain, keep the resting pose consistent. The player remains the chosen profile avatar.

The existing header, home button and progress indicators stay as shown.
