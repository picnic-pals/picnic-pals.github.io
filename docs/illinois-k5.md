# Picnic Pals • Illinois K–5 curriculum review

**Start with Grade 3 equal groups and reading for evidence.** Both build on existing activities. They also require children to explain how they know, which gives families more information than a score alone.

## What the game supports today

The audit used the hub at commit `72b6caf` with a fictional eight-year-old. It sampled five four-choice requests per active skill level. The math registry contained 54 entries and 55 levels. Reading contained 15 entries and 29 levels. All 420 sampled questions returned at least two choices and a valid answer index. Registry entries include game-specific wrappers. This check cannot establish answer correctness, classroom effectiveness or completion of an Illinois standard.

| Grade selected | Math starting skill | Reading starting skill |
|---|---|---|
| K | Compare numbers | Beginning sounds |
| 1 | Doubles | Digraphs |
| 2 | Mixed addition within 20 | Long vowels |
| 3 | Fallback to mixed coins | Homophones |
| 4 | Fallback to mixed coins | Fallback to passages |
| 5 | Fallback to mixed coins | Fallback to passages |

These are explicit starting-level selections before adaptive adjustment. The optional setup activity currently recommends through Grade 2. A grade selector alone cannot demonstrate grade coverage. The fallback comes from [startFor](../js/core/skills-grade1.js), which returns the last listed skill with `soon` set. Label these options “Practice available skills” and explain the limit before applying one. Keep prior work intact when new starting points arrive.

## How to use the map

**Practice** means an active generator addresses part of the target. **Bridge** means the game offers prerequisite practice. **Build** means the active registry did not show a direct task for the stated target. The final column gives a proposed independent check. The codes identify selected standards, not a complete standards certification. Use the official documents for full scope and grade-specific conditions.

### Mathematics

| Grade | Illinois target | Evidence today | What to teach and check next |
|---|---|---|---|
| K | K.CC.4–6 • quantity and comparison | Practice · pk_count10, pk_compare | Count eight counters, spread them out and ask whether the number changed. Compare with a second set. |
| K | K.OA.3–4 • number partners | Practice · make10, pk_make5 | Hide part of a set of ten. Ask the child to draw and explain the missing part. |
| K | K.MD.1–2, K.G.2 • attributes and shapes | Build · measurement and rotated examples | Compare two lengths from the same endpoint. Find triangles in several orientations. |
| 1 | 1.OA.6, 1.NBT.2 • addition strategies and tens | Practice · a_dbl, a_mk10, pv_tens | Solve 8 + 5 by moving two. Then build 13 with a ten and three ones. |
| 1 | 1.MD.3–4, 1.G.3 • time, data and equal shares | Practice · time_hour_half. Build charts and shares. | Set 4:30, answer a question about a three-category graph and fold a square into fourths. |
| 2 | 2.OA.4, 2.NBT.5 • arrays and regrouping | Practice · arrays, a2_regroup, s2_regroup | Write a repeated sum for 3 rows of 4. Show why 42 − 17 requires trading a ten. |
| 2 | 2.MD.7–8, 2.G.3 • time, coins and partitions | Practice · time_5min, money_coins. Build partitions. | Show 35 cents two ways. Divide a rectangle into thirds of equal area. |
| 3 | 3.OA.1–4, 3.OA.7 • multiplication and division | Bridge · arrays, skip_count | Model 4 bags of 6, share 24 among 4, then solve 4 × ? = 24. Sample fluency separately across facts within 100. |
| 3 | 3.NBT.1–2 • rounding and arithmetic within 1,000 | Bridge · pv_hto, pv_cmp3 | Place 347 between hundreds. Explain its nearest hundred and solve 347 + 285. |
| 3 | 3.NF.1–3 • fractions as numbers | Build | Split the distance from 0 to 1 into fourths. Place 3/4 and explain why 2/4 and 1/2 coincide. |
| 3 | 3.MD.3, 3.MD.7–8, 3.G.1 • data and shape | Bridge · arrays | Read a scaled bar chart. Tile a 3 by 5 rectangle and distinguish its area of 15 square units from its perimeter of 16 units. Classify it. |
| 4 | 4.OA.1–3, 4.NBT.5–6 • comparison and operations | Build | Contrast “four more” with “four times as many.” Model 23 × 14 with partial products and interpret a remainder in a packing problem. |
| 4 | 4.NF.1–3, 4.NF.6–7 • equivalent fractions and decimals | Build | Show 3/4 = 6/8 on equal-length strips. Combine eighths. Compare 0.6 and 0.58 using hundred grids. |
| 4 | 4.MD.1, 4.MD.6, 4.G.2 • units, angles and shape | Build | Convert 3 feet to inches, measure a drawn angle and sort triangles by angle type. |
| 5 | 5.OA.1–2, 5.NBT.5–7 • expressions and decimals | Build | Write “twice the sum of 8 and 5.” Explain 3.6 ÷ 4 with tenths. Check whole-number multiplication and division separately. |
| 5 | 5.NF.1–2, 5.NF.4, 5.NF.7 • fraction operations | Build | Model 1/2 + 1/3 in sixths. Find 2/3 of 3/4. Explain how many quarter cups fill 3 cups. |
| 5 | 5.MD.3–5, 5.G.1–2 • volume and coordinates | Build | Build a 3 × 4 × 2 prism in layers and explain 24 cubic units. Plot a picnic stop at (3, 4) and describe both coordinates. |

