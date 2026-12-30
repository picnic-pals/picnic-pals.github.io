# Picnic Pass — Option A, Sunny Orchard Stadium

**Status: locked by owner.** Use this option exactly as shown, with no changes to the art.

`football_option_A.png` is the approved 1280×800 reference mockup. It is a flattened reference only; do not install it as a game background. All files below are byte-for-byte copies of the selected option.

Unless noted otherwise, positions are in pixels on the 1280×800 landscape screen, measured from the top-left. Code references are to `origin/develop` at `45f1bf9`.

## Files and SHA-256

| Locked file | Size | SHA-256 | Copied from (under games-refresh) |
| --- | --- | --- | --- |
| `football_option_A.png` | 1280×800 | `c4a0c874c3e1cf13b36667489aaaa11b59bde7fa16ccd66ae532c412efbb9d2f` | `football/options/football_option_A.png` |
| `layers/football_A_stadium_background.jpg` | 1280×720 | `a5bcfd9540614ad870f2bc8ef0adcaa549ce6b2ab93243940e63cd9ff6cf14cb` | `football/options/layers/football_A_stadium_background.jpg` |
| `layers/football_A_stadium_background_tall.jpg` | 1280×1060 | `1e18d9ca5930c5cf56d1c972469b66974812c5b5bccdaecff0c2bb9c0a3106ac` | `football/options/layers/football_A_stadium_background_tall.jpg` |
| `layers/football_A_field_grass_day.jpg` | 1280×720 | `405a2c8b1968a8106c683a2164497fd9720b8c6091a0d156948bd9d3e24d6eb5` | `football/options/layers/football_A_field_grass_day.jpg` |
| `layers/football_A_endzone.jpg` | 720×1280 | `ced3fbaba06bee55ea5bcffe369c511ca8bfafca18caf382b4265a4a0394aad1` | `football/options/layers/football_A_endzone.jpg` |
| `layers/football_A_panel_wooden_tray.png` | 346×228 | `9c03e527b12a94e25cece46e1c4f00a65b847f3271504b5eb7df5dd0bd930472` | `football/options/layers/football_A_panel_wooden_tray.png` |
| `layers/football_button_orange.png` | 466×168 | `98d1b8b7e560599f7c73d58042c31ee47aaece0e12788e8f6383bb3b8837ed98` | `football/options/layers/football_button_orange.png` |

## Layers, placement and code targets

Layer order, bottom to top: stadium background, painted grass and end zone, existing field lines and labels, targets, friend sprites and ball, then the bottom panel, question card, answer buttons and existing header. `#fbSvg` is inside `.fb-field-wrap` (x=10, y=64, 1260×496) and has `viewBox="0 0 1180 420"` with `preserveAspectRatio="xMidYMid meet"`. Keep the yard lines, yard numbers, goal post, targets, the word PICNIC and all UI text as code-rendered overlays.

### `layers/football_A_stadium_background_tall.jpg` — 1280×1060

