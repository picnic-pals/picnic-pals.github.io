# Snack Racers v5 locked

locked by owner

The owner approved this direction: landscape-only Snack Racers, overhead drivers for every friend who can race, the 2.1 s side-view cutaway kept, and the cutaway fence lowered so it no longer covers the karts.

Local worktree /tmp/pp-racers-v3, detached at origin/develop 9f887001. Nothing committed or pushed.

## Geometry

From geometry.json, unchanged from the Orchard oval:

- Canvas 1988 x 696, center 994, 348.
- Outer ellipse 920 x 340, road outer 904 x 324, divider 806 x 226, road inner 708 x 128, inner 692 x 112.
- Player lane 757 x 177 (inner). Opponent lane 855 x 275 (outer).
- Start at bottom center. Direction counterclockwise.
- Kart canvas 512 x 512, forward is up.

## Placements

- Overhead driver: centered across the kart, vertical center at 47.5% of the player kart and 47% of the opponent kart. Height 47% of the player kart and 45% of the opponent kart. The sprite rotates with the kart.
- Driver files are 468 px tall, except corn at 469 px. Width varies by friend.
- Cutaway foreground fence: cutaway/racers_A_cut_foreground.png, 1280 x 305, cropped to the short fence. Display height 10.5% of the cutaway, anchored to the bottom.
- Cutaway karts: player top 30%, opponent top 28%. Player width 27%, opponent width 24%.
- Cutaway duration: 2100 ms, or 1200 ms with reduced motion. No skip.
- Rotate screen: racers_A_rotate.png, 864 x 1152, shown fixed over the whole window when the window is upright. Image uses object-fit cover. No baked-in text.

## Code changes required

- games/racers/index.html links racers-v3.css.
- games/racers/racers.js: ?v4=A loads oval art from art/racers/v5/.
- V4_DRIVERS lists all 32 friends, and the oval driver uses drivers/racers_driver_<friend>_top.png.
- v5KartParts loads top-down body, wheels and spoiler from karts/parts/ for the player garage car and for oppCarSpec(). Unknown ids fall back to banana_v1 / donut_v1 / pretzel_v1 for the player and watermelon_v1 / cucumber_v1 / candycane_v1 for the opponent.
- v5SyncRotate() adds #srV5Rotate on document.documentElement when the window is upright, and removes it in landscape. It hides the shared #orientTurn while the rotate screen is up.
- games/racers/racers-v3.css: cutaway road and foreground point at art/racers/v5/cutaway/. Foreground height 10.5%. Cutaway kart tops 30% and 28%. Rotate overlay styles.
- The oval preview is still enabled by ?v4=A. The rotate screen runs on the Snack Racers page whether or not that flag is present.

## WebP

Big PNGs (180 KB or larger, not captures) also have a lossless WebP beside them. Visible pixels and alpha match the PNG exactly. Both formats are listed below. The game still loads the PNG files. The earlier lossy racers_A_rotate.webp was replaced in this folder by the lossless WebP.

## Files

