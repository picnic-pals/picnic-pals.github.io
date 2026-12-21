# Picnic Pals game review

**Start with a single skill across two games.** For grades 1 and 2, use comparison stories. A child can know how to add and still misread “seven more than.” Give the child an opportunity to show which part they understand.

## A first Story sequence

1. At the existing Math Picnic stop, Jammy has five forks and seven more spoons than forks. Ask how many spoons. A wrong answer of seven suggests the child may have selected the difference. Show five matched pairs and the seven extra spoons. Let the child rebuild it.
2. At the next suitable Packer stop, put eight cups in the basket and ask the child to pack three more plates than cups. Change the numbers and objects while keeping the same relationship. Count the first submitted order. Ignore rearranging items.
3. On a later day, try the reverse in another order. “I packed 13 plates. That’s four more plates than cups. How many cups?” Track this separately. A correct answer of nine shows the child did more than look for “more” and add.
4. If the child struggles, return to paired objects. If successful, try a missing difference. Let the chosen character deliver the supplies to the next friend. Keep the map, bosses and return path. Skip extra menus and a separate placement quiz.

Track the unknown (larger amount, smaller amount or difference), quantities, first answer, help and return day. A new noun alone should not earn fresh evidence. Time begins after narration and only applies to comparable questions. Dragging, aiming, race speed, skipped audio and device rotation should never lower a learning level. Keep this a recommendation until a child succeeds independently on a fresh example on a later day.

## What changed in this branch

| Activity | Change | Next improvement |
| --- | --- | --- |
| [Spelling Basketball](games/hoops/hoops-core.js) | 160 → 267 words. The eight stage sizes are 32, 32, 32, 32, 32, 32, 33 and 42. All have short meaning clues and bundled word audio. Normal draws rotate across visits. A miss is eligible for independent recall the next day and again three days after successful recall. The hinted retry cannot clear it. | In a later game, check the meaning in a fresh sentence. After a child spells “hive,” let them choose where the bees live. Keep meaning, spelling and shooting separate. Add pictures for new concrete words, especially for sound-off play. |
| [Word Picnic](js/word-picnic.js) | Six → 24 one-letter changes. Four sets reuse six precisely timed starting words. Free Play continues from the last first attempt. The visual prompt still works muted. | Record more starting sounds and vowel patterns. A new target after a familiar blend does not test a new blend. Follow a successful sound change with a short sentence in Story. |

### Spelling review stress test

A single scheduled review per eight-word round left too many words waiting. The revised schedule allows up to three, at least two positions apart, after warm-ups and behind hinted retries. It never adds a turn.

We simulated 300 fictional learners per accuracy setting over 20 daily rounds. At a constant 75% chance of unassisted success, the mean number of words at least two days overdue after day 20 fell from 17.1 to 0.2. At 50% it fell from 32.2 to 9.4. The simulation assumed successful hinted retries and fixed accuracy across all difficulty levels. These figures describe the queue, not children's learning outcomes.

A remaining concern is advancement. In the revised 75% simulation, 249 of 300 profiles ended at stage eight. The shared five-of-six promotion rule can reward a good run. Before changing it across games, test learners whose accuracy drops as patterns get harder. Check a new word from the pattern on another day before labeling it secure.

## What to improve next

The rest of this review describes recommendations. The priority order reflects impact on early elementary learners, including children who need more time to read.

### First priority — teach the same skill across games

| Activity | Finding | Change and acceptance check |
| --- | --- | --- |
| [Math Picnic](js/make-ten.js) | The comparison generator has 22 number pairs and five noun pairs. Two-step practice has 18 tasks. The menu recommends sharing equally to everyone. | Use the current Story recommendation on the menu. Alternate the missing quantity and vary the operation order. A child who always adds after hearing “more” should receive a matched-pair demonstration. |
| [Picnic Packer](games/packer/packer-core.js) | Orders already support counts, words and changing a partially filled basket. | Use the basket for the comparison sequence above. Keep completed parts in place and highlight the mismatch. Test equivalent arrangements and a reload after the first submission. |
| [Chomp Champ](games/munch/munch.js) | One board offers multiple selections under the same rule. Movement and searching take time. | Use a fresh board to confirm the rule. A six-cell sweep should not count as six independent examples. For a mistaken selection, briefly show why that cell fails the rule. |
| [Snack Slugger](games/baseball/rules.js) | Above age five, a correct answer can still produce an out. The odds depend partly on response time. The game records the correct answer, but the child sees an out. | In learning rounds, guarantee at least a single on correct answers. Vary hit distance for excitement. Check a slow correct answer and a fast one for equal academic credit and positive feedback. |
| [Picnic Pass](games/football/practice.js) | A shared provider alternates subjects and accepts only questions that fit its play cards. A fallback can change the practice focus. | Keep a Story drive on one skill. Choose a shorter equivalent question if a prompt does not fit. Check that a missed throw or unsupported question cannot lower the skill estimate. |
| [Flash Cards](games/flashcards/flashcards-core.js) | Spaced boxes already bring back weak facts. A fast first correct answer can start a fact in box three. | Confirm with a related fact in another game. After 8 + 5, offer 13 − 5 on another day. A fast guess should not retire both facts. |
| [Grade 3 Trails](js/third/path.js) | Generating all 30 units found 3–7 distinct prompts in each of nine reading units. Compare stories and pictures has three. Poetry and plays and Quadrilateral families have four each. Three independent examples can already open review. | Expand those three units first. Reserve unseen texts and diagrams for delayed checks. Start with 12 independent examples per thin unit, including at least three held back for review. Count unique passages as well as unique questions. |

