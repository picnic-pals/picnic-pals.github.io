# Picnic Pals main friends, locked by owner

Locked by owner on Dec 29, 2026.
All files are the approved gloss B (light gloss) versions, copied byte-for-byte.
Layout: `<friend>/<pose>_{256,512}.webp`, matching `assets/picnic/friends/` in the repo.
Total: 240 image files = 8 friends x 15 poses x 2 sizes (256 and 512). All 240 SHA-256 hashes match their sources.

Friends: strawberry, mochi, banana, cupcake, pretzel, pancake, watermelon, cookie.

## Bottom anchor
Bottom anchor at 512 x 512: y=464. At 256 x 256: y=232.
Every file uses a transparent 256 x 256 or 512 x 512 canvas, with the bottom anchor of the approved art preserved.
A few existing poses retain the slightly different lowest visible row of the shipped art; their alpha is unchanged.

## New expressions
80 files (8 friends x 5 poses x 2 sizes): surprised, brave, nervous, waving, proud.

## Replacements for existing repo poses
160 files (8 friends x 10 poses x 2 sizes): front, happy, sad, oops, sleepy, munching, thinking, cheering, batting, kicking.

## Watermelon fixes
The Watermelon replacements remove the under-eye strokes in the shipped base art.
- front, cheering, batting, kicking, thinking (256 and 512): replace the shipped Watermelon poses. The under-eye strokes are removed. Front has no eyebrows; cheering, batting, kicking and thinking have eyebrows above the eyes.
- surprised and proud (256 and 512): new expressions, with the under-eye strokes removed and eyebrows above the eyes.
- waving (256 and 512): new expression, with the gap where the raised arm meets the body closed.

## Files