- **Purpose:** the stadium background actually shown in the mockup. It is the 1280×720 original extended downward by mirroring the foreground grass, so the bottom margin is painted.
- **Placement:** anchor to the horizontal center and set the top to y=-220. Draw at 1280×1060, showing source rows 220 through 1019 on the 800 px screen. CSS as shown on `body`, `.fb-page` and `#fb`: `background: #6fbf5a url(...) center -220px / 1280px auto no-repeat`. Set it on all three, or set `#fb` alone to the same image.
- **Replaces:** `html, body.fb-page` and `#fb` backgrounds in `games/football/football.css`. Also set `.fb-field-wrap` background and border-color to transparent (the wrapper's existing inset white outline remains).
- In `renderField()` in `games/football/football.js`, hide or remove the old sky (`#fbSky` rect), the sun circle, the horizon strip (rect at y=28), the bushes group (`fill="#5cbf5e"`), and the two old sign rectangles at y=14 and y=20.

### `layers/football_A_stadium_background.jpg` — 1280×720

- **Purpose:** original generated stadium scene, kept as the source for the tall background above. The mockup itself displays the tall version.
- **Placement:** do not use directly at 1280×800; use the tall version at the position above, which places this original image at its top (x=0, y=-220).

### `layers/football_A_field_grass_day.jpg` — 1280×720

- **Purpose:** painted striped grass for the playing field, with no yard lines or text.
- **Placement:** SVG image at x=0, y=48, width=1180, height=372, `preserveAspectRatio="xMidYMid slice"`, anchored at the center. On screen this is x=10, y=139, 1260×397.2.
- **Replaces:** in `renderField()` in `games/football/football.js`, insert it before the base grass rect at x=0, y=48, width=1180, height=372 (`fill="#74cf62"`), and remove or make transparent that rect and the stripe group `<g fill="#6cc65a">`, including all of its child rects. Keep every yard line and label above it.

### `layers/football_A_endzone.jpg` — 720×1280

- **Purpose:** pink painted end zone with vertical stripes.
- **Placement:** SVG image at x=1024, y=48, width=156, height=372, `preserveAspectRatio="xMidYMid slice"`, clipped to that rectangle, anchored at the center. On screen this is x=1103.4, y=139, 166.6×397.2.
- **Replaces:** in `renderField()` in `games/football/football.js`, the end-zone rect at x=1024, y=48, width=156, height=372 (`fill="url(#fbEz)"`) and its `#fbEz` gradient. Place the image below the existing end-zone lines, PICNIC text and goal post.

### `layers/football_A_panel_wooden_tray.png` — 346×228

- **Purpose:** transparent wooden tray behind the bottom question area.
- **Placement:** nine-slice on `#fbPanel` (`.fb-panel`), anchored near the bottom of the screen with 10 px side margins: x=10, y=568, 1260×224.
- **CSS as shown:** `background: none; border-style: solid; border-width: 26px; border-image: url(...) 34 fill / 26px stretch; box-shadow: none; filter: drop-shadow(0 6px 5px rgba(40,25,15,.3));`
- **Replaces:** the cream background, gold border and shadow of `.fb-panel` in `games/football/football.css`. The panel element is created by `buildShell()` in `games/football/football.js`.

### `layers/football_button_orange.png` — 466×168

- **Purpose:** transparent orange answer button with a light center. Answer text remains live text.
- **Placement:** nine-slice on each `.fb-ans`, anchored to the button edges. The four buttons are each about 361.3×66: top-left (491.4, 608), top-right (866.7, 608), bottom-left (491.4, 686), bottom-right (866.7, 686).
- **CSS as shown:** `background: none; border-style: solid; border-width: 18px; border-image: url(...) 40 fill / 18px stretch; box-shadow: none;`
- **Replaces:** the white background, purple border and shadow of `.fb-ans` in `games/football/football.css`. Keep the 30 px answer text. Preserve distinct correct and wrong states (`.fb-ans.right`, `.fb-ans.wrong`), which currently rely on background and border colors; those states are not shown in the mockup.
- The throw-phase `.fb-action-btn` buttons and the header buttons were left as they are.

### Question card

The inner question card is CSS only, with no separate image. In `games/football/football.css`, change `.fb-qcard` from its light blue background and border to `background: rgba(255,253,245,.92); border: 4px solid #d9a066;`. In the mockup it is at x=52, y=608, about 423.4×144. Preserve the existing `.fb-qcard.drop-ready` and `.fb-qcard.selected` states.

Suggested new asset location: `art/football/`.

## Friend sprites

Friends are composited by code on top of these layers; none are part of the locked art layers.

| Sprite | Source | Placement in the mockup | SHA-256 |
| --- | --- | --- | --- |
| `apple/front_512.webp` | `assets/picnic/friends/apple/front_512.webp (repo)` | Thrower in `#fbThrower`, SVG x=26, y=180, 114×114. | `756c6d4335650a5ac283133560e814fe7b669f87bf5a46dc37253d296a1bcb0e` |
| `strawberry/happy_512.webp` | `/workspace/kids-games/_incoming/characters/locked/strawberry/happy_512.webp` | Short target, SVG x=413, y=196, 84×84. | `25c2b3424208b11bc970031ee545ea8a8472916ccb29d99c15aca24d0059ca09` |
| `corn/happy_512.webp` | `assets/picnic/friends/corn/happy_512.webp (repo)` | Middle target, SVG x=648, y=291, 84×84. | `1a2c6b3f252ad622246a8323cb440b8512ee08c8d358e7759ce4e3505cfbcbea` |
| `blueberry/happy_512.webp` | `assets/picnic/friends/blueberry/happy_512.webp (repo)` | Deep target, SVG x=863, y=187, 84×84. | `5327c2eebd4682549195b9a1124c318dc7a3df45a63c49dfc300010aa128c661` |

`friendUrl()` in `games/football/football.js` loads `assets/picnic/friends/<friend>/<pose>_512.webp`. To match this mockup, install the refreshed light-gloss sprites into that friends folder so the same code composites them. The ball (`art/icons/picture_words/words2/football.png`) and the question clue image are also existing code-rendered elements.