### Second priority — make the challenge fit the child

| Activity | Finding | Change and acceptance check |
| --- | --- | --- |
| [Bubble Pop](js/core/bubble-core.js) | One muted rhyme screen showed three “hat” bubbles for “cat.” The game tracks pops and can advance after a fast streak. | Deal distinct rhymes before repeating. Measure the first decision per prompt. After two strong rounds, add one bubble **or** increase speed slightly. Undo that step after repeated misses. Keep a calm option and never speed up toddler play. |
| [Lemonade Stand](js/core/stand-core.js) | Tickets, ingredients and payment combine several skills. Five quick first-time successes can trigger local advancement. | Distinguish a missed “no” from a counting error or a payment error. Highlight only the troublesome part. Let speed unlock optional rush play, then verify the underlying skill on a fresh ticket another day. |
| [Food Fight](games/foodfight/foodfight-core.js) | A card can require arithmetic before comparing more, less or a tie. A wrong side alone cannot tell us which step failed. | On a miss, reveal the two values and let the child compare again. Use near pairs such as 49 and 51. Revisit calculation and comparison separately. |
| [Moon Picnic](games/moon/moon-core.js) | Picture recognition, planet facts and story comprehension share the fuel loop. The reader track starts at level three at age seven. | Use a familiar fact to introduce a term such as “orbit,” then ask for its meaning in a different passage. Check comprehension independently of planet recall. Keep the existing least-recently-seen selection. |
| [Snack Racers](games/racers/racers-core.js) | Ten questions earn boosts. The generated types include counting, addition, subtraction and missing numbers. | Turn the distance to the next marker into the missing amount. After a miss, show the distance as two jumps. Test equal academic outcomes for children who finish in different places. |
| [Pancake Stack Race](games/pancake/pancake-core.js) | The game already supports building totals, two representations and changing by ten. | Animate a trade of ten singles for one stack. Accept equivalent totals when the order allows them. Verify that 34 stays 34 through a trade and that a spill has no academic penalty. |
| [Bake Shop Clock](games/bakeshop/bakeshop-core.js) | It combines reading and setting clocks and already requires later-day evidence for the harder levels. | Add pickup times measured from a starting clock. Begin with 3:15 plus 15 minutes, then cross the hour. Verify that a minute-hand slip gets a useful cue before repeating a whole lesson. |
| [Grow-a-Pal Garden](games/garden/garden-core.js) | The garden selects math and reading questions by age and progress. They can feel separate from planting. | Let the question cause a visible change. Ask how many sprouts are missing from a row, or use “before” and “after” to order watering steps. A wrong answer should leave the plant safe. |
| [Fix-It Shop](games/fixit/fixit-core.js) | Older children diagnose damage, then pick a tool among similar choices. | Teach tool verbs in context. Contrast “tighten” with “tap,” then try another object with a loose screw. Record finding the damage separately from choosing a tool. |

### Keep creative play and reading low pressure

| Activity | Finding | Change and acceptance check |
| --- | --- | --- |
| [Picnic Spot](games/room/room.js) | The room saves layouts, friends and purchases. | Let the selected friend bring back one prop from a completed island and offer a short memory when tapped. Visiting and decorating should remain optional. Check that old layouts survive. |
| [Friend Storybook](js/friend-storybook.js) | Read-aloud uses device speech with highlighting. Its voice can differ from the lesson clips. | Record recurring lines in a consistent adult voice. Offer replay on a tricky word, then reuse it in a later scene. Turning the page must stop the previous audio. Keep self-reading available. |
| [Paint Party](games/color/color.js) | Fill, brush, stickers and a saved gallery already support open-ended play. | Offer optional challenges such as “put a berry between the cups.” Keep free drawing one tap away. Verify that leaving and reopening a drawing preserves the artwork without scoring it. |
| [Tiny Picnic](games/tiny/tiny.js) | Six spoken prompts and large pictures allow safe exploration. Other taps name the chosen object. | Add a matching picture cue when muted and vary the picture for the same noun. Keep unlimited tries, no timer and no inference about school readiness. |

## Release checks and division of work

- **Learning work** — Validate the comparison sequence with fictional profiles for independent success, repeated mistakes, assisted recovery, a later-day return and a reload. Check that the parent view distinguishes what the child did alone. Reconcile with [the separate adaptive practice PR](https://github.com/picnic-pals/picnic-pals.github.io/pull/37) before release.
- **Grok gameplay work** — Start with Bubble Pop variety and optional pacing, then the ticket feedback in Lemonade Stand and comparison feedback in Food Fight. Keep shared scoring and save changes separate for review.
- **Device work** — In mobile Chromium, Moon Picnic and Garden requested landscape. Food Fight and Packer requested portrait in landscape testing. A desktop browser narrowed to portrait could instead crop the Moon launch and show a tiny garden. Check the shared orientation logic against usable screen space. A child should always be able to start or leave a Story stop.

## Scope of evidence

Reviewed the game code against develop at `1584c56`. Opened all 18 game pages at 390 × 844 with fictional profiles in Chromium and checked the Free Play inventory. Rechecked the orientation-sensitive screens in mobile emulation and landscape. Checked the spelling card at six phone and tablet sizes, including 320 × 568 and 740 × 360. Verified touch, keyboard, missed-shot integrity and saved progress in Basketball. Decoded 284 distinct word clips used by the two word activities. The landing checks do not establish that every level is playable. Physical iPad Safari, listening quality, screen readers and learning outcomes with children still need validation.
