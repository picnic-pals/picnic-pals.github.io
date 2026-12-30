# Food Fight — Option A, Sunny Woven Placemats

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`foodfight_option_A.png` is the approved 768×1024 portrait reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected option.

Unless noted otherwise, positions are in pixels on the 768×1024 portrait screen, measured from the top-left. The play stage `.stage-scale` is scaled by 1.42222 and starts at x=100, so a CSS pixel inside the stage is 1.42222 screen pixels. Code references are to `origin/develop` at `a302906`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `foodfight_option_A.png` | 768×1024 | `d4941d8510a7aa0605470199fe8ffba8223c3dd6de496e3007a9dec02ff2a244` | `foodfight/options/foodfight_option_A.png` |
| `layers/foodfight_A_background_sunny_blanket.jpg` | 864×1152 | `617db1144c9a90fbb91ab4e96ebdeeb964e112d96ae81adc2d7d87774b9af63b` | `foodfight/options/layers/foodfight_A_background_sunny_blanket.jpg` |
| `layers/foodfight_A_placemat_woven_yellow.png` | 286×287 | `71b51412fe348f98fd975ff2c304846cfb51c943bc29c00a2f60fb7523054d01` | `foodfight/options/layers/foodfight_A_placemat_woven_yellow.png` |
| `layers/foodfight_A_napkin_pink_lace.png` | 280×282 | `f1744ab29dde94f563afe11896f6f1e43635348d25122c4b897878220487b2c0` | `foodfight/options/layers/foodfight_A_napkin_pink_lace.png` |
| `layers/foodfight_card_frame_yellow_dots.png` | 325×224 | `a8da9ec58ec015b0b3126eb6e087db3cd8f89fb93f97bf5522f27fa08844b596` | `foodfight/options/layers/foodfight_card_frame_yellow_dots.png` |
| `layers/foodfight_card_frame_pink_dots.png` | 319×218 | `7299b556a8287b897eac1de2a1ceb88264759a511d5b91d25e66aef8d94674f2` | `foodfight/options/layers/foodfight_card_frame_pink_dots.png` |

## Layers, placement and code targets

Layer order, bottom to top: background, placemat and napkin, card frames with live numbers, banner, friends, existing header and footer. The banner, title sign, header buttons, Hint button and splat meter stay as they are. The shown round is “Tap who has LESS”, with “9 + 6” on the top card and “11” on the bottom card.

### `layers/foodfight_A_background_sunny_blanket.jpg` — 864×1152

- **Purpose:** sunny picnic blanket, pink gingham, picnic basket at the left, strawberries and daisies at the edges, grass along the bottom.
- **Placement:** cover the full 768×1024 screen. The image is already 3:4, so cover scales it uniformly to 768×1024 with no crop. CSS used in the mockup: `background-image: url(...); background-size: cover; background-position: center 42%;` on `body`, `.stage-frame` and `#foodfight`.
- **Replaces:** the picnic-table background on `body` in `games/foodfight/foodfight.css`, currently `art/backgrounds/foodfight_1152x1536.*` and `art/backgrounds/foodfight_1536x2048.*`. Also set any matching `.stage-frame` background if that element paints the same image.

### `layers/foodfight_A_placemat_woven_yellow.png` — 286×287

- **Purpose:** woven yellow placemat behind the top card, replacing the plain yellow panel.
- **Placement:** `.ff-yellow::before`, 360×176 stage CSS pixels (512×250 on screen), centered horizontally and at 52% of the mat height. Screen box: x=128.4, y=326.9, 512×250.3. The top mat itself, `.ff-mat.ff-yellow`, stays at x=111.4, y=341.3, 546.1×213.3 and remains the tap target.
- **CSS as shown:** `content: ""; position: absolute; left: 50%; top: 52%; transform: translate(-50%, -50%); width: 360px; height: 176px; background: url(...) center / 100% 100% no-repeat; z-index: 0; pointer-events: none;`
- **Replaces:** the yellow fill, dashed border and inner shadow of `.ff-mat` and `.ff-yellow` in `games/foodfight/foodfight.css` (`background: radial-gradient(ellipse, #fff4c8, #ffe8a1)`, `border: 3px dashed #e9c56d`, `box-shadow: inset 0 0 0 4px #ffffff55`). Set those to transparent. Keep the mat’s size and tap behavior.