| File | Type | SHA-256 |
| --- | --- | --- |
| `strawberry/front_256.webp` | replaces existing pose | `b963df9718b149f204a439aac93c97d5db8212e55fc6ca549df1d007a3c99788` |
| `strawberry/front_512.webp` | replaces existing pose | `88907ba4f77bac0cc292abfe6a65490a52ab87a79df41737e647a9eafd759bda` |
| `strawberry/happy_256.webp` | replaces existing pose | `e2deab99afc4c549ddc5aa47592205cdae22bfe71e77df01e5482bf79f8ee46d` |
| `strawberry/happy_512.webp` | replaces existing pose | `25c2b3424208b11bc970031ee545ea8a8472916ccb29d99c15aca24d0059ca09` |
| `strawberry/sad_256.webp` | replaces existing pose | `1f10169661aa717be5bfaa3e28688c5fd1beab0cc38c0424bac90060b42dd13f` |
| `strawberry/sad_512.webp` | replaces existing pose | `fa22a15b41aff45cccba3c049cd7e251b2c5f6810a7c8c8f949f90a961bee1c3` |
| `strawberry/oops_256.webp` | replaces existing pose | `3547cfbf2b882bfcb1656923c73a2c0f94578c2c58cb5610b4000d4172833faa` |
| `strawberry/oops_512.webp` | replaces existing pose | `632b920c0aef43ca5690e39c32efddf5d2e36135331bbd679dffa7ba553b4b8c` |
| `strawberry/sleepy_256.webp` | replaces existing pose | `0f497e987da937bdd040b04bc5029796252e3d4e7addff86861f459d786d45dd` |
| `strawberry/sleepy_512.webp` | replaces existing pose | `c1bf6d224dd6ff740874f78d45e05375d0e2b4cc4fcc2957074def55afcb7268` |
| `strawberry/munching_256.webp` | replaces existing pose | `7a21898274c0dec37c783adbe1ea11d1a60adba0136a6b0c4e5a6d6802bb68d8` |
| `strawberry/munching_512.webp` | replaces existing pose | `6f2464a17d4ad7e0342dfe4f9ed23c5e350a286f4b8a33d4eb979847e8bbdeea` |
| `strawberry/thinking_256.webp` | replaces existing pose | `7ed7b628f272a003bca8e2425e6fa7c965ba1ce3fddb3ae296aa250ffd521974` |
| `strawberry/thinking_512.webp` | replaces existing pose | `06025fca949655e0a39ec4c243667818a2f1dfb5b53e7a2457eaeff655ebe3f7` |
| `strawberry/cheering_256.webp` | replaces existing pose | `8210566e575cbc23279d53467732703153ecc6a0ff488d43f402253bb906259f` |
| `strawberry/cheering_512.webp` | replaces existing pose | `11cbb503797c229ca4176e685eae4626faded17250e87dd001f95cbf38938a33` |
| `strawberry/batting_256.webp` | replaces existing pose | `cc588ccfe24651685433f0b1646856f640f203bbd8e549d6c478f4d6ec90aa7d` |
| `strawberry/batting_512.webp` | replaces existing pose | `4ab198e4ab7eb5912ef29f3d1dadf111a9579880ce1956855ce3d3edf5289c34` |
| `strawberry/kicking_256.webp` | replaces existing pose | `d925ceff69b2d4eb26e9e37aad3c15d2dc613aa32b4e9d29d2fd2c85eb8811ea` |
| `strawberry/kicking_512.webp` | replaces existing pose | `8644df56e6af8c8c9abf45073b972b805098d5b21c6db969c119c33f1b19ece6` |
| `strawberry/surprised_256.webp` | new expression | `f25a015baf325681056e3bf234fadfa7c6f7759d37d7c23c5d64e84a536457ea` |
| `strawberry/surprised_512.webp` | new expression | `c953fbd33dab193ba9a9f96c623caa005713d4f0ffff94207af22fdedb7c4ca5` |
| `strawberry/brave_256.webp` | new expression | `85943a7793682592cc6a839291afab615afcc8c77306842cef749a977c3233f3` |
| `strawberry/brave_512.webp` | new expression | `d3422b9394f35eddebd59283261d0b47fd53c8a089d8bee409d95b40c0fba782` |
| `strawberry/nervous_256.webp` | new expression | `12034d8cad6d2ee5a7789cff9f32e44d5eb77e0f8d6789a31870d2bb42925ee8` |
| `strawberry/nervous_512.webp` | new expression | `9f9310e1b7027b9f05519d3d56a96e3522b7fb57cf1df56713b5353dc165fc3e` |
| `strawberry/waving_256.webp` | new expression | `fe677b6cc4dc3132ad6861677449bba67ba6db658fd7efa03253d483cd73c600` |
| `strawberry/waving_512.webp` | new expression | `8a4699eef709af93aa49beb0c1b20950d450bd1f972fbf804672d48508d150c7` |
| `strawberry/proud_256.webp` | new expression | `370010aa04ed37f761629648db96e3784d1685a4f3d2f26558e8fb0e33f15f7a` |
| `strawberry/proud_512.webp` | new expression | `6d5f0df26fcb844980e7750046d171a8830a95bdf22eb3b2fa66eb63b99a7a08` |
| `mochi/front_256.webp` | replaces existing pose | `97e250c7a6ca55e9debee6ccf6b4e498cd1c6378e678a80db1daac3eab7b03b7` |
| `mochi/front_512.webp` | replaces existing pose | `0ace1e8bcf6a832d2e5f6241bf8fede5c33778757befbf1f63eaee5e18229f04` |
| `mochi/happy_256.webp` | replaces existing pose | `0d9d770aab54d530fa6de9e33e6e9dbeed95f400bd111a848bdf9f651329ef6e` |
| `mochi/happy_512.webp` | replaces existing pose | `2c4341bc964ad5cb6354f5639725a19dec4469c7817d665948b05f1a0cc297de` |
| `mochi/sad_256.webp` | replaces existing pose | `9cceebddf8fbfa0ce502bcc9601648df55248adda4c1b811a95f09e6dd814add` |
| `mochi/sad_512.webp` | replaces existing pose | `6ef3866479706e0a62c7beedd16518019fe77b8987d9f074f09a30f25abb86a5` |
| `mochi/oops_256.webp` | replaces existing pose | `2573c46d15325f916a01a5cef10ef1214baef5ed2d036f02b5dba080c43c7860` |
| `mochi/oops_512.webp` | replaces existing pose | `fee667db32386f4ad7338f4b42c37540bd930eb63610daed9bb53512b09c7e82` |
| `mochi/sleepy_256.webp` | replaces existing pose | `2250c50f6b32455e6e8a8e6f3b6f52eca8d99e2d36c1f00f33d4f9d8d29515e0` |
| `mochi/sleepy_512.webp` | replaces existing pose | `712dfce90c688a07381e7f94851d0122b657318ce2ea1e5701e6767c4b4815ff` |
| `mochi/munching_256.webp` | replaces existing pose | `cfb3c3deb1a578be16b3bd788077b2fb86b31a637763caea56cb226a5637ab2c` |
| `mochi/munching_512.webp` | replaces existing pose | `2e7965d3383cf1a1212fe9bd63cfdc3a66c9b07c7289926f46a60173c3596e9e` |
| `mochi/thinking_256.webp` | replaces existing pose | `7e56f79822733732df61a56b35857011eaf061ed1ee3504b4c4caa231685dc13` |
| `mochi/thinking_512.webp` | replaces existing pose | `16dfda094604d8facd035527d5d20c281c90f5b1c3712d50670868b64ff1bead` |
| `mochi/cheering_256.webp` | replaces existing pose | `e9889d1e6199faf655460d48c70ac34626d8fd55f644e077cf4c7eeb711878a0` |
| `mochi/cheering_512.webp` | replaces existing pose | `177ed23d599ee162562df988dc88841cc4cc3074b51c475600b75ac988fb4873` |
| `mochi/batting_256.webp` | replaces existing pose | `215fb93f0002a0dcfb5951fa224b40fd64f2d2c328723bbd07b3fc99a4933b2c` |
| `mochi/batting_512.webp` | replaces existing pose | `351b6e3fa3a2256f324439ccbe35edf0fe421731f4b64e433d932996aaa24cb5` |
| `mochi/kicking_256.webp` | replaces existing pose | `72cb8a4898ea46c519ad0e3cc8939fa9597f1060139fcdb010400c92508fffab` |
| `mochi/kicking_512.webp` | replaces existing pose | `4cef99dd52a771ff87652bc1d2b9c396e99d6f5833ca500f4b9bf5337e69e246` |
| `mochi/surprised_256.webp` | new expression | `977d08965907f9225f46b10a11f06904b3c718efee6a9cadf52e9f2684cc4f5a` |
| `mochi/surprised_512.webp` | new expression | `e8da58864db970d1ebaddcbea271458aebb228a08bebf8202b4e0d426385ca7e` |
| `mochi/brave_256.webp` | new expression | `279b8464c1a55b7c095a83f94c721479c5c6c8f2ab895ed7a340a9c5c5361cb8` |
| `mochi/brave_512.webp` | new expression | `2cb0ac9985f41b11bf4b198eeb06b2664c02c890d33facc5987e320519e9b972` |
| `mochi/nervous_256.webp` | new expression | `892f1db0bfa169cbc9741eaeee462c87da9bf858fe76858ed9e9258fc116ea90` |
| `mochi/nervous_512.webp` | new expression | `d7b39d3c4ad469e9ae6eec96f8367eb5741c8a9aa0ff2652ae486ccfe8f4dbd0` |
| `mochi/waving_256.webp` | new expression | `daa478a6920e92eb60dda96be307f5a8ca51ca1992c06a516505d69106639f93` |
| `mochi/waving_512.webp` | new expression | `e7279313c479f31ac965c0da55c56958b834022bf9f1a8cf1168ab435232a913` |
| `mochi/proud_256.webp` | new expression | `bded1c6dde56a496c1f8ac864c65fc49bed1442a7770fbf575410b50613c9909` |
| `mochi/proud_512.webp` | new expression | `fb67cfcb169dc2a8f100659e0ce1aa258d93295e1230ed6769d5afc062fa4ece` |
| `banana/front_256.webp` | replaces existing pose | `02a71282f0c8c1cfd2ddcc9ee4e2e07cb19d9b279c005652dec48e6f5ed85d62` |
| `banana/front_512.webp` | replaces existing pose | `0988562c9e01c07d7072a17e8cab78001301833bf1b09f9a3550d37e2d5a18f7` |
| `banana/happy_256.webp` | replaces existing pose | `3b789cf3c52f660572d56e88706b7383ef35f75a102e7fee0ba2e8c439036862` |
| `banana/happy_512.webp` | replaces existing pose | `8264ea25f288926a58506a5ee1bec0f882139deb9cbd2acb5a63a4f8f2f5b9a6` |
| `banana/sad_256.webp` | replaces existing pose | `d20bd64d452e1871b8c19042cbacccac31e86069ddbc340f4895223166f10938` |
| `banana/sad_512.webp` | replaces existing pose | `e4074325999e622ca0af02de0d77c48f7d91cc9b60ed10b449d5449710d9a00e` |
| `banana/oops_256.webp` | replaces existing pose | `29e4b86ad56eb76e62226e5b8c7d23be24533381f780d0218b4e7ef6dd7bfbde` |
| `banana/oops_512.webp` | replaces existing pose | `903bbc2497389b2c3775a73232adc0fc812598156b8987c027d61d20a9004ac0` |
| `banana/sleepy_256.webp` | replaces existing pose | `7642266d1e391812df6eeb262b7ae02e51b5fdc36621c2d0379758d3b17907dd` |
| `banana/sleepy_512.webp` | replaces existing pose | `37ef3845e7f7e34de0d1bd05f62f75aa3ed42c13f1721bd7cbf44483b89d3d7b` |
| `banana/munching_256.webp` | replaces existing pose | `2f41e5db58c972346ea0036a2450a074f69e4788e37473c6b0e92ddb6da9176e` |
| `banana/munching_512.webp` | replaces existing pose | `1370310f39de523c435a142ca0c4679fae386d0127b13182982c460ffd010517` |
| `banana/thinking_256.webp` | replaces existing pose | `4e21cc954c5d8ab9e491423d567e161d3256cd71436001f81f80353605bf137e` |
| `banana/thinking_512.webp` | replaces existing pose | `c9f7d9649fc28c7b58f55566feb87e18a1a7d8cc7de58cbce15569ec2da930cd` |
| `banana/cheering_256.webp` | replaces existing pose | `aab7dfb9351768be7ce80c6aab66bf2277ac340cc8dbcd2bc40c0038e97d33ae` |
| `banana/cheering_512.webp` | replaces existing pose | `ef465f8906bd5445b6973e9743785a7e84c377a202fbc8c8bcbc3189a1e53b62` |
| `banana/batting_256.webp` | replaces existing pose | `f67be60c1ba87bc1a36845f4cc8e07294910b3008c3a5725f9a8a071f08bce2d` |
| `banana/batting_512.webp` | replaces existing pose | `7010d944a2b12d11044aea1450a4de72c2956677d74c7c2211e2cdeb273e4f7b` |
| `banana/kicking_256.webp` | replaces existing pose | `a9f887b5023b1730ff106265835af91e4f1e64a5d8b82dde8269a05594400953` |
| `banana/kicking_512.webp` | replaces existing pose | `911c233c26ab27832f9fc07c2536f0ee1a5c0adf33bbbdc5dd6f2ce4f1a35a52` |
| `banana/surprised_256.webp` | new expression | `26419e173c1ca15020218ce890ecae8291e620ff36c7727b7bfee27f8f641c5d` |
| `banana/surprised_512.webp` | new expression | `0ebad3d0eb1a1ae18a79dd9c82ff246c8db83365c17e5558e55dc56622192fa0` |
| `banana/brave_256.webp` | new expression | `e644d516df2c807b424e4dd04ad332bd0bdc5a89f6f06db09523660ed92f514c` |
| `banana/brave_512.webp` | new expression | `5b5d5860f7504962dc53e927bc44f9ac9c722a1032d85002d0362267e6dd4359` |
| `banana/nervous_256.webp` | new expression | `cd1554f863223b60f4980b14462bb4d66df06c4ffd8029c2318783bc4f0e6f13` |
| `banana/nervous_512.webp` | new expression | `4c4188fdece2321f56f7a741b21d04c4817d0ac747d3956e643fe889b87455ff` |
| `banana/waving_256.webp` | new expression | `4db814728245ca1a0c2ea9f44c87e57624faeb4e822f68a6d17a2b83f5efe333` |
| `banana/waving_512.webp` | new expression | `0368960ec8bb84fb91d6c2602cc776a862664be0dd3c0112a8489e829843e08e` |
| `banana/proud_256.webp` | new expression | `4f9aaa364fbb814017e35369cbb5e6b97718b69e4059539eca07f61400081f09` |
| `banana/proud_512.webp` | new expression | `3b80a69c8a8b382d7761cd587433b8387bacac895af98fb3ac41a5f5e95fc11d` |
| `cupcake/front_256.webp` | replaces existing pose | `a56863580ec2aa9e23a0e2f8c215adebd226f1c12d604660efa1c42a510a91ce` |
| `cupcake/front_512.webp` | replaces existing pose | `cbcb47debb778df6ffce932bcbe6686a8ef13f5b353b41dad9849468514e79f2` |
| `cupcake/happy_256.webp` | replaces existing pose | `fac323d69dc55c1c7736e88ba6a7df719acc97d4d8c5dee58545bc25a2e362d0` |
| `cupcake/happy_512.webp` | replaces existing pose | `1bdc8784d08d2974a25375aaefc6ecd02834b9f096168734a5e9105624e4fbaf` |
| `cupcake/sad_256.webp` | replaces existing pose | `6306d01237fa67d6a6a0102561e2591d4c7dd665d1b7bcad955533831c7d856b` |
| `cupcake/sad_512.webp` | replaces existing pose | `e87e68c958a2c010435ecb9425f6479d0ba40fca4322a96ad7ef52f04331f480` |
| `cupcake/oops_256.webp` | replaces existing pose | `07a5f5bcdf6ad0fc447d9949f30e20d8b553e7c66ae06fd1cbf9f8c426b23ed6` |
| `cupcake/oops_512.webp` | replaces existing pose | `737f5a18e213faff68c9ae626040a2a5809717aab5c6fb72a87882079213c6d4` |
| `cupcake/sleepy_256.webp` | replaces existing pose | `7d3c43989c66e32d28c914a4fc250f985ad57bfc07c575dd7b1885db29ad840f` |
| `cupcake/sleepy_512.webp` | replaces existing pose | `f129e5e85346eefc1d55661dee68408d3e77d9547473a193d2092580e7131695` |
| `cupcake/munching_256.webp` | replaces existing pose | `59d30f5910ea3dec387a84447a3ec32d830fc15da29699441dedcafc1dd310ef` |
| `cupcake/munching_512.webp` | replaces existing pose | `cda05eaceb944cda49eb6afc05f9fa6ce0d0c4b0a12ffe083c585208951c79b8` |
| `cupcake/thinking_256.webp` | replaces existing pose | `59fffff8b52837faa5fe3ce8f0296d67b3afaa93261a5a7646de9139959f46b9` |
| `cupcake/thinking_512.webp` | replaces existing pose | `94b3600e538df01e7e1addc7f19e3709ec02a8951529f00389514f4fe702f812` |
| `cupcake/cheering_256.webp` | replaces existing pose | `cb5d8f64542e833160c2937735ab6c2d238c25ea57a522ca83804612d7a87542` |
| `cupcake/cheering_512.webp` | replaces existing pose | `12d0c6defaa19a653418dbd2c06460dd1a8e40dd47ee5d21959adce221c06051` |
| `cupcake/batting_256.webp` | replaces existing pose | `69ecc9d570fe2b8614fa14951ceff60144e16e44271e293dd87d61036c2fd390` |
| `cupcake/batting_512.webp` | replaces existing pose | `46f28f570446d3cf910cfe9522b0041949c32c4cf5f1f2733752239e0da053c2` |
| `cupcake/kicking_256.webp` | replaces existing pose | `763353f2f5ab1944a089b6ccb9c4eb0956d95ed94f6484f04c4631d3c411fd22` |
| `cupcake/kicking_512.webp` | replaces existing pose | `0e68131de1ffbcbb36822d5d7f64bfa537534a9e15069ddc62e4fa95a4ed6160` |
| `cupcake/surprised_256.webp` | new expression | `28278fcd6de2b3022212f50f91eb2af1aad2fa1e9a3e73afd9c3dab1d0bf452c` |
| `cupcake/surprised_512.webp` | new expression | `a0fc5a42d9a3d08aac6e8dfbc9bb7b46180a75644304a0d54ad5c1b8cac0db68` |
| `cupcake/brave_256.webp` | new expression | `708e67447ad9663852c81f66fbbf0df8b5a6f454224a362e15b11e8b3a5cc413` |
| `cupcake/brave_512.webp` | new expression | `af1fe7bd89cd9ec9f4377e86613593f7e70e8bff7ed4028531957ab48ef6935b` |
| `cupcake/nervous_256.webp` | new expression | `665e4117c8dd0ead6408dc95b5e6861d9a3d7a66dd51e39112a279146a5dbb67` |
| `cupcake/nervous_512.webp` | new expression | `68ca4f307a1a026c920c8edc104726a6fb6645dfecb493121356d04dba63eaab` |
| `cupcake/waving_256.webp` | new expression | `12a0cdf765ff24044276481b787b669d1da244f3da98f6be297cd18b7cd1cbc7` |
| `cupcake/waving_512.webp` | new expression | `8b30301bbcf0eb014552973c94ebbdeb37a2139354477acc160215237eee50f6` |
| `cupcake/proud_256.webp` | new expression | `a39a38666cbc3a838b086194d7ec868cf832960bb2dff599bfc9bad6c15b01e1` |
| `cupcake/proud_512.webp` | new expression | `7b92f859a3b48d4ecd90c1ae6d7cb5088d321284e12745edadc6fc4f53684f08` |
| `pretzel/front_256.webp` | replaces existing pose | `286f23af44f266b74cd21d03b504014d90414fcb8a4b72b38383e62ceb083ce2` |
| `pretzel/front_512.webp` | replaces existing pose | `04caae88220779febb9223d4319cf19cc8e01ec1100117f263be454f373fc414` |
| `pretzel/happy_256.webp` | replaces existing pose | `8e7e0e63a943d8df008068c1c1721e624b22fbff4db82c1e2d53dd4cc67a1403` |
| `pretzel/happy_512.webp` | replaces existing pose | `05d7733cf82d23957d92e4ed25f9a6975bdc53fccf157904eb7fd5b71141d930` |
| `pretzel/sad_256.webp` | replaces existing pose | `590f1ceb78fbe296a182edbf0b119437f6834c59777dc8a50d6e9b460d571800` |
| `pretzel/sad_512.webp` | replaces existing pose | `ade8ca8ed051bb20f23668b8886265768528bdd5e7574168f0bdda59fbe3f5d6` |
| `pretzel/oops_256.webp` | replaces existing pose | `185af2ff1f4d9607bed1c8e1b326f16095f039d3120ea5df5b73596a9677642b` |
| `pretzel/oops_512.webp` | replaces existing pose | `dff339e748cbdf8c320c53fc4d596773fb8b654970e14afd3bda86edd08116f8` |
| `pretzel/sleepy_256.webp` | replaces existing pose | `8c67bdacdcb20d363fcc010b51413e53fbbb96d477589f086e9abb66e1e0f94a` |
| `pretzel/sleepy_512.webp` | replaces existing pose | `10a88f11fa6271c3e849e8b26b77339eacedacb5e5aa1344900e8238aba6382f` |
| `pretzel/munching_256.webp` | replaces existing pose | `9802c739d80ddd1a2bf05f769d8da4dd924b8c5b83ac7c30f540c98b05d41b51` |
| `pretzel/munching_512.webp` | replaces existing pose | `41a448951a1721b7e68c7f9666756f0a0223faf3d3a450125182c4587a0a2fcc` |
| `pretzel/thinking_256.webp` | replaces existing pose | `d52eec45f012509868aa76fab7ca87650d618b401934e932dfec6bb1de8ceac6` |
| `pretzel/thinking_512.webp` | replaces existing pose | `13286e8a34db6c7b055ad76a378dbc93860b6f4d19f26532225acada5c75662c` |
| `pretzel/cheering_256.webp` | replaces existing pose | `99a03d3a64bc8a5de69a14242589f4ede4a48e748c9008852a16d538181b86bf` |
| `pretzel/cheering_512.webp` | replaces existing pose | `3acc9f94a283c7dcc46afd6c5b3cfd3dffe4e5ffb4c02c884afd2c8fe4044f11` |
| `pretzel/batting_256.webp` | replaces existing pose | `3f937641af0c43d0dd087008977993012004701ff5bcf232aeccaac961335132` |
| `pretzel/batting_512.webp` | replaces existing pose | `3822d72976a7961e420199252b636ad094ae6e49e9cd86ebd116045bec7a5b5c` |
| `pretzel/kicking_256.webp` | replaces existing pose | `73df9683804f1e86423b7654f4bfab3d5b7e0a308fa3eb98e927efb04f1e6c1e` |
| `pretzel/kicking_512.webp` | replaces existing pose | `22e5cc643e08e43fc0256bee452e7787b1e9b4b0a536180e66bd8ed5da213543` |
| `pretzel/surprised_256.webp` | new expression | `e2fa81cfa2545c210f4df585d7e5d8964caaf6a537363b5b64b936aaca601c77` |
| `pretzel/surprised_512.webp` | new expression | `c734ccc0b61ada029dfa02dd17ba5eaef8eaaf7fdfc0a55b866df1ffbe10ea12` |
| `pretzel/brave_256.webp` | new expression | `187c4030822679d3aa18c902a17e6293d27c8fa953becf950980006895e9ebde` |
| `pretzel/brave_512.webp` | new expression | `396337f8e2c4fb349d9d89632619f581beb6ed3a5dac39aa0b28d9fdd16260c2` |
| `pretzel/nervous_256.webp` | new expression | `9d050e0a77ecb0d034492387ca74298c6500a095e8ea487c3518814b715f46eb` |
| `pretzel/nervous_512.webp` | new expression | `7aacfd16cb64aa402f908f74d78f0a5abdc0e11b37aeaaccd2e9a756d8a62e15` |
| `pretzel/waving_256.webp` | new expression | `876530def20240b0b4d6c8596b5d245968b249c170d9fa963a06c9f9f2f65c1e` |
| `pretzel/waving_512.webp` | new expression | `c5f1657b8f4d5a789bc320cbc05742879eafc8517ce7d26ee18d5485924c9e25` |
| `pretzel/proud_256.webp` | new expression | `29bf608b0c7d1d0119941265138e6c0d79e23cc728071bb39234aa71db403403` |
| `pretzel/proud_512.webp` | new expression | `f4478a7cec87da41b6f8d3725cc1197117050eaf0e240a2109e79716859b1227` |
| `pancake/front_256.webp` | replaces existing pose | `49cdfeacae83be6a1aa5c95c8db39692b550b25d7e6b05e32bfb1d5420b84e57` |
| `pancake/front_512.webp` | replaces existing pose | `7e6eb3cb8c78fd9aeec53902c9de5fc2766f45c1285e17fa711ccbb268d3bc03` |
| `pancake/happy_256.webp` | replaces existing pose | `5f88fb90eb81297c23d9dda821d1cfc688d217b862b4741d843349c4c597946d` |
| `pancake/happy_512.webp` | replaces existing pose | `08df853e1683aebfe19119d756f21f06ea8b30cd8e9a6cbea8ebbb62e9b02c3a` |
| `pancake/sad_256.webp` | replaces existing pose | `a5b3757f47f2334947c361804b01126714da80ad6dd563743eb197ec8ba704da` |
| `pancake/sad_512.webp` | replaces existing pose | `4a9095de6c7abf083d3c05948a6d7305f3c8a3ec42a5fa21e81c7ca2d397dafc` |
| `pancake/oops_256.webp` | replaces existing pose | `b3c8f2d9d94a2d520938968a87617270bfac4e3a862b83680fee3f5800c08c52` |
| `pancake/oops_512.webp` | replaces existing pose | `36c1bf6df1cad7156aacf3b7f4e8436c103e33a172a9315657adf085e3ef0862` |
| `pancake/sleepy_256.webp` | replaces existing pose | `ed8902c2af9cf4415006e9e3cdb45b07dde3694c745c044eb2864baa40f24719` |
| `pancake/sleepy_512.webp` | replaces existing pose | `b1773de63eba693cf5ac94e1ab80d65196771a0febf555b73a18d051f64a8e7e` |
| `pancake/munching_256.webp` | replaces existing pose | `acc304b6768415f54f7261468ecd22a233c40ee82f817891792244fe842a0a62` |
| `pancake/munching_512.webp` | replaces existing pose | `9753d770bb0450f174091c1b8a6c6a48f6e90998ba7a09c48b32423405712685` |
| `pancake/thinking_256.webp` | replaces existing pose | `a928bda29ba905bff77f5ee1aa176668c14b2fedbcaa593452920b948df0e05e` |
| `pancake/thinking_512.webp` | replaces existing pose | `919861d17f9e774da8fc4ad8f52c75e637f23b7e1fcb609e4b9cdac00c8b393d` |
| `pancake/cheering_256.webp` | replaces existing pose | `881e0328f4a3fa56a07e8403f12f77674d6cd9f17e220bea9af5728d73c11cd0` |
| `pancake/cheering_512.webp` | replaces existing pose | `3dacc422c74e4a386eb8dabd755eab10997af84b435ee8131c679b8f309ea9c6` |
| `pancake/batting_256.webp` | replaces existing pose | `7105ce93f7e8aac032886fb45885dbcb494c5475dca2bdf31d31043fac294adc` |
| `pancake/batting_512.webp` | replaces existing pose | `d50bfe0baa899722b830e6c40720b868590f5112834e15d27175bd1a6b1842d6` |
| `pancake/kicking_256.webp` | replaces existing pose | `2ca6f8104f9d484c8383e8ed1e526449b47847c9ca8d5055622270107ab6f703` |
| `pancake/kicking_512.webp` | replaces existing pose | `919eaf19b06720a3bc899dca47be353ff68fbd9f0765f586fc2a3dcbae26f45f` |
| `pancake/surprised_256.webp` | new expression | `905f772dcacf1712f87888e4a866bbadf3ebe2880c3a4eac3f5f5deed9e34c0b` |
| `pancake/surprised_512.webp` | new expression | `29403b1fca76d37f8d00f20f6b033c42ddfdee9feeb4ecdd7d630191c4e9cbfa` |
| `pancake/brave_256.webp` | new expression | `edfde628e2f755bad820caac6c3464c10b86bc56043ceb62b60c252457135b96` |
| `pancake/brave_512.webp` | new expression | `ac5e093e39a2833b19e902915530c949c6f37da93a214329800ec6e208f6db1d` |
| `pancake/nervous_256.webp` | new expression | `450480745b492995d466f01892f5ddcf65ffa60f4d81c20846621d0a069846e6` |
| `pancake/nervous_512.webp` | new expression | `deaae7a1be26e48672b7993e271ad86daa41f47497bb8ae25aa6d0a1a8685e90` |
| `pancake/waving_256.webp` | new expression | `d539f19aa3da4429b4c17084c317e1ae83da79e1db80f029d07f4bb276108e42` |
| `pancake/waving_512.webp` | new expression | `9f67dd5973c7c0b32a9964a99577a9e0e80e97228b89b533eeed0553c1bf6430` |
| `pancake/proud_256.webp` | new expression | `6facde5532cebe2433c1cfa1c8f15994ff010056ed6ae1bf1da4b8b25fb7cb0e` |
| `pancake/proud_512.webp` | new expression | `67801fbce57f012f00285e6ee970ca3264558e13f038f423713b0461ecfdd318` |
| `watermelon/front_256.webp` | replaces existing pose | `8521e1f7789241f7f1d212db28001cac2320bfc4be1da27e336e0ce23c8e828c` |
| `watermelon/front_512.webp` | replaces existing pose | `3fbaf6186c36a8be33dffad1788cc925c229704b2832f1b62f7ea0c5b9d1610c` |
| `watermelon/happy_256.webp` | replaces existing pose | `2b59281be627df45f1c8cb24e57b7316bf3bb4b3798cfc5af1b8901af3f91fea` |
| `watermelon/happy_512.webp` | replaces existing pose | `9fd60839cfb56b77d43d3c44e3034217de3ea68786414066c222b24ffc9e7ed7` |
| `watermelon/sad_256.webp` | replaces existing pose | `62e7ec47554debcf2fbdc96ca465356835498b6c5f21c7385812302a77a35332` |
| `watermelon/sad_512.webp` | replaces existing pose | `88d73fdbbeb801a1eb8b96435017c73aa76c66a32df0dbd8cecece2e38dd79ed` |
| `watermelon/oops_256.webp` | replaces existing pose | `d0267ca0d1e852123e3b127030bca4b9ba7acbed17073ae90ad8b9890513b031` |
| `watermelon/oops_512.webp` | replaces existing pose | `4f93121bb59b664f66e4de702b5b7c9124faf2be1e0517858cda6047a09ae6f0` |
| `watermelon/sleepy_256.webp` | replaces existing pose | `9c0553bb6d0075b54e98f18eedc3979814035adf0a40c6e2d8694055515c4e28` |
| `watermelon/sleepy_512.webp` | replaces existing pose | `5c8e43bf176111d8f65683a2583cd88d3435b3377346a90b818906a5bd4f8432` |
| `watermelon/munching_256.webp` | replaces existing pose | `39f300b523af97806a04d5032875d43106e65807dc853273ce6e1cd30c49f01a` |
| `watermelon/munching_512.webp` | replaces existing pose | `4fd4ba07d4ad3dd97919cd330df49c8bfe2da85a4077462722e715d6812f0353` |
| `watermelon/thinking_256.webp` | replaces existing pose | `4642cf5a2d53c3e57b87facac8bf9ccf03406bec301f9f894dad180260582118` |
| `watermelon/thinking_512.webp` | replaces existing pose | `d27961cae8b1b8aa0ee2d5564db27b86bcd3da794c0b8ffd0ed640909e10c238` |
| `watermelon/cheering_256.webp` | replaces existing pose | `2e5064d23f1a631713d352d6be94081dd8feb2e6f3e653ae446cec778ee7e28e` |
| `watermelon/cheering_512.webp` | replaces existing pose | `2d6b3643a01f145359aa1c2a4b72edb9b331c45131d7dab67410304345f2a78a` |
| `watermelon/batting_256.webp` | replaces existing pose | `f62832324b4ae0dfbca068625ad96b8dc5d11461fee39df230925ef95a525a16` |
| `watermelon/batting_512.webp` | replaces existing pose | `a53a9e953d761ca20310cf40d1ce6855218a9017ac92e79b7906f96c2f5c708f` |
| `watermelon/kicking_256.webp` | replaces existing pose | `94d784fd132ed95d32cf946a6b30a078c6e89b120440ea1fa7900cc6fc62c984` |
| `watermelon/kicking_512.webp` | replaces existing pose | `6fe4b33f39d494b7e3ee65b2a9c01ed438f31ccb601fad91943d278fdb76551a` |
| `watermelon/surprised_256.webp` | new expression | `c50c8e774174ab61505ffe8953277103cc3d29fb8ed3fa45cf1923ea38be9a8d` |
| `watermelon/surprised_512.webp` | new expression | `138af9e3aea119e742b886383bc0383b69d0d4a623608d831fe3fc6e2d2a8fde` |
| `watermelon/brave_256.webp` | new expression | `0a7ca03c6442493bf32b5b76306a4bce31a6af942b1c2ed2f26652181e1a1592` |
| `watermelon/brave_512.webp` | new expression | `5c599d6faec9a78cb08e98ce21b30e7adbc0a714a4ebc9f703a4ea195987f1bd` |
| `watermelon/nervous_256.webp` | new expression | `3944a6862bd8bd00ab05bd4acce03bedc917b31b17b0b4118d2c76012deb1b17` |
| `watermelon/nervous_512.webp` | new expression | `a7cf0a72a20fb1dea730e1129eb4e6d5d0cf85ae83ae4aa6f416d1844212831c` |
| `watermelon/waving_256.webp` | new expression | `f91d03da4117d963b9a784200c49e5c36e2145c279b95f8ee6c4118121436ace` |
| `watermelon/waving_512.webp` | new expression | `9df09b880c4eaee6a0c3915c1b5812ccbe7c1b66216abe2d2c590f6702411254` |
| `watermelon/proud_256.webp` | new expression | `d339496be430d587f22d88c6d09c2ccf58bb0949bb71c5a8d3ca1ec498e7b914` |
| `watermelon/proud_512.webp` | new expression | `e5a66e4efe1638f51af85761647c2695acc96b7df73951ad4717789775a6ec5b` |
| `cookie/front_256.webp` | replaces existing pose | `ca90efd504952b45483f7ebc394097172f0b8090d3dc8aed772d32559ea547b3` |
| `cookie/front_512.webp` | replaces existing pose | `a78e079d24a51492a7efd965aafad5434461cbdd22a3459e2cf1826514121a25` |
| `cookie/happy_256.webp` | replaces existing pose | `e52b8ff7f4fcd8b49587305d5109894025c82ee5efa117919715c554db7b817b` |
| `cookie/happy_512.webp` | replaces existing pose | `c8952f5854e7a73a4fa07946fe7bc0ce1f18d7bf3d81f96df71daa471f47d7bb` |
| `cookie/sad_256.webp` | replaces existing pose | `47e43671fe6aa1e0ecfd191d333f18f71694aa6847593754cafb0818b4ce3c79` |
| `cookie/sad_512.webp` | replaces existing pose | `ec980216f52d193fc583909dac5482e04acbb042da6c624d065438ed61182597` |
| `cookie/oops_256.webp` | replaces existing pose | `abcb069d513e7e7328f03b936c086021dc79c5633d64e46062a26345bee3db53` |
| `cookie/oops_512.webp` | replaces existing pose | `f3e09a691760b2571d974121454d80295a2d27c7df5e726bfbed878805a41d21` |
| `cookie/sleepy_256.webp` | replaces existing pose | `e72806d6dae77c7c96b6ad2f10b415f11b3e104f58b27a9d3792b164c2236841` |
| `cookie/sleepy_512.webp` | replaces existing pose | `1b0ac8e5e8b3d24c6c05f40b641039e7211fa3f8d62b1b4a160f7722fec7576e` |
| `cookie/munching_256.webp` | replaces existing pose | `20f940f01ec14004faeff53a00019771ba5b85a8870e5a75b06644c076849cb3` |
| `cookie/munching_512.webp` | replaces existing pose | `6016c8cbc9ee9ee6e87f6a92c6afde25f3ee246c51f02d484b9a8f70988355e3` |
| `cookie/thinking_256.webp` | replaces existing pose | `c8fd6c434f435642df2fe209ae0c4ff5155e8cd3ded6edbf28d18e572d405698` |
| `cookie/thinking_512.webp` | replaces existing pose | `591a7bc87862b9997c2eea7e5e8aa6268d3969bd26622a9280bc2bebc5e83209` |
| `cookie/cheering_256.webp` | replaces existing pose | `48cbab28be107d93795f8075aa7a0ae6461d7c870ded6af5abe0f2ff2600e5e4` |
| `cookie/cheering_512.webp` | replaces existing pose | `dc9c3f35e44d55640d061d16eacde67a65634533bc67038cfef5b2ac29b828ff` |
| `cookie/batting_256.webp` | replaces existing pose | `5a68df240727b2625c8f60d47cadfdaf369e8c8500422b456ae48fe79d33b83b` |
| `cookie/batting_512.webp` | replaces existing pose | `e177fc1daaccb77e2ae40f2259c5b76a7cebc0f94f2b02b720d524ac5ddf52e6` |
| `cookie/kicking_256.webp` | replaces existing pose | `24cd29095b3037120f69a14f52ad5efae9616a8e32a63b878e656651279e0c0a` |
| `cookie/kicking_512.webp` | replaces existing pose | `854d0fe92695fdcfdc059a76d3b1a24128037a5dda94f7ca07bff12834474aa8` |
| `cookie/surprised_256.webp` | new expression | `e083da0cbc7572f38ddeaf3c6c97ff04584848b65a5f341f4d3b8535cb89b447` |
| `cookie/surprised_512.webp` | new expression | `0775a9a4b662d1ce3d0c096308df1d55ddceb34536f44bd206d24c64ba443937` |
| `cookie/brave_256.webp` | new expression | `7a8f0fd1a4e4764902640526b2acca93c004386b595cfebd0719956f980844d0` |
| `cookie/brave_512.webp` | new expression | `8cec4d5e6ca81662e9973eaa600ae6c5e81491a941e35b0d9602ad547381e7ea` |
| `cookie/nervous_256.webp` | new expression | `3142eebe4740d8191ca872ba468f6f26edf2874b25cf4e9286ced64ea9b53d53` |
| `cookie/nervous_512.webp` | new expression | `191bded17219d99339bf6a14dda6bac7a9acc1b7c0a8c238552c4fac03f1f212` |
| `cookie/waving_256.webp` | new expression | `3f9220c6a5a999602a9382577db0f440313e4ee689083b5d1b10bccf402de431` |
| `cookie/waving_512.webp` | new expression | `a4ca8025bf16d56286992ab970c301dbf8367a20e880508bba5cc91eedfeda67` |
| `cookie/proud_256.webp` | new expression | `f9990d3cb9e7c1a3a7d84d2eb57de7c17e41f9cc520e579e6bd386f0f303278f` |
| `cookie/proud_512.webp` | new expression | `1099e2242f5d983afb978f33929ef9c143927c2ac321174b2489555dc2430601` |
