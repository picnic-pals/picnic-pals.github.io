# Grade 3 Picnic Trails

Open **Free Play → Grade 3** on a non-toddler profile. The tile appears first for players age eight and up or with a Grade 3 math or reading selection. Older arcade games keep their existing content. Grade 3 math now starts those games at arrays, a prerequisite for equal groups. The dedicated path is in the hub.

## What is included

- Math has 21 lessons covering operations and algebraic thinking, base ten, fractions, measurement and data, and geometry. See [math.js](../js/third/math.js) for targets and generated examples.
- Reading and language have nine lessons and 48 items. Original stories, a poem, a short play and informational texts support vocabulary, decoding, text evidence and editing. See [reading.js](../js/third/reading.js).
- Ten projects include writing, oral reading, research, discussion, presentation, measurement and geometry. Complete them offline using the checklist with a grown-up. No project responses or recordings are collected.
- The [Illinois roadmap](illinois-k5.md) describes the pre-expansion inventory. These lessons introduce Grade 3 content. They have not been independently validated as a complete curriculum, standardized diagnostic or school assessment.

## How progress works

Each subject has a separate optional five-question check. The first missed topic becomes a suggested starting point after confirmation. The check never awards credit. A due review or topic needing support can take priority over a suggestion.

Only the first submitted response counts per problem. Help or narration marks a correct response as assisted. Three different correct problems without help schedule a later check. Successful delayed checks schedule the next check in 2, 7, 14 and then 30 days. Misses and assisted returns bring an existing check back tomorrow. Repeated material is possible, especially in short reading lessons. The review count is evidence of practice, not a grade or proficiency label.

Grown-up area → Progress → Grade 3 shows results by subject for this player. Existing profiles acquire a local third field on first saved activity. The arcade skill ladder and Grade 3 counters are separate.

## Review handoff

Use a feature branch from current develop. For changes under review, fetch the precise feature commit listed in the PR. Use fictional test players and share device size, steps, expected behavior and actual behavior.

1. At 390 × 844 and 1280 × 800 check the longest paired texts, graph labels, aligned fraction strips, L-shaped tile models, focus order, zoom and exit controls.
2. Try a wrong answer, Help me and Read aloud with help. Reload and check the correct profile's Progress report. Verify no answers are counted from Find my start.
3. Review distractors and the worked explanations with an elementary educator. Pay special attention to fluency, reading complexity and accommodations. Evaluate independent oral and written work with a person.
4. Run bash tests/check.sh with Node, Playwright and Python. Set CHROMIUM to a system Chromium executable if needed. The suite checks structure, selected arithmetic, navigation and saved evidence. It cannot validate pedagogy.

Initial priorities after review are longer decodable and grade-level texts, more varied independent examples, and choosing how to bring proven lessons into individual arcade games.
