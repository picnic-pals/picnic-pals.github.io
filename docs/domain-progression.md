# Story difficulty and review

Story uses the existing reading and math ladders for Chomp Champ and Snack Slugger. Each estimates success with its own rating, item difficulty and guessing allowance. The same success target can correspond to very different skills. These estimates have not been calibrated against classroom outcomes.

## What transfers

The domain view reads the child's local first attempts. It groups skills by content, such as place value, phonics or vocabulary. Immediate Story decisions use the last 14 calendar days. The parent summary and delayed puzzle reviews use up to six weeks. Rotation and the last played puzzle level can outlast these windows. It uses existing grade tags where possible. A grade tag describes the content and cannot establish a child's grade. Spelling stages have approximate instructional bands. The automated audit checks the curriculum registry for missing domains and bands, including reserved entries.

| Evidence | Effect |
| --- | --- |
| Two recent misses or assisted examples in the last three | Raise the target success rate by up to four percentage points for nearby Story work in the same domain |
| At least four different independent successes, at least 80% correct and the last two independent and correct | Lower the target by up to two points for a small challenge |
| Continued success on another date or a comparable same-game fluency signal | Allow up to four points of challenge within existing ladder limits |
| Three different recent independent comparison problems | Keep eligible math stops at least at the related arithmetic step, subject to help and placement guards |
| Slower answers or missed shots | No domain penalty |

No new mastery, placement or star records are created by the domain view. Already scheduled recall and guided teaching take precedence. The parent view summarizes first encounters per item, level and date. Its recommendations span levels and are separate from skill mastery.

At the end of Chomp Champ and Snack Slugger, a qualifying set can advance the shared ladder by one step. It requires four distinct independent successes and at least 80% accuracy in the last 12 distinct first encounters of the set. A single late miss carries the same weight as an early miss. Two recent difficulties or guided practice still block advancement. The ordinary rating must also support the move. Map previews, reloading a previous set, and earning game rewards cannot trigger it. A mixed Grade 2 stop without an unlocked question deck uses a nearby place-value skill.

## Local learning history

The detailed log holds 400 events. A separate rolling history keeps up to 12 older first attempts per skill and level, with 20 shared across comparison questions. It stores item fingerprints, outcomes and sequencing metadata. Resets clear both histories. An update can preserve existing records but cannot reconstruct discarded attempts.

New arcade mastery requires 10 independent attempts at the final level, at least 85% accuracy and six distinct correct items, plus the existing rating threshold and a successful later-day check on a different item from the previous final-level attempt. Already earned mastery is preserved. Advancement in Story does not itself award mastery.

## Picnic Puzzle

On the regular path for grades 1–3, the third stops of Worlds 3 through 7 offer geometry, vocabulary, measurement, math reasoning and geometry again. Each uses the existing five-answer basket interaction. Other players keep their original stops. The oldest eligible due topic can supply one opening review at a later puzzle stop, including vocabulary. Disabled subjects, a due primary topic and guided support take precedence. A correct retry can finish the puzzle while the original miss remains visible in practice history.

New strands use the selected subject level or an age estimate. Related struggles can start a set with help. A harder deck needs varied independent answers and a new example on another day. A first check becomes due after one day and later checks after seven. Reviews require a suitable play opportunity. Puzzle responses use the existing bounded practice log. The narration reads the prompt, so vocabulary measures word meaning and does not certify independent decoding.

## References and limits

The [Illinois curriculum review](illinois-k5.md) covers the original scope. New cards carry standards references. [Illustrative Mathematics Grade 1](https://im.kendallhunt.com/k5/teachers/grade-1/course-guide/scope-and-sequence.html) and [Grade 2](https://im.kendallhunt.com/k5/teachers/grade-2/course-guide/scope-and-sequence.html) inform the sequence. [Khan Academy Kids](https://khankids.zendesk.com/hc/en-us/articles/360048828572-Learn-more-about-the-Learning-Path) and [i-Ready](https://www.curriculumassociates.com/programs/i-ready-learning/personalized-instruction) describe adapting instruction by topic. Picnic Pals uses its own heuristics and does not access school records.

Run tests/domains.cjs with the local test server. It walks all Story stop configurations for three fictional profiles, checks the registered skill bands, exercises delayed practice, and plays a measurement stop through reload. It does not play every possible board, validate every distractor pedagogically or establish effectiveness with students.
