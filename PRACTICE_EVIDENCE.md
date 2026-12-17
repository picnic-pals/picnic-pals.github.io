# Practice evidence pilot

The current ladder and game controllers still choose every question. The pilot saves a proposed next action locally for comparison. Math Picnic uses the recommendation to choose a demonstration or an independent turn within five familiar topics. Help remains available. It never awards mastery or changes academic levels.

## Adding a game

Load js/core/practice-evidence.js after storage.js. Call Arcade.PracticeEvidence.record(player, game, skill, itemKey, correct, options) once per submitted academic answer, before the normal profile save. Never pass player text. Use a stable question key, a curriculum skill ID when genuinely equivalent, and a level that identifies comparable response formats. The options are level, help, retry and clock. Mark demonstrations and hints as help, even on misses. Mark second and subsequent submissions on the same challenge as retries. Ignore abandoned prompts and motor actions.

Only use a clock where the question is ready and the controls are available after narration. Pass the function returned by Arcade.PracticeEvidence.clock(). Call interrupt() on replay or interruption. A hidden page, lost focus, help, retries, players under five and times outside 250 ms to 60 seconds give no timing credit. Only eligible Slugger questions and Grade 3 math currently use timing. Munch skips library boards and boards rated at a different difficulty.

## Reading the data

The latest 400 submissions per profile live in learn.practice, included in ordinary profile saves and backups. Guest play is excluded. Each entry has a day, game, skill, level, item fingerprint, outcome, assistance and retry flags, optional milliseconds and a proposed next action on first tries. No prompts, typed responses or network telemetry are added. A fingerprint can collide and is not a secrecy mechanism.

Call Arcade.PracticeEvidence.report(player, skill, game, level) for the last 20 first tries in that group. The retry count covers retained rows. The time ratio compares the last five eligible correct times to the median of 8–15 earlier correct times. Speed can only upgrade a probe to a stretch. All thresholds are provisional. Compare subsequent first-try accuracy and later-day retention before changing live selection. Keep spelling production separate from word recognition and guided practice separate from mastery.