### English language arts

| Grade | Illinois target | Evidence today | What to teach and check next |
|---|---|---|---|
| K | RF.K.2–3 • sounds and letters | Practice · letters, rhymes, begsound | Ask for the first and last sounds in sun. Blend three spoken sounds without showing a picture. |
| K | RL.K.1–3, RI.K.2 • listening and retelling | Bridge · comprehension | Read aloud. Let the child retell events with picture cards and name a nonfiction topic with support. |
| 1 | RF.1.2–3 • blending and decoding | Practice · cvc, digraph, Word Picnic | Blend ship, then read shop without narration or a picture. Check individual sounds separately from onset and rime. |
| 1 | RL.1.2, RI.1.2 • central message and topic | Bridge · passages | Retell a story and explain its lesson. State the topic of a short factual text and two details. |
| 2 | RF.2.3, L.2.4 • vowel patterns and word parts | Practice · longvowel, affixes | Contrast cap and cape, then decode a new two-syllable word. Explain how re- changes a verb. |
| 2 | RL.2.3, RI.2.1 • events and questions | Practice · comprehension, passages | Ask why a character changed plans. Ask the child to generate a how question about an informational paragraph. |
| 3 | RF.3.3, L.3.4 • decoding and morphology | Practice · affixes, homophones, sight3. Build multisyllable decoding. | Read replaying, identify its parts and infer its meaning. Transfer to an unfamiliar word with a familiar suffix. |
| 3 | RL.3.1, RI.3.1–2 • explicit text evidence | Bridge · passages | Choose an answer and highlight the supporting sentence. State a main idea and connect two details to it. |
| 4 | RF.4.3, L.4.4 • unfamiliar words and roots | Bridge · affixes | Use word parts and context to explain transport. Apply the root to portable, then check a dictionary. |
| 4 | RL.4.1–2, RI.4.1, RI.4.9 • inference and synthesis | Build | Explain a character’s choice using specific details. Combine information from two texts on the same topic. |
| 5 | RF.5.3, L.5.4 • multisyllable words and morphology | Bridge · affixes | Decode unpredictable, explain the contribution of its parts and verify the meaning in context. |
| 5 | RL.5.1–2, RI.5.1–2, RI.5.9 • quotation and synthesis | Build | Quote accurately to justify an inference. Identify two main ideas in an article and integrate evidence from multiple sources. |

**Across K–5:** add oral reading with a grown-up listening for accuracy, pace and expression (RF.1.4–RF.5.4). At K use emergent reading with purpose and understanding (RF.K.4). Include brief opinion, informational and narrative responses (W.1–3 at each grade), conversations (SL.1) and revision for conventions (L.1–2). Start with drawing and dictation, then progress to linked paragraphs and source-supported claims. Keep oral and writing tasks separate from automatically scored recognition. Give families a simple rubric covering the claim, evidence and explanation. No recording or student upload is required.

## First two lessons to build