151 files are hashed here. LOCKED.md is the manifest and is not included in its own list.

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| geometry.json | 478 | f17de6372cf0cd096ed89a73971b330858c0841860a2054d60b20c956e6bd0d8 |
| racers_A_boost.png | 2418 | 2b94d708830703df55b8fe6f6b97d7890ff2fb3a06c964b0fbb9faf8f4fdf7d4 |
| racers_A_crowd.png | 136580 | bde91a72be2794e688ac36225bdb958098ad081d705d47a937b61701a78e792a |
| racers_A_ground.png | 2786533 | 3d0c4ad0f9d759c3419513e4f7c90b17156381ff7350d2ecf5f0b63ac2fda50a |
| racers_A_ground.webp | 2090016 | 119c938a6e51e27ecdbbc4d2e03058fce5153cedf4857fe760ab872a2b3d3bbd |
| racers_A_infield.png | 350958 | 8b0584f597e5d526b1cb70a8a92c2e9f7f0bddf8078daaf71510107ae362e095 |
| racers_A_infield.webp | 271458 | 70df0c54e9765d1669c6516569f3e4672ed79d1f4b424402f061cf1925a66d18 |
| racers_A_outer_scenery.png | 333415 | 5c9b8a49fb6fc33f72fd43f7240af09f3fe8ba6e4a6a879a3bfaa4fb324b62a1 |
| racers_A_outer_scenery.webp | 280050 | 2ae4589d9b3a491b81d547c1505e16dc794eae1beb67d06619d45941c7412330 |
| racers_A_question_panel.png | 5911 | ab5fe53946ef85ed7e13bbe1b7f417d0295e19e8cf9e44b34621e4c75f46bf7e |
| racers_A_road.png | 1704534 | 786594195cf1a54690f33b1689658d1e67da7a03fa261042aceb038c260184f1 |
| racers_A_road.webp | 1251102 | f3d9d216f90e2a09bd07d6b0b379113208807ad148ff3f938f47a925fdfa3bc1 |
| racers_A_rotate.png | 1311464 | d4d481892e62eb38c6a8251c6ccc0033bdccc1a0841882bed554fe03c260c1a7 |
| racers_A_rotate.webp | 951394 | 0737230f59ef471773d5155cb34f42a55d4c92f16e4732f1839e868e88a26715 |
| racers_A_start_finish.png | 6075 | 3cfb090215647a779a0daef560ce119b33b1698a5eb8c2decd16533d08a88e72 |
| racers_v5_NOTES.md | 3543 | 2d629695e7b07b37ffee8ba5bf3b6820041984ee7d5ab4e33dd8e4372902fda8 |
| racers_v5_drivers.png | 1999684 | 750b98244265c9117f799a5134b57123d5d46a1e542cd6eb9b7b77195d757312 |
| racers_v5_drivers.webp | 1624784 | 25cc393aff81a9b9455f3898a835101bea06a81e653854c73b7f2b242c33f1f4 |
| racers_v5_loop.gif | 4535618 | 29b5b272b86d79d076ddb084a8803888d31d7c749228d3d09692e488c965399b |
| racers_v5_patch.diff | 45613077 | 10b67649d35f18d5c42885db4954e8299c3469d5c1f2e9aeb12fc60cd003fb09 |
| racers_v5_sheet.png | 4458436 | 940074c1bb77679fe5c080c8aaf625c6eb13881d8595fd417bf2ece3a634f9dd |
| racers_v5_sheet.webp | 3546654 | b1fcbf6f33847f74c95a0aecf31324c4439a937792587a5e1f4ad06d5015be3e |
| captures/cut_computer_clear.png | 1157063 | b3b010590fd505b10ed9fa87e6e4cb04b5cdfe3b5567fe9f422687c262380907 |
| captures/cut_correct_clear.png | 1227461 | 4260bde6d68f6b79a86ed904b1cd598ba2750f3bf6020961fc4bd530f9215858 |
| captures/oval_banana_watermelon.png | 1119637 | 24f1a1ea2baec6e6dbc83400f81dbb62359c82590106419f374a018d63616a5e |
| captures/oval_boss_kart.png | 1122794 | efbd9ebcc823d9913be24d83c755e46048ec40a560a4fbb1556eef902ea537e5 |
| captures/oval_cherries_onigiri.png | 1126329 | 700248f8c1471e6be9dc3ddaa274bc83b07d87505c0ee3402c37047878743b60 |
| captures/oval_cupcake_broccoli.png | 1128686 | a2dd045a86358cfa22bb32a16289455baf88fe4c62c03b41cdb04b64dc2108db |
| captures/oval_garage_cupcake.png | 1129627 | 0305a8eb6e9003e7b9d32603e9ac95d53c5d980f9969f0a2a134669a9846606f |
| captures/oval_pizza_taco.png | 1126038 | 622bca624dee30d0ddd440e130ccc049602431f39dba3bb99feacb9507eed81a |
| captures/racers_v5_loop.gif | 4535618 | 29b5b272b86d79d076ddb084a8803888d31d7c749228d3d09692e488c965399b |
| captures/rotate_portrait.png | 1206779 | 63d1d6f2bf16b98414c106b37133ab63e0625a0305cff0091cb85c0c329ca3e1 |
| cutaway/racers_A_cut_backdrop.png | 2330346 | 41da1043816bf7b648240bc4648f117d02a76589a5cc9b0e90dd61765bc408b2 |
| cutaway/racers_A_cut_backdrop.webp | 1643418 | f95401933c830509dd91d0df9aef99481446e6520939c400abdf978f2f44478e |
| cutaway/racers_A_cut_foreground.png | 792319 | ca26a4cb5bb2a3b2159c957e9f56c30f9573915cc809971247c8a91b6da9a4c7 |
| cutaway/racers_A_cut_foreground.webp | 557378 | 3c2fe56a68f04dcc1c69f8809bda22338ca4e74d5760e2145a0421f892fe41d9 |
| cutaway/racers_A_cut_road.png | 828002 | 4a3e673997366d06106f5fd94b1739ea3dc549463b523d9c120a39b048fb6072 |
| cutaway/racers_A_cut_road.webp | 518340 | 902e7286904e12b1889f40b97538537eac1c9e3a76d8dee747a0a308e944d170 |
| drivers/racers_driver_apple_top.png | 252396 | b7dd8d74a434689372e0c50b8afa33153c32be40b7e99348f695aacc17342dd1 |
| drivers/racers_driver_apple_top.webp | 171696 | 60d5b036ad27cdee0658cf809bf97b184c75452b91cf6284044ac46cdb5221e3 |
| drivers/racers_driver_avocado_top.png | 265424 | 2c8eb439ce046fa0dbc2e80bd484964badb6009e386620127ef4e20f1bd8b803 |
| drivers/racers_driver_avocado_top.webp | 177026 | 7f64c00a23372c50d30d8fb2c90858781f84e4c977e904df7f5507bc8ba56355 |
| drivers/racers_driver_banana_top.png | 237019 | 3099c4e0e0d7fce34407fdfda9498dd55fdeb30cb4f6322b477bb596d4bc3933 |
| drivers/racers_driver_banana_top.webp | 167162 | 2949652a74828d69ecc44b3754842d333b939d53a65931d62118a562e0a7d459 |
| drivers/racers_driver_blueberry_top.png | 249128 | 1f9b4774264542f60016dde29ea0b7e82d7820168d1d7b652310c8984b177879 |
| drivers/racers_driver_blueberry_top.webp | 170558 | c6ef4f0239375e2090cdaf681f5edca92810d56d6e42651bf20744d5ac7449b0 |
| drivers/racers_driver_broccoli_top.png | 277185 | 3052f833dc11733728204a237cea29f6e6a6f0f1a0690882d9d3b39ddb3b88ea |
| drivers/racers_driver_broccoli_top.webp | 182964 | af2ea4e7e8c15c340e566d56b88a7605d5f4419e37e1e977735dc8bac1f9d326 |
| drivers/racers_driver_carrot_top.png | 261848 | cad56f9a048143175952c91da79a290d2381b2a314819cb21bb1c699b20d59ce |
| drivers/racers_driver_carrot_top.webp | 182154 | 99a83f03a974a203c03b64b6aba676bb294ac35f6fee5882626623cd77a32f79 |
| drivers/racers_driver_cheese_top.png | 250150 | cc9045482593d53a781b49c9b034b7e78337e5204e20370c1dbd48919731faa5 |
| drivers/racers_driver_cheese_top.webp | 179610 | 283cdeafaa466c83088d50a3dd4da7b7d367dc2cdaa251c4e66c3d3d6f6c5028 |
| drivers/racers_driver_cherries_top.png | 283492 | 589db28205092e0e2558ca622e056a3d1d55841d324ab888acc38de5dc7a1aa8 |
| drivers/racers_driver_cherries_top.webp | 194228 | f75075ba769bab0d44ed9dc5b344e11fc3301fdb46e1d4f374c85035b0ef67b6 |
| drivers/racers_driver_cookie_top.png | 267882 | 57247346ff1a9dafd373513fc5383d150fb7c1dea4c7f7345d3b53befac18d16 |
| drivers/racers_driver_cookie_top.webp | 178994 | a3c48edc9e0164de6a12ce584702cc52a1039a35d5f14c347861ffb63a00851f |
| drivers/racers_driver_corn_top.png | 264506 | b616c64f9f2e3c165de77c99a3f1336e79528c85872cc439a302cf13f381fa07 |
| drivers/racers_driver_corn_top.webp | 162078 | 64636c496457121b511506fc7188d28002682c73f17d5f03004aa4df77aead3a |
| drivers/racers_driver_cupcake_top.png | 281048 | d4545dc77a8128b63e018a722c73453a76f4bec5812df9c86f6c6f8de78ed6b7 |
| drivers/racers_driver_cupcake_top.webp | 195740 | 66d2b3a31a7606f6ec248c6ce46dc0c7fe51614d2d43b5b047a87b5edb6f99e9 |
| drivers/racers_driver_donut_top.png | 281646 | 82c3edfe2745485d1f2fd4c5010d8ae1fc2a96fd28c3a76477b0153970e141a3 |
| drivers/racers_driver_donut_top.webp | 194546 | b63e0212c4c1dab996d84f64e2bae65d2e4f3020f0ab126457cb1c3f4e27b41f |
| drivers/racers_driver_grapes_top.png | 247297 | e509464cc3105203a1caed185eb4d8a96e427085e142467ce2c094fe04d40b92 |
| drivers/racers_driver_grapes_top.webp | 164574 | 7209b24118cb56cedb3ec8ce4da2998a4b978c21940c2ea70e2bac787da5bb35 |
| drivers/racers_driver_lemon_top.png | 256012 | 6f3297639ea7dc3b74e8eb6d6d44ebd784328e76c661b5835c6c7960a545fecb |
| drivers/racers_driver_lemon_top.webp | 181984 | c82584e57a4a7a52f14a1b65fdbe1e694b844af4eae49a186b675186e779f3b2 |
| drivers/racers_driver_mochi_top.png | 238179 | 2d2ca9151651cc4053e9374b0ae7ec19129bd1e1a176900af6f329bce7d00af0 |
| drivers/racers_driver_mochi_top.webp | 165590 | 121cb7586e2d15db9ec7002068bd0055edc84eeec57ccfb6eb254d13ec69b34f |
| drivers/racers_driver_onigiri_top.png | 246404 | dddcf878f9e6207925cee5ddcc0bab9beb43b0d2265d035ae3707163229017b4 |
| drivers/racers_driver_onigiri_top.webp | 168370 | 6b68e62767ac17af42ea83f9eef9ad0814a5f8150da07399ea1b8707e928c7b3 |
| drivers/racers_driver_pancake_top.png | 268534 | d4a4cd9e8c48ac75a4659d6120ed658cbc19c8f367f7b4b1e636182f735dc57c |
| drivers/racers_driver_pancake_top.webp | 181528 | 3537f4f94547cd522e4d99199561b790e5bd70cbf5ab0c398c6082ccfd60ae7d |
| drivers/racers_driver_peach_top.png | 239165 | 24a041daa6acd008e39f26c4497dc18e404363fe8746ce5f3e732dad2aa63e3f |
| drivers/racers_driver_peach_top.webp | 167272 | 07b35c19d4352d4b23d9c5a4efdd8fe23fb1fd2c6e8cd24ad4f8bb8e0304a446 |
| drivers/racers_driver_peapod_top.png | 269728 | d4b6b10a39529f38dd7ad7c6c224f1598015f1b4b42edadf01e54bbd240eb71e |
| drivers/racers_driver_peapod_top.webp | 184222 | ab534a6be0400867b9b5808a1992df3f763154d819d0a4bf0615eba0772fdbc8 |
| drivers/racers_driver_pear_top.png | 236340 | a423b1b7c7a5d2e179b43bd38548c1aeb73cd1960d54b15ecbbf511bfc82709e |
| drivers/racers_driver_pear_top.webp | 166548 | 09d48251500413143659d11dc520247df0b7a5023329fcfaea34ae30f263ed24 |
| drivers/racers_driver_pineapple_top.png | 275252 | dc6daf87f11b075b184f9fd8192aa4dea6d51b9f98bac8ca6f254807fe98d310 |
| drivers/racers_driver_pineapple_top.webp | 190028 | a453d17c9112e018bef8be3a3fe615bac5e0ea7d387932f0c53a38718a18fca8 |
| drivers/racers_driver_pizza_top.png | 233973 | fbe8559723a0c5a31fb2410b2c4e0c5e98823eeaba1998a2fa949ea4d1621822 |
| drivers/racers_driver_pizza_top.webp | 162530 | 0abfad51c0c08d4b4c0dd8d0e3327bf6d7d1f473fc843dee744065dde4a9338d |
| drivers/racers_driver_popcorn_top.png | 264085 | 98e82adda136068a2c4d7ca8383a663d3222d859c8082f511132556db55a6eb6 |
| drivers/racers_driver_popcorn_top.webp | 175892 | ed0c703797541e4913f77dea2919235ddc8d7470a4e00495a1187b20f8bece3d |
| drivers/racers_driver_potato_top.png | 234552 | 5abb7c8862a6f015577d4e3ce86f3a05cb4c966c4308e13440b8c03f8fd4d4d3 |
| drivers/racers_driver_potato_top.webp | 163636 | 07278f15072d47ef971b5b6e816950827f03f4357eb055512db9a7f9dea51e3c |
| drivers/racers_driver_pretzel_top.png | 262740 | 219f8e5d6fbcccedbc7866d99e722bad0ac1518b6ddf4691740e48d5686b0f82 |
| drivers/racers_driver_pretzel_top.webp | 183002 | a65bbeecad133a54b040dd26569af42778eef7fe1804cbe422744869af8a6130 |
| drivers/racers_driver_pumpkin_top.png | 231765 | 27527c0093715aa5eb4b94441d01e89f1842b934f44054bc368b2681d0e5cf81 |
| drivers/racers_driver_pumpkin_top.webp | 166662 | b199da7e5872b781b22ebd7a51de09f89e9c3e1dbde05f94d5c9a697544087a6 |
| drivers/racers_driver_strawberry_top.png | 254332 | ca64aa4b504cb992640ad9c574df2bc4d252981515382322e158a3b485211911 |
| drivers/racers_driver_strawberry_top.webp | 160954 | 6bfb6732d20a4b0901ff4ad8ba27cdea8cad0fd795f9886720c112bbf4c8f980 |
| drivers/racers_driver_sushi_top.png | 245928 | 2c1f5f45d152cf92792dc94df83b5e15ed1e28fa92299a96fffc9b3c0ea55d51 |
| drivers/racers_driver_sushi_top.webp | 170424 | 6466ba30c7c15061fc910a0ed8e17836af237b96d08c81e3a76d3e40b64d2ca9 |
| drivers/racers_driver_taco_top.png | 300175 | dec2fe344bf9fd270501d0f6008894396994b56386f03542c0c3c90029d34e8a |
| drivers/racers_driver_taco_top.webp | 208388 | 56d8b2d4e0fd33b3df0acfb846c0b77e0012fc074a4af5373202f16fdc280518 |
| drivers/racers_driver_tomato_top.png | 245875 | ea74aec544980b52e136087df8bd6f67d8502138aef836bfd7da2e283057ee1d |
| drivers/racers_driver_tomato_top.webp | 169314 | ffef6a3bbe0d86b043d276ef9aa899aa1fabe055411918aca81a7d1372459462 |
| drivers/racers_driver_waffle_top.png | 259200 | adac743d9043820d05730040f1076d6ed81ff6bd934f620e99338ed8d46b9327 |
| drivers/racers_driver_waffle_top.webp | 179294 | e120b2a6357431a71202674ae5e688824535e8e60b9e467ee0c8b6db7e5a1c4d |
| drivers/racers_driver_watermelon_top.png | 259438 | 52ccaf76ac991f65b0b5060b7f9e1f736200181da7c34375a296334e7afae6dd |
| drivers/racers_driver_watermelon_top.webp | 177320 | 2fbde5fc02f16f3f86eeb14d9c5767d8c97193c0771480f80abd44ab523261fa |
| karts/racers_opponent_body.png | 144586 | 97c0bf80cb0ded78bbc8b1b4cd26e8eab9067839d35e9860664e976a104f4f21 |
| karts/racers_opponent_spoiler.png | 1608 | 1d24bb9a494ce0407c06b758663e07a3c247872a16be7b10e6da1a9fd2428ddc |
| karts/racers_opponent_wheels.png | 46014 | 5673dada1109a7f53b69a71ee614929474970109d798ed740472e8e01d896cc3 |
| karts/racers_player_body.png | 106286 | 7889eab80e21d11ecaf2b6ba7d6996355716a6d96b25ff6943f1a45b2892c598 |
| karts/racers_player_spoiler.png | 31494 | 67ea9c93e2e5e45b002ea6b4479c1870e2b5c599a25f1024e2a3ff9de2872922 |
| karts/racers_player_wheels.png | 54482 | 8ed265039d2af85dc65aa72c8c256b3fe3e7074ba7fb9c5371f9f4db4843ba28 |
| karts/parts/body_banana_v1.png | 106286 | 7889eab80e21d11ecaf2b6ba7d6996355716a6d96b25ff6943f1a45b2892c598 |
| karts/parts/body_banana_v2.png | 110923 | 41d08d09f164c83bac68642dcb30acb45a39a56fc6a57d9d4f7aa5a6fb81e1d1 |
| karts/parts/body_bread_v1.png | 123676 | b38c5bc0721abe8dc35f1647fea7d2b6b5b522305ab40bbb2203933d360447e5 |
| karts/parts/body_bread_v2.png | 129781 | a2aa9463fbdf2d6ef87037ed334162ec62d37c603967bbd424936a0c14b3c65b |
| karts/parts/body_cupcake_v1.png | 135732 | ac2e3e79aad697f77aec659b0d6a427db97203664cef1b8d7da1c9006ba7566a |
| karts/parts/body_hotdog_v2.png | 133766 | aa89c1f63e41cdf1e57765c6db7df789328ee14a8f407957a478e8850840bb1b |
| karts/parts/body_muffin_v2.png | 133038 | eb8469b99c3c1495cb355dcdb347b47d8bf3ce622caee1580925625079746cb0 |
| karts/parts/body_pickle_v1.png | 153048 | 848e78ed001a2d63fef1c6323bd42f2835e2c540b93a8ff8a03ffbb0f8f755b7 |
| karts/parts/body_sandwich_v1.png | 140885 | d157ec825ade937cbdf4853b42788d1b130c52f1fa99f55463fbe6e28368baac |
| karts/parts/body_sandwich_v2.png | 150485 | a88d6830603d04d9e1c485359a5de6ebe330614c1f8ca486c277249160d23b4b |
| karts/parts/body_taco_v1.png | 132387 | 5eef3641b631b858c3d1d3b76e029c16fa100d5c9ded63f67dcd4839c860bffa |
| karts/parts/body_taco_v2.png | 160760 | 96c98b43162a46ea7ba1298e9f35a0fc84d214774fe79c2bf6d73c93c2111b94 |
| karts/parts/body_watermelon_v1.png | 144586 | 97c0bf80cb0ded78bbc8b1b4cd26e8eab9067839d35e9860664e976a104f4f21 |
| karts/parts/spoiler_broccoli_v1.png | 46540 | 1f91675020262d6657d8bd38b29f726549cea4db96648bedf333fa323f439fde |
| karts/parts/spoiler_candycane_v1.png | 1608 | 1d24bb9a494ce0407c06b758663e07a3c247872a16be7b10e6da1a9fd2428ddc |
| karts/parts/spoiler_carrot_v2.png | 29952 | 82f17936e37dd0ad95aa9bc8ef3367b63ddb7fe15ca1caaa82c75622606c6673 |
| karts/parts/spoiler_lettuce_v1.png | 38964 | 9f3acf680c3fbd3b71c6a9a95cc6cbf1debd7350601a4fe1b6f605649936c8e6 |
| karts/parts/spoiler_lettuce_v2.png | 40572 | 01d01fafe58e4f14006323e62977ce7e8ea5b8853f451f1fc28e952288d50f71 |
| karts/parts/spoiler_pretzel_v1.png | 31494 | 67ea9c93e2e5e45b002ea6b4479c1870e2b5c599a25f1024e2a3ff9de2872922 |
| karts/parts/wheels_cookie_v1.png | 34401 | 4269c1d0197093f16bc47b548a966504f79a21c411381b34eb6bc4632d5a1dbe |
| karts/parts/wheels_cookie_v2.png | 30974 | 35e6df33aa671d670474930d5b2ab160df73ec0451a2c7bdc4942580003242f2 |
| karts/parts/wheels_cucumber_v1.png | 46014 | 5673dada1109a7f53b69a71ee614929474970109d798ed740472e8e01d896cc3 |
| karts/parts/wheels_cucumber_v2.png | 34271 | bd590509000ea3b317ba308f225900df34269a86734bf54003b7f639560825a6 |
| karts/parts/wheels_donut_v1.png | 54482 | 8ed265039d2af85dc65aa72c8c256b3fe3e7074ba7fb9c5371f9f4db4843ba28 |
| karts/parts/wheels_donut_v2.png | 39735 | 8e0f70449ccd9816c09278140966ac886243cba0d43fb8af0d011e5e08f29cb0 |
| karts/parts/wheels_orange_v1.png | 35192 | f58907464d2f4c63e6d6cfcbdb9b6de58126580ead02a9cc86bb618385515b8d |
| karts/parts/wheels_orange_v2.png | 35807 | e09fe86e7422f9709dc100b836143d0f14c219a2a05f2134a6c89ea737a08b97 |
| karts/parts/wheels_pizza_v1.png | 40914 | d4a3b0c65eea32dd44a5aee600d6ad3739a035e25571c3965bfaf5eeea5ed72b |
| karts/parts/wheels_pizza_v2.png | 39253 | 021a6ea79239ddbfc1419164b6848c4591ca822f41199f0cb8a2eeed45cb1298 |
| karts/parts/wheels_waffle_v1.png | 34561 | 671c02c6197ac9fa7d3c9d5076577e42a6f83d6434128586c1ce207739dfd604 |
| karts/parts/wheels_waffle_v2.png | 36799 | a1536f117810b2af9221db2be0102139c4cc655b12d5099538d3f5250886401e |
| props/racers_A_flower_bed.png | 250297 | 48b5f9a0bf8ed1e50b2e1c4c9b8405ef5e30a45d39b2d01e811ab9a4686ff83e |
| props/racers_A_flower_bed.webp | 152432 | 957b27dcab4a8cf6da30d9a57acdd066e24967fc7dd3e89299072f6a0d6ef59e |
| props/racers_A_grandstand.png | 196199 | 2f2e1adf2bcdd3a9faced236da64b97ac8cffacb366f37b3c810ce17ae50afea |
| props/racers_A_grandstand.webp | 129282 | c02a1acfab39c209f49545fa0a273e621e89c3ca9facccdb90ff83d89f79dc8a |
| props/racers_A_picnic.png | 217427 | 88f57da71188e9bb7b1adfcc179c1aa2a570fff19849cbde0ca575817a8aeff1 |
| props/racers_A_picnic.webp | 129522 | 971cce17bdaa35ffaa95dcde33841b7753cb38d8cffc13124ac39edb0c19f514 |
| props/racers_A_snack_stand.png | 213309 | 377e6334c5cc92c844cc0da8a56f8b8371a530b74844eb7cd6c235edd12b42ee |
| props/racers_A_snack_stand.webp | 148912 | 8afdd89c88f7ef4e7410c6c2aba47232fbf45c97fa05ab1dad19a808eb7882d6 |
| props/racers_A_tree.png | 216589 | 8e2a843862a622142271eae873b7b783899d5543bca164256c3021d5acbf1672 |
| props/racers_A_tree.webp | 137214 | 530f064da80875017c4285fc21494773d4da46d5b7d7578cff1fe813d089cd3c |
| props/racers_A_tree2.png | 221049 | 2ee76f6cd671e05143b55f65c8c58d6d780847822fc4ce5c03763a6b80076a19 |
| props/racers_A_tree2.webp | 140376 | b51c8336c753117ed9038f7bd45f64ec74faf274490df8c5bf26069cdbc40ac5 |
