# Practice evidence pilot

The current ladder and game controllers still choose every question. The pilot saves a proposed next action locally for comparison. Math Picnic uses the recommendation to choose a demonstration or an independent turn within five familiar topics. Help remains available. It never awards mastery or changes academic levels.

## Adding a game

Load js/core/practice-evidence.js after storage.js. Call Arcade.PracticeEvidence.record(player, game, skill, itemKey, correct, options) once per submitted academic answer, before the normal profile save. Never pass player text. Use a stable question key, a curriculum skill ID when genuinely equivalent, and a level that identifies comparable response formats. The options are level, help, retry and clock. Mark demonstrations and hints as help, even on misses. Mark second and subsequent submissions on the same challenge as retries. Ignore abandoned prompts and motor actions.

Only use a clock where the question is ready and the controls are available after narration. Pass the function returned by Arcade.PracticeEvidence.clock(). Call interrupt() on replay or interruption. A hidden page, lost focus, help, retries, players under five and times outside 250 ms to 60 seconds give no timing credit. Only eligible Slugger questions and Grade 3 math currently use timing. Munch skips library boards and boards rated at a different difficulty.

## Reading the data

The latest 400 submissions per profile live in learn.practice, included in ordinary profile saves and backups. Guest play is excluded. Each entry has a day, game, skill, level, item fingerprint, outcome, assistance and retry flags, optional milliseconds and a proposed next action on first tries. No prompts, typed responses or network telemetry are added. A fingerprint can collide and is not a secrecy mechanism.

Call Arcade.PracticeEvidence.report(player, skill, game, level) for the last 20 first tries in that group. The retry count covers retained rows. The time ratio compares the last five eligible correct times to the median of 8–15 earlier correct times. Speed can only upgrade a probe to a stretch. All thresholds are provisional. Compare subsequent first-try accuracy and later-day retention before changing live selection. Keep spelling production separate from word recognition and guided practice separate from mastery.

## Personalized review

The shared math and reading ladder stores a small follow-up plan inside each skill’s recall record. Two consecutive incorrect first attempts without assistance, three consecutive assisted attempts, or difficulty after a previously successful break of at least seven days schedule a check for the next day. The short streak expires after a gap longer than seven days. A retry cannot start or clear the plan.

After independent success at the same level or higher on a due day, the next intervals are 3, 7 and 14 days. One more independent success retires the plan. A miss or help restarts it. A due date marks eligibility in normal review slots, subject to level and similarity limits. The current skill can meet its check through regular practice. No new mastery award is attached to the plan. The intervals are initial game design choices to evaluate with learners.

Math Picnic also looks for a comparison relationship that was difficult on two distinct items in its last five first attempts. On a later day the first comparison can check that relationship again. A later independent success clears that concern. The observation comes from local practice history and does not award mastery.

### Story follow-ups

On entry to a regular Chomp Champ Story stop, the game can revisit a due skill from the same subject that the player has already practiced. The oldest due date wins, with the closest difficulty breaking ties. The scheduled level must be within 0.4 of the planned board on the difficulty scale and inside the player's review range. The regular board stays when it already covers a due skill. Little Steps, bosses, helper boards, parent pins and other games keep their own plans.

Opening a map or level grants no credit. The usual Story answer rules apply, including assistance and retry handling. This uses the existing recall schedule without adding a save field or a separate quiz. See tests/story-review.cjs.

### Independent practice and Story selection

The adaptive math and reading ladder keeps up to 20 recent independent answers per skill in `skills[id].recall.work`. Each row contains the item fingerprint (null when unavailable), correctness and level. This window includes reviews. The subject chart still excludes reviews. Old counts alone cannot establish variety. Previous awards remain in place. Skill reset removes the window.

A new pending check needs at least ten attempts, 85% accuracy, six different items solved, a correct identified item at the top ladder level, and a subject rating at least 0.3 above that level. A later due review must meet the evidence gate again. The first due check controls the interval for that day. Hints leave the rating unchanged. A new skill with fewer than six identifiable items needs additional content or a separately validated rule before this ladder can award mastery. Classic game rules and Grade 3 checks are separate.

Snack Slugger and Picnic Pass identify a question by the problem and target, ignoring distractor order. Chomp Champ marks its whole review board as review and treats picture-hint tiers as helped. A support turn never adds a distinct independent success.

Story uses the comparison planner from Math Picnic. A miss, help or due comparison takes priority over a second operation. Advancement requires four different independent solves among the last five comparisons covering all three unknowns. When the 400-event log rolls over, `learn.trailPast` keeps up to 20 older comparison rows and six per supported lesson topic for planning only. Skill reset removes matching archived rows. No typed answers or new network requests are involved.

Thresholds are provisional. Recheck them against later independent accuracy and retention across play sessions. See tests/learning-scenarios.cjs.
