# Practice evidence pilot

The current ladder and game controllers still choose every question. The pilot saves a proposed next action locally for comparison. Math Picnic uses the recommendation to choose a demonstration or an independent turn within five familiar topics. Help remains available. It never awards mastery or changes academic levels.

## Adding a game

Load js/core/practice-evidence.js after storage.js. Call Arcade.PracticeEvidence.record(player, game, skill, itemKey, correct, options) once per submitted academic answer, before the normal profile save. Never pass player text. Use a stable question key, a curriculum skill ID when genuinely equivalent, and a level that identifies comparable response formats. The options are level, help, retry and clock. Mark demonstrations and hints as help, even on misses. Mark second and subsequent submissions on the same challenge as retries. Ignore abandoned prompts and motor actions.

Only use a clock where the question is ready and the controls are available after narration. Pass the function returned by Arcade.PracticeEvidence.clock(). Call interrupt() on replay or interruption. A hidden page, lost focus, help, retries, players under five and times outside 250 ms to 60 seconds give no timing credit. Eligible Slugger, Picnic Pass and Grade 3 questions use timing. Munch skips library boards and boards rated at a different difficulty.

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

## Cross-game practice

The ladder chooses the skill and level first. Within that choice, PracticeEvidence.planner can reorder compatible questions from Chomp Champ, Snack Slugger, Picnic Pass, Bubble Pop, Lemonade Stand, Basketball Spelling, Math Picnic and Story word clues. Each activity keeps its own eligible content, retries and scheduled reviews. Free Play word decks keep their normal sequence.

A linked first attempt adds an optional topic and item fingerprint to the existing local record. The planner reads up to 60 linked first attempts in the subject from today and the preceding 14 days. It prefers to avoid the last three such items today. After that gap or a new day, an independent miss in another activity can put an item ahead of fresh candidates. A retry or assisted answer cannot clear it. An eligible alternative may not always be available. Older saves work without a migration. Guests, ages two and three, classic mode and disabled subjects skip this selection.

Addition in either order shares a key. Subtraction keeps the order, and missing parts have their own keys. Matching an equation in Chomp Champ cannot clear an unsolved calculation. Recognizing a word, supplying a missing letter and spelling a whole word are tracked separately. Bubble Pop contributes one result on a completed spelling or its first miss. A clue replay flags assistance. Gameplay points, shot outcomes and response times from other formats do not contribute to the ranking.

Two distinct consecutive independent misses in a compatible topic can open the corresponding Math Picnic lesson with a model. Story keeps the planned topic and follows a model with a different independent example. Three different independent successes in the latest four eligible tries, with the last correct, can open a new Free Play topic unaided with Help me available. These are provisional teaching choices. They do not confer mastery. Test changes with tests/cross-game.cjs and the full browser suite.

### Arithmetic follow-ups

Within an eligible slot, a miss or a model in another game can bring forward an unseen example. After an independent success, another game can check a related example on a later day. A scheduled exact review still has priority. These preferences never change the assigned level. The first attempt records a strategy tag alongside the existing local item fingerprint. Reversing a sum or product reuses that fingerprint.

Addition, subtraction and missing addends distinguish number range and crossing a ten. Composing a teen number from ten and ones stays separate. Multiplication uses a shared times table, with multiplication by one treated separately. The Grade 3 fact-family deck contributes product questions only. It keeps its own order and assessment rules. Built-in Picnic Pass cards from Grades 1–3 contribute arithmetic practice without a second curriculum score or a reaction-time measurement.

The family summary needs two different independent examples of a compatible strategy before reporting use in another game or on a later day. Earlier saves without strategy tags still support exact-item rotation. Guided answers, retries and previously modeled facts cannot establish the new evidence.

### Later checks after a missed comparison or reading question

Story uses the existing 14-day window of first attempts. A miss schedules a check on the next visit at least one calendar day later. Independent checks move the next interval to two days, then four. A late visit shifts the next interval forward. A new miss restarts the interval. No extra level, tap, or game switch is required.

Within that window, same-day recovery cannot open two-step comparison problems or move a reader out of the first passage bank for the first time. An independent later check clears that particular hold. All ordinary readiness checks still apply. A comparison needs new numbers and a different scene when both records contain fingerprints. Old records use the item key. A reading check needs another passage at the same level with the same question type and a different answer. A retry, narrated reading answer, or same-day replay of a supported example cannot serve as that check.

The oldest eligible review comes first. At equal due dates a task from another game is preferred when the destination is known. A due attempt uses the scheduled slot even when it needs help. Ordinary questions can still provide independent evidence. Family notes describe the most recent unresolved miss or later check for the displayed task. They do not confer mastery. Review state is derived from each profile's existing bounded history and expires with it.

### Later checks in games and Story

The same 1, 3 and 7 day schedule now offers fresh arithmetic facts in the shared planner, spelling patterns in Hoops, Grade 3 fraction pairs in Food Fight and grade-specific vocabulary and sentence contexts on Story trails. Each uses recent first attempts for the current player. A delayed check changes selection within eligible material. It grants no mastery, rewards or grade changes. A pending vocabulary check holds the next increase for that deck. Guided models, current spelling stage and game-specific retries retain priority.

Arithmetic keeps the operation, number range and regrouping strategy together. Commuted operands share a fingerprint. Hoops requires a diagnosed spelling pattern within the same stage. Stages without pattern data keep their existing word review. Fraction comparisons use a sorted pair fingerprint independent of side, rule and illustration. Older rows without these fields do not establish a new check. A practice summary can therefore show a later independent solve for one skill while another still needs a check.

### Story puzzle audit and routing

The Grade 1–3 side trails contain 516 cards across 12 decks. Each grade has 36 measurement and 40 vocabulary cards. Geometry has 48, 36 and 36 by grade. Reasoning has 48, 72 and 48. The 144 Word Hunt sentences are separate. Counts describe authored tasks, not unique strategies or independent mastery.

* The original geometry order put 30, 28 and 26 shape questions before the first equal-share card. All three vocabulary decks put 29 word-meaning cards before opposites. Both strands now appear within the first three cards of a normal rotation. Immediate coaching, delayed review and applied openings can change that order. Saved indices and recorded prompts remain stable. One duplicated five-inch model now measures nine inches.
* At automatic placement, strong recent math work can lead into a Grade 1 or 2 side-count problem on the first geometry visit. This changes the example within the assigned grade. A guide or family grade setting keeps the usual opening.
* First attempts record a short strategy code for authored puzzles. A day-later check matches strategy and grade. For example, identifying shape properties cannot clear a missed equal-share check. Old rows can be matched in Story using both the saved index and the card fingerprint. Side trails with a due check move up and the boss can use a fresh example in an existing puzzle round. These checks do not award mastery or unlock content.
* Parent practice separates the strategies and gives selected home activities. Grade 1 equal shares now has 18 cards, including 12 diagrams. Grade 2 now has 16 smaller-group, eight larger-group and eight difference questions mixed with 40 two-step problems. Test whether children choose a suggested trail and solve a new example independently on another day before treating the routing as effective.