1. **Grade 3 picnic packing.** Give the child 12 counters and three baskets. Model equal groups of four. Ask which number means baskets and which means items per basket. If the child adds 3 + 4, show three groups and count 4, 8, 12. Next ask for 20 items in five baskets, then 20 items with five in each. The answer is four in both cases. Check whether the child identifies what four represents. Revisit later with different numbers and a new context.
2. **Grade 3 evidence hunt.** “Mara packed paper plates. A gust swept one across the lawn. She put a stone on the rest.” Ask why Mara used the stone and which sentence supports that answer. If a child chooses the first sentence, ask what changed after the plates were packed. Follow with a new nonfiction paragraph. Record answering and evidence selection separately. Treat read-aloud performance as listening evidence.

For both lessons, provide a demonstration, guided practice, an unfamiliar independent task and a delayed check. Avoid awarding mastery for answering the same item twice. Ask a teacher to review distractors, vocabulary and reading complexity before a classroom pilot.

## Release order

- **First:** clarify unavailable grade starts, then build the two Grade 3 lessons. Expand equal groups into multiplication, division, area and fraction number lines.
- **Next:** Grade 4 comparison, equivalence, decimals and evidence across two texts. Reuse visual models with new quantities and less prompting.
- **Then:** Grade 5 fraction operations, decimal reasoning, volume, accurate quotation and multiple-source writing. Test transfer with unfamiliar problems.
- **Before exposing each new grade start:** verify both subject routes independently, include a prerequisite fallback, preserve existing saves and distinguish placement from mastery. Do not label a grade complete based on sample question generation.

## Sources and reproduction

- [Illinois State Board of Education standards directory](https://www.isbe.net/Pages/Standards-Courses.aspx), [math standards](https://www.isbe.net/Documents/math-standards.pdf) and [English language arts standards](https://www.isbe.net/Documents/ela-standards.pdf). Targets above are paraphrased. This review makes no equivalence claim to i-Ready or a particular district’s pacing.
- [Math steps](../js/core/steps-math.js), [reading skills](../js/core/skills-grade1.js), [passages](../js/core/passages-e.js) and [placement prompts](../js/starting-skills.js).
- With Node, Playwright and Chromium available, run `python3 -m http.server 8064 --bind 127.0.0.1` from the repo root. In a second terminal run `node tests/curriculum.cjs`. Set CHROMIUM to use an installed browser. Inspect the JSON for grade starts, sampled counts and errors. The browser context is disposable. An active profile is needed by the passage generator.

## Updated entry points and Story practice

The table above is a historical snapshot. The current Grade 1 selection opens with making ten and short-vowel words. The family’s subject selection takes priority over automatic age suggestions. The latter are starting hypotheses for new profiles.

| Age if provided | Math | Reading |
|---|---|---|
| 6 | Complete a ten | Regular short-vowel words |
| 7 | Doubles within 20 | Digraphs |
| 8 and up | Mixed addition | Long vowels |

Illinois K.OA.4 introduces complements to ten. Grade 1 uses that structure for addition within 20 (1.OA.6), interprets tens and ones (1.NBT.2) and solves comparisons with different unknowns (1.OA.1). Two-step stories within 20 offer an initial bridge toward 2.OA.1, which extends to 100. Reading connects decoding (RF.1.3 and RF.2.3) with questions about details (RL.1.1 and RL.2.1).

The [IES math practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/26) recommends systematic instruction, clear language, representations and deliberate word-problem practice. The [IES reading guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/21) recommends sound and letter connections, decoding and daily connected text. The [public i-Ready overview](https://www.curriculumassociates.com/programs/i-ready-assessment/diagnostic) describes adaptive assessment. No student records or proprietary placement scales are used.

The following are game design choices to validate with classroom observation. The standards do not prescribe ages, scores or thresholds.

- Keep the opening skill for three scored attempts in each subject, with earlier support after consecutive misses. Existing ratings persist. Use the same new starting skill in Story and regular play.
- In Berry Meadow and Lemonade Lagoon, look for three distinct independent successes in the last four opportunities for a short lesson. For two-step problems require four out of five recent comparison opportunities, with distinct items across at least two types of unknown. For the transition from sound changes to passages look for five distinct independent successes in the last six. Shorter histories can qualify when all required successes are present.
- Replays and supported answers cannot establish readiness on their own. A recommendation never awards mastery. Existing delayed reviews still apply. Time comparisons are restricted to similar activities for the same child. Slow responses alone never cause a demotion.

Run the browser regression in tests/starts.cjs with the rest of tests/check.sh. Check real learners separately for ease of entry, reading load and the ability to solve a fresh example on another day.
