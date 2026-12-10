/* Blob Arcade — Sight Words data (stub for the upcoming Sight Words game).
   Standard Dolch lists: Pre-Primer (40 words) and Primer (52 words). */
(function (A) {
  'use strict';
  var PREPRIMER = ['a', 'and', 'away', 'big', 'blue', 'can', 'come', 'down', 'find', 'for', 'funny', 'go', 'help', 'here', 'I', 'in', 'is', 'it', 'jump', 'little',
    'look', 'make', 'me', 'my', 'not', 'one', 'play', 'red', 'run', 'said', 'see', 'the', 'three', 'to', 'two', 'up', 'we', 'where', 'yellow', 'you'];
  var PRIMER = ['all', 'am', 'are', 'at', 'ate', 'be', 'black', 'brown', 'but', 'came', 'did', 'do', 'eat', 'four', 'get', 'good', 'have', 'he', 'into', 'like',
    'must', 'new', 'no', 'now', 'on', 'our', 'out', 'please', 'pretty', 'ran', 'ride', 'saw', 'say', 'she', 'so', 'soon', 'that', 'there', 'they', 'this',
    'too', 'under', 'want', 'was', 'well', 'went', 'what', 'white', 'who', 'will', 'with', 'yes'];
  function id(w) { return 'word_' + String(w).toLowerCase().replace(/[^a-z]/g, ''); }

  /* quality1 C2: a mute fallback for "listen and find the word". When the device can't speak,
     a sight-word ask becomes a fill-in sentence. Each entry: [word, sentence, words that do NOT fit].
     The "bad" words were picked so they cannot complete the sentence (wrong word class), so the
     sentence has exactly one right answer among the choices shown. Checked by tools/content-lint.js.
     munch-fixes-1209: audited every sentence; distractors that also fit (near-synonyms like good / fine / worse, other
     pronouns, prepositions or verbs of the same kind) were swapped for clearly wrong words, and "A bug can have ___ legs."
     (spiders and millipedes) became "An ant has ___ legs." Each sentence has exactly one right tile. */
  var CLOZE = [
    ['go', 'Can we ___ to the park?', ['yellow', 'three', 'the', 'my', 'funny']],
    ['see', 'I can ___ the moon in the sky.', ['yellow', 'three', 'the', 'you', 'and']],
    ['the', 'Look at ___ big sun!', ['jump', 'is', 'and', 'said', 'go']],
    ['and', 'I like cats ___ dogs.', ['the', 'red', 'my', 'run', 'we']],
    ['is', 'The sun ___ hot.', ['go', 'the', 'my', 'run', 'three']],
    ['can', 'Birds ___ fly.', ['the', 'yellow', 'my', 'is', 'three']],
    ['run', 'Dogs like to ___ fast.', ['the', 'yellow', 'my', 'is', 'three']],
    ['jump', 'Frogs ___ up high.', ['the', 'yellow', 'my', 'and', 'three']],
    ['play', 'Let\u2019s ___ a game.', ['the', 'yellow', 'my', 'is', 'three']],
    ['help', 'Can you ___ me?', ['the', 'yellow', 'my', 'three', 'and']],
    ['find', 'Did you ___ my hat?', ['the', 'yellow', 'three', 'and', 'is']],
    ['come', 'Please ___ here.', ['the', 'yellow', 'my', 'three', 'and']],
    ['said', '\u201cHi!\u201d ___ the cat.', ['the', 'yellow', 'my', 'three', 'go']],
    ['you', 'Thank ___!', ['the', 'yellow', 'my', 'go', 'is']],
    ['my', 'This is ___ dog.', ['go', 'is', 'and', 'said', 'jump']],
    ['we', 'Mom and I said, \u201c___ can do it!\u201d', ['the', 'yellow', 'my', 'go', 'said']],
    ['me', 'Come with ___.', ['the', 'yellow', 'three', 'go', 'and']],
    ['to', 'I want ___ go home.', ['the', 'yellow', 'my', 'is', 'and']],
    ['up', 'The balloon went ___ in the sky.', ['the', 'yellow', 'my', 'is', 'said']],
    ['down', 'Sit ___ on the rug.', ['the', 'yellow', 'my', 'is', 'said']],
    ['here', 'Come over ___.', ['the', 'yellow', 'my', 'is', 'said']],
    ['where', '___ is my cat?', ['the', 'yellow', 'go', 'said', 'and']],
    ['one', 'A cat has ___ tail.', ['go', 'is', 'and', 'said', 'jump']],
    ['two', 'I have ___ hands.', ['go', 'is', 'and', 'said', 'jump']],
    ['three', 'A triangle has ___ sides.', ['go', 'is', 'and', 'said', 'jump']],
    ['red', 'A fire truck is ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['blue', 'The sky is ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['yellow', 'A banana is ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['big', 'An elephant is very ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['little', 'A baby mouse is very ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['not', 'A fish can ___ walk.', ['the', 'yellow', 'my', 'and', 'three']],
    ['for', 'This gift is ___ you.', ['the', 'yellow', 'go', 'jump', 'three']],
    ['make', 'Let\u2019s ___ a cake.', ['the', 'yellow', 'my', 'is', 'three']],
    ['away', 'The bird flew ___.', ['the', 'my', 'is', 'said', 'and']],
    ['look', '___ at the stars!', ['the', 'my', 'is', 'said', 'three']],
    ['funny', 'The clown is ___.', ['go', 'and', 'said', 'jump', 'the']],
    ['it', 'I like ___!', ['the', 'and', 'said', 'is', 'my']],
    ['are', 'We ___ friends.', ['the', 'yellow', 'go', 'said', 'under']],
    ['was', 'The cake ___ good.', ['the', 'they', 'go', 'under', 'she']],
    ['she', 'Mom said ___ is happy.', ['the', 'under', 'went', 'ran', 'into']],
    ['have', 'I ___ a pet dog.', ['the', 'under', 'into', 'they', 'she']],
    ['like', 'Do you ___ pizza?', ['the', 'under', 'into', 'they', 'she']],
    ['what', '___ is your name?', ['the', 'under', 'into', 'did', 'ran']],
    ['there', 'Put the box over ___.', ['the', 'she', 'ran', 'into', 'did']],
    ['under', 'The cat hid ___ the bed.', ['she', 'ran', 'they', 'did', 'was']],
    ['into', 'The frog jumped ___ the pond.', ['she', 'they', 'did', 'was', 'have']],
    ['good', 'This pie is so ___!', ['she', 'they', 'into', 'under', 'did']],
    ['please', 'Can I have some milk, ___?', ['she', 'they', 'into', 'under', 'ran']],
    ['went', 'Yesterday we ___ to the zoo.', ['she', 'they', 'into', 'under', 'our']],
    ['white', 'Snow is ___.', ['she', 'they', 'into', 'did', 'went']],
    ['eat', 'Cows ___ grass.', ['she', 'they', 'into', 'under', 'our']],
    ['four', 'A dog has ___ legs.', ['she', 'they', 'into', 'did', 'went']],
    ['with', 'Come and play ___ me.', ['she', 'they', 'did', 'went', 'our']],
    ['who', '___ is at the door?', ['into', 'did', 'our', 'under', 'went']],
    ['ride', 'I can ___ my bike.', ['she', 'they', 'into', 'under', 'our']],
    // 1st-grade Dolch
    ['again', 'Can you read it ___?', ['of', 'her', 'them', 'from', 'an']],
    ['could', 'I ___ not find my sock.', ['of', 'her', 'them', 'from', 'an']],
    ['from', 'This card is ___ my dad.', ['could', 'were', 'them', 'walk', 'has']],
    ['had', 'Yesterday I ___ a cold.', ['of', 'them', 'were', 'an', 'from']],
    ['her', 'The girl lost ___ hat.', ['of', 'were', 'could', 'has', 'walk']],
    ['how', '___ old are you?', ['of', 'were', 'them', 'an', 'has']],
    ['of', 'I want a cup ___ milk.', ['were', 'them', 'could', 'has', 'her']],
    ['open', 'Please ___ the door.', ['of', 'were', 'could', 'has', 'an']],
    ['them', 'I fed the ducks and waved at ___.', ['of', 'were', 'could', 'has', 'an']],
    ['were', 'We ___ at the beach.', ['of', 'them', 'an', 'has', 'from']],
    ['walk', 'I like to ___ my dog.', ['of', 'were', 'them', 'an', 'her']],
    ['thank', '___ you for the gift!', ['of', 'were', 'them', 'an', 'has']],
    ['when', 'Wake me up ___ it is time.', ['of', 'were', 'them', 'an', 'has']],
    ['every', 'I brush my teeth ___ day.', ['of', 'were', 'them', 'has', 'could']],
    ['fly', 'Birds can ___.', ['of', 'were', 'them', 'an', 'her']],
    // 2nd-grade Dolch
    ['always', 'I ___ brush my teeth at night.', ['green', 'five', 'those', 'upon', 'its']],
    ['because', 'I wore a coat ___ it was cold.', ['green', 'five', 'those', 'its', 'sing']],
    ['before', 'Wash your hands ___ you eat.', ['green', 'five', 'its', 'sing', 'those']],
    ['cold', 'Ice cream is ___.', ['sing', 'upon', 'those', 'which', 'write']],
    ['first', 'A is the ___ letter of the alphabet.', ['sing', 'upon', 'those', 'write', 'wash']],
    ['green', 'Grass is ___.', ['sing', 'upon', 'those', 'which', 'write']],
    ['their', 'The kids ate ___ lunch.', ['sing', 'upon', 'which', 'write', 'wash']],
    ['which', '___ way is the park?', ['sing', 'upon', 'those', 'write', 'five']],
    ['why', '___ is the sky blue?', ['sing', 'upon', 'those', 'write', 'green']],
    ['write', 'Can you ___ your name?', ['upon', 'those', 'green', 'five', 'its']],
    ['sleep', 'At night I go to ___.', ['upon', 'those', 'green', 'its', 'which']],
    ['five', 'I have ___ fingers on one hand.', ['sing', 'upon', 'write', 'wash', 'which']],
    ['found', 'I ___ my lost shoe!', ['upon', 'those', 'green', 'its', 'which']],
    ['very', 'The bear is ___ big.', ['sing', 'upon', 'those', 'write', 'which']],
    ['would', '___ you like some juice?', ['sing', 'upon', 'those', 'green', 'its']],
    ['pull', 'Push or ___ the wagon.', ['upon', 'those', 'green', 'its', 'which']],
    // 3rd-grade Dolch
    ['carry', 'Can you help me ___ this heavy box?', ['eight', 'warm', 'together', 'today', 'small']],
    ['laugh', 'Funny jokes make me ___.', ['eight', 'warm', 'together', 'today', 'myself']],
    ['eight', 'A spider has ___ legs.', ['laugh', 'carry', 'together', 'today', 'myself']],
    ['warm', 'A blanket keeps you ___.', ['laugh', 'carry', 'eight', 'today', 'myself']],
    ['together', 'We built the fort ___.', ['eight', 'carry', 'laugh', 'small', 'if']],
    ['today', '___ is my birthday!', ['eight', 'carry', 'laugh', 'small', 'if']],
    ['never', 'Fish ___ walk on land.', ['eight', 'carry', 'laugh', 'small', 'warm']],
    ['grow', 'Plants need water to ___.', ['eight', 'small', 'myself', 'if', 'together']],
    ['drink', 'I ___ milk with lunch.', ['eight', 'small', 'myself', 'if', 'together']],
    ['light', 'Turn on the ___. It is dark.', ['eight', 'carry', 'laugh', 'myself', 'if']],
    ['myself', 'I made my bed all by ___.', ['eight', 'carry', 'laugh', 'warm', 'if']],
    ['bring', 'Please ___ your book to school.', ['eight', 'small', 'myself', 'if', 'together']],
    // q1120: a visual sentence for every remaining pre-primer / primer word (sound is optional)
    ['a', 'I see ___ big red bus.', ['I', 'in', 'and', 'you', 'go']],
    ['I', '___ like to play outside.', ['a', 'in', 'the', 'is', 'up']],
    ['in', 'The milk is ___ the cup.', ['a', 'I', 'go', 'see', 'and']],
    ['all', 'We ate ___ of the berries.', ['am', 'at', 'but', 'so', 'yes']],
    ['am', 'I ___ ready for a snack.', ['all', 'at', 'be', 'do', 'the']],
    ['at', 'Meet me ___ the park.', ['am', 'all', 'so', 'she', 'yes']],
    ['ate', 'The duck ___ a slice of bread.', ['she', 'under', 'yes', 'our', 'into']],
    ['be', 'I want to ___ kind.', ['do', 'am', 'he', 'so', 'yes']],
    ['black', 'The night sky looks ___.', ['under', 'into', 'ran', 'yes', 'said']],
    ['brown', 'A pretzel can be ___.', ['under', 'into', 'ran', 'yes', 'said']],
    ['but', 'I like grapes, ___ not olives.', ['ran', 'she', 'into', 'yes', 'came']],
    ['came', 'A friend ___ over to play.', ['under', 'into', 'yes', 'she', 'our']],
    ['did', '___ you wash your hands?', ['under', 'into', 'yes', 'our', 'ran']],
    ['do', 'What ___ you want to play?', ['under', 'into', 'yes', 'our', 'ran']],
    ['get', 'Please ___ your coat.', ['under', 'into', 'yes', 'our', 'she']],
    ['he', '___ likes to ride bikes.', ['under', 'into', 'yes', 'our', 'ran']],
    ['must', 'We ___ wear helmets on bikes.', ['under', 'into', 'yes', 'our', 'she']],
    ['new', 'This is my ___ hat.', ['under', 'into', 'ran', 'she', 'did']],
    ['no', 'Please say yes or ___.', ['under', 'into', 'ran', 'she', 'our']],
    ['now', 'We can play ___.', ['ran', 'she', 'our', 'did', 'came']],
    ['on', 'The cup is ___ the table.', ['ran', 'she', 'our', 'did', 'yes']],
    ['our', 'This is ___ picnic blanket.', ['out', 'ran', 'she', 'did', 'came']],
    ['out', 'Please come ___ and play.', ['our', 'she', 'did', 'came', 'yes']],
    ['pretty', 'What a ___ flower!', ['ran', 'she', 'did', 'came', 'into']],
    ['ran', 'The dog ___ after the ball.', ['she', 'our', 'into', 'yes', 'pretty']],
    ['saw', 'I ___ a bird in the tree.', ['she', 'our', 'into', 'yes', 'pretty']],
    ['say', 'What did you ___?', ['she', 'our', 'into', 'yes', 'pretty']],
    ['so', 'I was tired, ___ I sat down.', ['she', 'our', 'into', 'ran', 'pretty']],
    ['soon', 'Dinner will be ready ___.', ['she', 'our', 'into', 'ran', 'pretty']],
    ['that', 'I like ___ red apple.', ['they', 'she', 'into', 'ran', 'yes']],
    ['they', '___ went to the park.', ['into', 'our', 'yes', 'pretty', 'under']],
    ['this', '___ is my favorite book.', ['they', 'into', 'ran', 'yes', 'under']],
    ['too', 'Can I come ___?', ['she', 'our', 'ran', 'pretty', 'did']],
    ['want', 'I ___ a banana, please.', ['she', 'our', 'into', 'pretty', 'under']],
    ['well', 'You did that very ___.', ['will', 'yes', 'so', 'now', 'all']],
    ['will', 'I ___ help you pack.', ['she', 'our', 'into', 'pretty', 'under']],
    ['yes', 'Please say ___ or no.', ['she', 'our', 'into', 'under', 'ran']],
    // first-grade Dolch (sight2 L1)
    ['after', 'We play ___ we eat lunch.', ['an', 'his', 'him', 'any', 'give']],
    ['an', 'I ate ___ apple.', ['him', 'put', 'give', 'just', 'over']],
    ['any', 'Do you want ___ grapes?', ['him', 'put', 'give', 'over', 'ask']],
    ['as', 'I sang ___ I walked home.', ['an', 'him', 'put', 'give', 'his']],
    ['ask', 'Please ___ for a napkin.', ['an', 'his', 'him', 'any', 'over']],
    ['by', 'Sit ___ the window.', ['him', 'his', 'an', 'put', 'give']],
    ['give', 'Please ___ me a spoon.', ['him', 'his', 'an', 'any', 'over']],
    ['going', 'We are ___ to the park.', ['him', 'his', 'an', 'any', 'give']],
    ['has', 'She ___ a red hat.', ['him', 'an', 'any', 'over', 'his']],
    ['him', 'I gave the book to ___.', ['an', 'any', 'put', 'give', 'over']],
    ['his', 'That is ___ backpack.', ['him', 'an', 'any', 'put', 'give']],
    ['just', 'I ___ washed my hands.', ['him', 'his', 'an', 'any', 'give']],
    ['know', 'I ___ how to hop.', ['him', 'his', 'an', 'any', 'over']],
    ['let', 'Please ___ me help.', ['him', 'his', 'an', 'any', 'over']],
    ['live', 'We ___ on this street.', ['him', 'his', 'an', 'any', 'over']],
    ['may', 'You ___ have a cookie.', ['him', 'his', 'an', 'any', 'over']],
    ['old', 'This is an ___ book.', ['him', 'his', 'any', 'put', 'give']],
    ['once', 'I was a baby ___.', ['him', 'his', 'an', 'any', 'give']],
    ['over', 'The bird flew ___ the tree.', ['him', 'his', 'an', 'any', 'give']],
    ['put', '___ the cup on the table.', ['him', 'his', 'an', 'any', 'over']],
    ['round', 'A ball is ___.', ['him', 'an', 'any', 'give', 'put']],
    ['some', 'Would you like ___ berries?', ['him', 'put', 'give', 'over', 'ask']],
    ['stop', 'Please ___ at the corner.', ['him', 'his', 'an', 'any', 'over']],
    ['take', '___ a napkin, please.', ['him', 'his', 'an', 'any', 'over']],
    ['then', 'We packed, and ___ we left.', ['him', 'his', 'an', 'any', 'give']],
    ['think', 'I ___ it will rain.', ['him', 'his', 'an', 'any', 'over']],
    // Dolch 2nd grade (sight3 L0)
    ['around', 'We walked ___ the lake.', ['green', 'five', 'its', 'sing', 'your']],
    ['been', 'I have ___ to the zoo.', ['green', 'five', 'its', 'sing', 'upon']],
    ['best', 'This is my ___ drawing.', ['upon', 'sing', 'its', 'which', 'those']],
    ['both', '___ of us like peaches.', ['upon', 'sing', 'its', 'green', 'why']],
    ['buy', 'We will ___ milk at the store.', ['upon', 'those', 'green', 'its', 'five']],
    ['call', 'Please ___ me later.', ['upon', 'those', 'green', 'its', 'five']],
    ['does', '___ this key fit?', ['upon', 'those', 'green', 'five', 'sing']],
    ["don't", 'Please ___ run in the hall.', ['upon', 'those', 'green', 'five', 'its']],
    ['fast', 'The cheetah is very ___.', ['upon', 'those', 'sing', 'its', 'which']],
    ['gave', 'She ___ me a sticker.', ['upon', 'those', 'green', 'five', 'its']],
    ['goes', 'The bus ___ down the street.', ['upon', 'those', 'green', 'five', 'its']],
    ['its', 'The dog wagged ___ tail.', ['upon', 'sing', 'why', 'which', 'write']],
    ['made', 'We ___ a sandwich.', ['upon', 'those', 'green', 'five', 'its']],
    ['many', 'How ___ apples are left?', ['upon', 'sing', 'its', 'write', 'wish']],
    ['off', 'Please take your coat ___.', ['those', 'green', 'five', 'its', 'sing']],
    ['or', 'Do you want juice ___ water?', ['upon', 'those', 'green', 'five', 'sing']],
    ['read', 'I like to ___ a book.', ['upon', 'those', 'green', 'five', 'its']],
    ['right', 'Turn ___ at the corner.', ['upon', 'those', 'five', 'its', 'sing']],
    ['sing', 'We like to ___ together.', ['upon', 'those', 'green', 'five', 'its']],
    ['sit', 'Please ___ in your chair.', ['upon', 'those', 'green', 'five', 'its']],
    ['tell', 'Please ___ me a story.', ['upon', 'those', 'green', 'five', 'its']],
    ['these', '___ shoes are mine.', ['upon', 'sing', 'why', 'write', 'its']],
    ['those', '___ birds are flying south.', ['upon', 'sing', 'why', 'write', 'its']],
    ['upon', 'Once ___ a time…', ['those', 'green', 'five', 'sing', 'its']],
    ['us', 'Come with ___.', ['upon', 'sing', 'its', 'why', 'write']],
    ['use', 'Please ___ a spoon.', ['upon', 'those', 'green', 'five', 'its']],
    ['wash', 'Please ___ your hands.', ['upon', 'those', 'green', 'five', 'its']],
    ['wish', 'I ___ I could fly.', ['upon', 'those', 'green', 'five', 'its']],
    ['work', 'We ___ together on the puzzle.', ['upon', 'those', 'green', 'five', 'its']],
    ['your', 'Is this ___ hat?', ['upon', 'sing', 'why', 'write', 'five']],
    // Dolch 3rd grade (sight3 L1)
    ['about', 'This book is ___ a fox.', ['myself', 'laugh', 'carry', 'if', 'drink']],
    ['better', 'This soup tastes ___ today.', ['blue', 'jumped', 'if', 'myself', 'carry']],
    ['clean', 'Please keep your desk ___.', ['myself', 'laugh', 'if', 'drink', 'carry']],
    ['cut', 'Please ___ the paper in half.', ['myself', 'if', 'together', 'today', 'eight']],
    ['done', 'I am ___ with my snack.', ['myself', 'if', 'carry', 'laugh', 'eight']],
    ['draw', 'I like to ___ a tree.', ['myself', 'if', 'together', 'today', 'eight']],
    ['fall', 'Leaves ___ from the trees.', ['myself', 'if', 'eight', 'today', 'warm']],
    ['far', 'The hill is not very ___.', ['myself', 'if', 'carry', 'drink', 'eight']],
    ['full', 'The basket is ___.', ['myself', 'if', 'carry', 'drink', 'laugh']],
    ['got', 'I ___ a letter today.', ['myself', 'if', 'together', 'eight', 'warm']],
    ['hold', 'Please ___ my hand.', ['myself', 'if', 'together', 'eight', 'today']],
    ['hot', 'The soup is too ___.', ['myself', 'if', 'carry', 'laugh', 'drink']],
    ['hurt', 'I fell and ___ my knee.', ['myself', 'if', 'together', 'eight', 'warm']],
    ['if', 'We can play ___ it stops raining.', ['myself', 'carry', 'eight', 'laugh', 'drink']],
    ['keep', 'Please ___ the lid on.', ['myself', 'if', 'together', 'eight', 'today']],
    ['kind', 'It is ___ to share.', ['myself', 'if', 'carry', 'drink', 'eight']],
    ['long', 'The snake is very ___.', ['myself', 'if', 'carry', 'drink', 'laugh']],
    ['much', 'Thank you very ___.', ['myself', 'if', 'carry', 'drink', 'eight']],
    ['only', 'I have ___ one cookie left.', ['myself', 'if', 'carry', 'drink', 'laugh']],
    ['own', 'This is my ___ bike.', ['myself', 'if', 'carry', 'drink', 'laugh']],
    ['pick', '___ a color you like.', ['myself', 'if', 'together', 'eight', 'warm']],
    ['seven', 'A week has ___ days.', ['six', 'eight', 'ten', 'five', 'nine']],
    ['shall', '___ we go outside?', ['myself', 'together', 'eight', 'carry', 'laugh']],
    ['show', 'Please ___ me your drawing.', ['myself', 'if', 'together', 'eight', 'today']],
    ['six', 'An ant has ___ legs.', ['seven', 'five', 'eight', 'ten', 'four']],
    ['small', 'A ladybug is very ___.', ['myself', 'if', 'carry', 'drink', 'laugh']],
    ['start', 'We will ___ the game now.', ['myself', 'if', 'together', 'eight', 'warm']],
    ['ten', 'Both hands have ___ fingers.', ['six', 'seven', 'eight', 'five', 'nine']],
    ['try', 'Please ___ your best.', ['myself', 'if', 'together', 'eight', 'warm']]
  ];
  var CLOZE_BY = {};
  CLOZE.forEach(function (c) { CLOZE_BY[String(c[0]).toLowerCase()] = { word: c[0], text: c[1], bad: c[2] }; });
  A.SightWords = {
    CLOZE: CLOZE,
    // no voice can play (voice switch off, mute-all, voice volume 0, or this child's talking set to Off)
    quiet: function () {
      var st = (A.Store && A.Store.settings) || {};
      if (st.voice === false || st.muteAll || (st.voiceVol != null && +st.voiceVol === 0)) return true;
      try { return !!(A.Talk && A.Talk.mode() === 'off'); } catch (e) { return false; }
    },
    // Visual-first: every sight-word item is a fill-in sentence (or stays as r if no sentence exists).
    // Speech is optional and reads the sentence with "blank"; it is never the only prompt.
    // r: {text, say, target, good(), bad()}; pool: the level's words; mk(w): the cell builder
    mute: function (r, pool, mk, force) {
      var can = pool.filter(function (w) { return CLOZE_BY[String(w).toLowerCase()]; });
      if (!can.length) return r;
      var T = can[Math.floor(Math.random() * can.length)], c = CLOZE_BY[T.toLowerCase()];
      var html = '<span class="cloze">' + c.text.replace('___', '<span class="blank">____</span>') + '</span>';
      // mk() often closes over the original listen-target; rebuild facts against the cloze word
      // so a miss never says "Munch the word and" for "A fire truck is ____."
      function cellFor(w) {
        var cell = mk(w);
        // munch-fixes-1209: a wrong tile on a sentence board no longer says "Munch the word <answer>!" (it gave the answer away and
        // was the listen-board wording); it shows "Not this one." and Hear repeats the sentence
        cell.fact = (String(w).toLowerCase() === String(T).toLowerCase())
          ? ['sw_that_says', A.SightWords.lineId(w)]
          : [];
        return cell;
      }
      var spoken = c.text.replace('___', 'blank');
      return { text: html, plainText: c.text, listen: false, cloze: true, hint: 'Read the sentence. Which word makes sense in the blank?', say: [{ id: 'sw_cloze', text: spoken }], target: T,
        good: function () { return cellFor(T); }, bad: function () { return cellFor(c.bad[Math.floor(Math.random() * c.bad.length)]); } };
    },
    cloze: function (w) { return CLOZE_BY[String(w).toLowerCase()] || null; },
    lists: [
      { id: 'dolch_preprimer', name: 'Dolch Pre-Primer', words: PREPRIMER },
      { id: 'dolch_primer', name: 'Dolch Primer', words: PRIMER }
    ],
    PREPRIMER: PREPRIMER, PRIMER: PRIMER, lineId: id,
    // Planned game flow (not built yet): introduce 3–4 new words at a time, mastery = read correctly on 3 separate days.
    plan: { newPerSession: 3, masteryDays: 3 }
  };
})(window.Arcade);