### `layers/foodfight_A_napkin_pink_lace.png` — 280×282

- **Purpose:** pink lace napkin behind the bottom card, replacing the plain pink panel.
- **Placement:** `.ff-pink::before`, same size and anchor as the placemat: 360×176 stage CSS pixels. Screen box: x=128.4, y=618.8, 512×250.3. The bottom mat, `.ff-mat.ff-pink`, stays at x=111.4, y=633.2, 546.1×213.3.
- **CSS as shown:** the same rule as the placemat, with this image.
- **Replaces:** the pink fill and border of `.ff-pink` in `games/foodfight/foodfight.css` (`background: radial-gradient(ellipse, #ffe5e4, #ffc6cd); border-color: #efa4af;`). Set those to transparent.

### `layers/foodfight_card_frame_yellow_dots.png` — 325×224

- **Purpose:** yellow dotted card frame for the lemon card.
- **Placement:** stretched to the card’s `::before`, `inset: 0`. Top card in the mockup: x=238.8, y=357.0, 291.3×182.0. If the lemon card is the bottom card on another round, the frame follows that card.
- **CSS as shown:** `.ff-card.ffx::before { border-image: none; border: 0; background: url(...) center / 100% 100% no-repeat; }` The card stays `position: relative; z-index: 2`.
- **Replaces:** the stitched-patch border image on `.ff-card.ffx::before` in `games/foodfight/foodfight-cards-optB.css`, which uses `art/food-fight/cards/optB_front_lemon_3x.png` for `.ffx-lemon`. Keep the live number, expression, “Solve first” chip and motif behavior. Back faces (`.ffx-back`) were not shown; keep their current backs unless a matching locked back is requested.

### `layers/foodfight_card_frame_pink_dots.png` — 319×218

- **Purpose:** pink dotted card frame for the strawberry card.
- **Placement:** stretched to that card’s `::before`, `inset: 0`. Bottom card in the mockup: x=238.8, y=648.9, 291.3×182.0.
- **CSS as shown:** `.ff-card.ffx-strawberry::before { background-image: url(...); }` together with the border-image removal above.
- **Replaces:** `art/food-fight/cards/optB_front_strawberry_3x.png` on `.ff-card.ffx.ffx-strawberry::before`.

### Other mockup styling, no new image

- `.ff-friend { transform: none; }` removes the existing friend scale so the friends stay at their normal size.
- The footer line “Both cards are up. Take your time.” is moved down and given a cream pill so it does not overlap the apple: `.ff-footer p { transform: translateY(14px); background: rgba(255,248,232,.92); border-radius: 14px; padding: 1px 12px; display: inline-block; }`. The 14px is stage CSS, about 20 screen pixels. In the mockup the paragraph is at about x=173, y=966.
- `.ff-banner` is unchanged: x=111, y=560, 546×67.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers. Lemon and apple have no locked light-gloss refresh, so the mockup uses the repo sprites.

| Sprite | Source | Placement in the mockup | SHA-256 |
| --- | --- | --- | --- |
| `lemon/thinking_256.webp` | `assets/picnic/friends/lemon/thinking_256.webp` (repo) | Opponent, image x=230, y=236, 107×91. Friend box x=222, y=228, 124×108. | `f7840804e5b756771d9f79f98a1ea85a4a7fec73bbb96e3eb1a27adaf31026da` |
| `apple/thinking_256.webp` | `assets/picnic/friends/apple/thinking_256.webp` (repo) | Player, SVG image x=156, y=863, 93×88. Friend box x=141, y=852, 124×108. | `d8bba8f7ff89fbe2c1d8dc2373d567fdbb7adee28fca0f160f51d26748f5ae7f` |

The opponent portrait is loaded by `games/foodfight/foodfight.js` from `assets/picnic/friends/lemon/<pose>_256.webp`. The player portrait is the current pal art.
