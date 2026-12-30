/* Blob Arcade — word & picture banks for the 1st-grade Reading & Words skills: CVC words (short vowels), digraphs
   sh / ch / th, Dolch primer + 1st-grade sight words, opposites, and action words vs naming words.
   Plain data + tiny helpers, no DOM. Load right after early-words.js (adds to A.EarlyWords: PICS, VOICE) and BEFORE
   voice-lines.js, so the voice lines below and the "Pretzel Grove" island side trip are in the normal voice catalog.
   The skills themselves are in skills-grade1.js. */
(function (A) {
  'use strict';
  var E = A.EarlyWords; if (!E) return;
  function words(s) { return s.split(/\s+/).filter(Boolean); }
  var G = A.Grade1Words = {};
  // new picture words (added to the shared bank; existing ones such as cat, dog, sun, bus are reused)
  var NEW = { van: '🚐', can: '🥫', pen: '🖊️', ten: '🔟', leg: '🦵', pin: '📌', six: '6️⃣', box: '📦', log: '🪵', bug: '🐛', cup: '🥤',
    ship: '🚢', shoe: '👟', sheep: '🐑', shark: '🦈', shirt: '👕', chain: '⛓️', chocolate: '🍫', thumb: '👍', three: '3️⃣', thread: '🧵', thermometer: '🌡️' };
  Object.keys(NEW).forEach(function (w) { if (!E.PICS[w]) E.PICS[w] = NEW[w]; });
  if (E.clearList) E.PIC_CLEAR = E.clearList();

  /* ---------- CVC words (short vowels) ---------- pictured words (word -> picture) + extra real CVC words used as look-alikes */
  G.CVC = { a: words('cat bat hat map van can rat mat jam pan fan bag'), e: words('bed pen ten leg web net'), i: words('pig pin six'), o: words('dog fox box log pot'), u: words('sun bus bug cup') };
  // 12/14: pictures for the newer words are looked up by word in a named art set (E.PICS is not touched, so other games' picture pools do not change)
  G.PIC_CTX = { rat: 'rhymes', mat: 'rhymes', jam: 'words2', pan: 'words2', fan: 'words2', bag: 'words2', web: 'words2', net: 'words2', pot: 'words2',
    shorts: 'quiz', cheetah: 'quiz', chicken: 'quiz', cow: 'quiz', horse: 'quiz', corn: 'quiz', snail: 'quiz' };
  G.CVC_PICS = [].concat(G.CVC.a, G.CVC.e, G.CVC.i, G.CVC.o, G.CVC.u);
  // look-alike words (one letter different, often the vowel): written-word distractors
  G.CVC_LIKE = { cat: 'cot cut cap', bat: 'bit but bag', hat: 'hot hit ham', map: 'mop mat man', van: 'vet fan ran', can: 'cap con cab',
    bed: 'bad bid red', pen: 'pan pin ten', ten: 'tan tin pen', leg: 'log lag beg', pig: 'peg big dig', pin: 'pan pen pit', six: 'sax fix sit',
    dog: 'dig dug log', fox: 'fix box fog', box: 'bax fox bog', log: 'leg lag dog', sun: 'son sum bun', bus: 'bun but gus', bug: 'big bag rug', cup: 'cap pup cut',
    rat: 'rot rut rag', mat: 'met mad mop', jam: 'ham jab jog', pan: 'pin pen pat', fan: 'fin fun fat', bag: 'big bug beg', web: 'wet wig wed', net: 'nut nap not', pot: 'pat pit pop' };
  // keep only real, kid-safe words as look-alikes
  var REAL = words('cot cut cap bit but bag hot hit ham mop mat man vet fan ran bad bid red pan tan tin lag beg peg big dig pit sit fix fog dug sum bun rug pup mud hop ' +
    // 12/14: more real short-vowel words (none of them can name a picture in these skills)
    'nap lap gap zap cab jab tab pad lad dad sad mad pat sat fat wag rag tag nag rot rut jog and act ask pin pen fin fun hum rub tub gum nut bud tug hug cub run ' +
    'men jet met set let get fed led wed hem wet kid lid rip zip tip hid win pit him dim sip hip lip nip cob job mob rob sob nod pod rod cod cot dot got lot not top pop jog tot hog bog');
  Object.keys(G.CVC_LIKE).forEach(function (w) { G.CVC_LIKE[w] = words(G.CVC_LIKE[w]).filter(function (x) { return REAL.indexOf(x) >= 0 || G.CVC_PICS.indexOf(x) >= 0; }); });
  G.CVC_WORDS = G.CVC_PICS.concat(REAL.filter(function (x, i) { return G.CVC_PICS.indexOf(x) < 0 && REAL.indexOf(x) === i; }));

  /* ---------- digraphs sh / ch / th ---------- */
  G.DIG = ['sh', 'ch', 'th'];
  G.DIG_PICS = { sh: words('shell ship shoe sheep shark shirt shorts'), ch: words('chick chair cheese cherries chain chocolate cheetah chicken'), th: words('thumb three thread thermometer') };
  G.DIG_WORDS = { sh: words('ship shop shed shell shin shut shot shelf sheet shade shape sharp shine shout'), ch: words('chip chin chop chat chick chest check chill chase cheer chew chimp chunk'), th: words('thin thick this that them then than thing think thank thud thorn thump') };
  // pictures / words that start with s, c, h or t but NOT sh / ch / th (the tricky look-alikes)
  G.DIG_BAD_PICS = words('sun sock soap seal salad sandwich cat car tiger tent taco tooth turtle tomato hat house hippo hammer dog moon fish bus sled snake star spoon carrot cookie heart tree train cow horse corn snail');
  G.DIG_BAD_WORDS = words('sip sit hip hop cap cop cat tin tip tap top hat ten sad sock tick hen hot cot sun six sack sand sink slip step stop swim snap skip cub cut cup cab cob hug him hid hum hut tub tug tab tan tag');
  G.DIG_ANCHOR = { sh: ['ship', 'shoe'], ch: ['chair', 'cheese'], th: ['thumb', 'three'] };

  /* ---------- Dolch sight words ---------- level 1 = Primer (52), level 2 = First grade (41) */
  G.DOLCH1 = words('after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when');
  G.SIGHT2_LEVELS = [(A.SightWords ? A.SightWords.PRIMER : []).slice(), G.DOLCH1.slice()];

  /* ---------- opposites ---------- level 1 = with pictures, level 2 = words only (more pairs) */
  G.OPP_PICS = [['hot', '🔥', 'cold', '🧊'], ['day', '☀️', 'night', '🌙'], ['up', '⬆️', 'down', '⬇️'], ['happy', '😀', 'sad', '😢'], ['fast', '🏎️', 'slow', '🐌'],
    ['big', '🐘', 'small', '🐭'], ['open', '🔓', 'closed', '🔒'], ['stop', '🛑', 'go', '🟢'], ['loud', '📢', 'quiet', '🤫'], ['yes', '✅', 'no', '❌']];
  G.OPP_WORDS = [['old', 'new'], ['in', 'out'], ['on', 'off'], ['top', 'bottom'], ['left', 'right'], ['push', 'pull'], ['wet', 'dry'], ['full', 'empty'],
    ['long', 'short'], ['hard', 'soft'], ['first', 'last'], ['give', 'take'],
    // 12/14: more word pairs (every one has a single clear opposite; look-alike answers are listed in OPP_ALSO)
    ['near', 'far'], ['early', 'late'], ['before', 'after'], ['front', 'back'], ['inside', 'outside'], ['clean', 'dirty'], ['thick', 'thin'], ['strong', 'weak'], ['buy', 'sell'],
    ['awake', 'asleep'], ['win', 'lose'], ['found', 'lost'], ['always', 'never'], ['whisper', 'shout'], ['deep', 'shallow'], ['wide', 'narrow'], ['tight', 'loose'], ['wild', 'tame'],
    ['safe', 'dangerous'], ['sweet', 'sour'], ['bright', 'dark'], ['rich', 'poor'], ['float', 'sink'], ['many', 'few'], ['more', 'less']];
  // quality1: a word that is ALSO an opposite of the target (old: young) is never a wrong choice (exactly one right answer)
  G.OPP_ALSO = { old: ['young', 'new'], new: ['old', 'used'], short: ['long', 'tall'], long: ['short'], hard: ['soft', 'easy'], soft: ['hard', 'loud'], right: ['left', 'wrong'], left: ['right'],
    top: ['bottom', 'down'], up: ['down', 'bottom'], down: ['up', 'top'], bottom: ['top', 'up'], small: ['big', 'tall', 'long'], big: ['small', 'little'], quiet: ['loud', 'noisy'], loud: ['quiet', 'soft'],
    go: ['stop', 'come'], stop: ['go', 'start'], first: ['last'], last: ['first'], open: ['closed', 'shut'], closed: ['open'], on: ['off'], off: ['on'], in: ['out', 'outside'], out: ['in', 'inside'] };
  [['inside', 'outside', 'out', 'in'], ['thin', 'thick', 'wide', 'narrow'], ['win', 'lose', 'lost', 'found'], ['early', 'late', 'last', 'first'], ['bright', 'dark', 'day', 'night'],
   ['buy', 'sell', 'give', 'take'], ['whisper', 'shout', 'quiet', 'loud'], ['many', 'few', 'more', 'less']].forEach(function (g) {
    g.forEach(function (w) { G.OPP_ALSO[w] = (G.OPP_ALSO[w] || []).concat(g.filter(function (x) { return x !== w && (G.OPP_ALSO[w] || []).indexOf(x) < 0; })); });
  });
  G.OPP = {}; G.OPP_EMO = {};
  G.OPP_PICS.forEach(function (p) { G.OPP[p[0]] = p[2]; G.OPP[p[2]] = p[0]; G.OPP_EMO[p[0]] = p[1]; G.OPP_EMO[p[2]] = p[3]; });
  G.OPP_WORDS.forEach(function (p) { if (!G.OPP[p[0]]) G.OPP[p[0]] = p[1]; if (!G.OPP[p[1]]) G.OPP[p[1]] = p[0]; });
  G.OPP_LEVELS = [Object.keys(G.OPP_EMO), Object.keys(G.OPP).filter(function (w) { return G.OPP[G.OPP[w]] === w; })];

  /* ---------- action words (verbs) vs naming words (nouns) ---------- words that are clearly one or the other for a 6-year-old */
  G.VERBS = { run: '🏃', swim: '🏊', sing: '🎤', eat: '🍽️', sleep: '😴', clap: '👏', jump: '🦘', write: '✍️', read: '📖', dig: '⛏️' };
  G.NOUNS = { cat: '🐱', dog: '🐶', ball: '⚽', apple: '🍎', tree: '🌳', car: '🚗', hat: '🎩', duck: '🦆', shoe: '👟', book: '📕', moon: '🌙' };
  G.VERBS2 = words('sit hop kiss walk cry laugh throw catch climb bake dance skip spin kick cook yell wink build chew spill stir');
  G.NOUNS2 = words('cup bed sock pig bus chair door rock frog lamp table spoon nose bird window pencil basket carrot flower rabbit ladder river bridge');

  /* ---------- voice lines ---------- */
  var V = E.VOICE, have = {}; V.forEach(function (l) { have[l[0]] = 1; });
  function add(id, text, note) { if (!have[id]) { have[id] = 1; V.push(note ? [id, text, note] : [id, text]); } }
  function wl(w) { var l = E.lineFor(w); add(l, w);
    // moon-1215: a bare-word line with no built-in clip (12/14 words such as "jam", "web") is passed with its text, so the
    // device voice says the word; lines that have a clip stay plain ids and play the clip.
    var TF = window.ARCADE_TTS_MANIFEST && window.ARCADE_TTS_MANIFEST.files, RF = window.ARCADE_VOICE_MANIFEST && window.ARCADE_VOICE_MANIFEST.files;
    if (TF && !TF[l] && !(RF && RF[l])) { var o = new String(l); o.id = l; o.text = String(w); return o; }
    return l; }   // the bare word ("pw_cot" says "Cot.")
  G.wordLine = wl;
  add('skill_cvc', 'Short vowel words! Cat, dog, sun. Say each sound, then read the word.');
  add('skill_digraph', 'Two letters, one sound! S H says shh, C H says ch, and T H says th.');
  add('skill_sight2', 'More sight words! Read them fast, like a big kid.');
  add('skill_opposites', 'Opposites! Hot and cold. Big and small. Up and down.');
  add('skill_nounverb', 'Action words! An action word is something you can do, like run or jump.');
  add('rule_cvc_word', 'Munch the word', '+ word: "Munch the word" + "cat" (the picture is on screen)');
  add('rule_cvc_pic', 'Read the word. Then munch its picture!');
  add('q_cvc_word', 'Which word goes with the picture?'); add('q_cvc_pic', 'Read the word. Which picture is it?');
  add('rule_dig_sh', 'Munch the things that start like ship and shoe!'); add('rule_dig_ch', 'Munch the things that start like chair and cheese!');
  add('rule_dig_th', 'Munch the things that start like thumb and three!');
  add('rule_digw_sh', 'Munch the words that start like ship!'); add('rule_digw_ch', 'Munch the words that start like chair!'); add('rule_digw_th', 'Munch the words that start like thumb!');
  add('q_dig_sh', 'Which one starts like ship?'); add('q_dig_ch', 'Which one starts like chair?'); add('q_dig_th', 'Which one starts like thumb?');
  add('w_starts_like', 'starts like', '"ship" + "starts like" + "shoe"'); add('w_not_like', 'does not start like', '"sun" + "does not start like" + "ship"');
  add('rule_opposite', 'Munch the opposite of', '+ word'); add('q_opposite', 'What is the opposite of', '+ word');
  add('w_opposite_of', 'is the opposite of', '"cold" + "is the opposite of" + "hot"'); add('w_not_opposite', 'is not the opposite of', '"sad" + "is not the opposite of" + "hot"');
  add('rule_verbs', 'Munch the action words! Things you can do.'); add('rule_nouns', 'Munch the naming words! People, animals and things.');
  add('q_verb', 'Which one is an action word?'); add('q_noun', 'Which one is a naming word?');
  add('w_is_action', 'is an action word', '"jump" + "is an action word"'); add('w_is_naming', 'is a naming word', '"cat" + "is a naming word"');
  G.CVC_WORDS.forEach(wl);
  G.DIG.forEach(function (d) { G.DIG_PICS[d].concat(G.DIG_WORDS[d]).forEach(wl); }); G.DIG_BAD_PICS.concat(G.DIG_BAD_WORDS).forEach(wl);
  Object.keys(G.OPP).forEach(wl);
  Object.keys(G.VERBS).concat(Object.keys(G.NOUNS), G.VERBS2, G.NOUNS2).forEach(wl);
  G.DOLCH1.forEach(function (w) { add(A.SightWords.lineId(w), w, 'Dolch first-grade sight word'); });

  /* ================= 2nd-3rd grade ================= */
  // silent e (L1) and vowel teams (L2): target word + real look-alikes (never a homophone of the target)
  G.LONG = [
    { cape: 'cap cope tape', tape: 'tap type cape', made: 'mad mud make', cane: 'can cone cap', hope: 'hop hose home', note: 'not nose net', robe: 'rob rope ride',
      cube: 'cub cute tube', tube: 'tub tub tune', cute: 'cut cub kite', kite: 'kit bite kick', pine: 'pin pane line', ride: 'rid rode hide', hide: 'hid ride side',
      fine: 'fin five fan', bike: 'bake bite like', plane: 'plan plate planet', slide: 'slid side smile', home: 'hum hole hope', bone: 'bon cone bore',
      // 12/14 more silent-e words (each has a clear picture, found by word)
      snake: 'snack snap sneak', nose: 'not note rose', plate: 'plan plane flat', globe: 'glove glow gold' },
    { rain: 'ran rail main', paint: 'pant print pain', train: 'rain trail tray', wait: 'wit what wet', tree: 'free three try', feet: 'fat fit feel', green: 'grin grain greet',
      sleep: 'slip sheep slap', boat: 'bat beat bolt', coat: 'cot cat cost', soap: 'soup snap step', goat: 'got gate goal', seat: 'set sat sent', team: 'tame them tea',
      beach: 'bench bench each', leaf: 'loaf lean deaf', float: 'flat flat flute', street: 'stretch strut sweet',
      // 12/14 more vowel-team words (each has a clear picture, found by word)
      snail: 'snack small nail', peach: 'pitch each peak', cheese: 'chess cheer chest', sheep: 'ship shop shed' }
  ];
  var REAL2 = words('cap cope tape tap type mad mud make can cone hop hose home not nose net rob rope ride cub cute tube tub tune cut kite kit bite kick pin pane line rid rode hide hid side fin five fan bake like plan plate planet slid smile hum hole bore ' +
    'ran rail main pant print pain trail tray wit what wet free three try fat fit feel grin grain greet slip sheep slap bat beat bolt cot cat cost step soup snap got gate goal set sat sent tame them tea bench each loaf lean deaf flat flute stretch strut sweet ' +
    'snack sneak not note rose plan plane flat glove glow gold small nail pitch each peak chess cheer chest ship shop shed');
  G.LONG.forEach(function (lv) { Object.keys(lv).forEach(function (w) { lv[w] = words(lv[w]).filter(function (x, i, a) { return x !== w && REAL2.indexOf(x) >= 0 && a.indexOf(x) === i; }); }); });
  // quality1 polish: pictures for the long-vowel mute fallback (one clear picture per word) and words that must never be a
  // wrong choice next to that picture because they could name it too (a boat floats; a tree is green)
  G.LONG_PIC = { kite: '🪁', bike: '🚲', plane: '✈️', slide: '🛝', bone: '🦴', cube: '🧊', home: '🏠',
    snake: 'snake', nose: 'nose', plate: 'plate', globe: 'globe', snail: 'snail', peach: 'peach', cheese: 'cheese', sheep: 'sheep',
    rain: '🌧️', paint: '🎨', train: '🚆', tree: '🌳', feet: '👣', sleep: '😴', boat: '⛵', coat: '🧥', soap: '🧼', goat: '🐐', seat: '💺', beach: '🏖️', leaf: '🍃' };
  G.LONG_PIC_NOT = { boat: ['float'], tree: ['green', 'leaf'], leaf: ['green', 'tree'], plane: ['float'], bike: ['ride'], train: ['ride'], slide: ['ride'], beach: ['float'],
    rain: ['wait'], sleep: ['home'], home: ['sleep'], feet: ['street'], seat: ['wait'] };
  // Dolch 2nd and 3rd grade
  G.DOLCH2 = words("always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your");
  G.DOLCH3 = words('about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm');
  G.SAME_SOUND = { right: 'write', write: 'right', their: 'there', buy: 'by', eight: 'ate', read: 'red', its: "it's", one: 'won' };
  // homophones: [sentence with ___, answer, group]. The wrong choices are ONLY the real-word homophone partners that don't fit
  // the sentence (their / there / they're, to / too / two ...), never made-up misspellings. Pairs give 2 choices, trios 3.
  G.HOMO_GROUPS = { to: words('to two too'), there: words("there their they're"), sea: words('see sea'), ate: words('ate eight'), right: words('right write'), blue: words('blue blew'),
    one: words('one won'), four: words('for four'), buy: words('buy by bye'), here: words('here hear'), know: words('know no'), meet: words('meet meat'), sun: words('sun son'),
    wood: words('would wood'), road: words('road rode'), new: words('new knew'), flour: words('flower flour'), bear: words('bear bare'), pair: words('pair pear'), tail: words('tail tale'),
    sail: words('sail sale'), whole: words('whole hole'), night: words('night knight'), piece: words('piece peace'), break: words('break brake') };
  // indices 0-23 are unchanged (their clips hom_0 .. hom_23 stay valid); new sentences are appended
  G.HOMO = [['I have ___ dogs.', 'two', 'to'], ['We walk ___ school.', 'to', 'to'], ['Can I come ___?', 'too', 'to'], ['The cat is over ___.', 'there', 'there'],
    ['They lost ___ ball.', 'their', 'there'], ["I think ___ late.", "they're", 'there'], ['Fish swim in the ___.', 'sea', 'sea'], ['I can ___ the moon.', 'see', 'sea'],
    ['She ___ a big apple.', 'ate', 'ate'], ['A spider has ___ legs.', 'eight', 'ate'], ['Can you ___ your name?', 'write', 'right'], ['Turn ___ at the tree.', 'right', 'right'],
    ['The wind ___ hard.', 'blew', 'blue'], ['The sky is ___.', 'blue', 'blue'], ['Our team ___ the game.', 'won', 'one'], ['I have ___ nose.', 'one', 'one'],
    ['This gift is ___ you.', 'for', 'four'], ['A dog has ___ legs.', 'four', 'four'], ['Dad will ___ some milk.', 'buy', 'buy'], ['Come ___ and sit.', 'here', 'here'],
    ['I can ___ the bird sing.', 'hear', 'here'], ['I ___ the answer.', 'know', 'know'], ['Nice to ___ you.', 'meet', 'meet'], ['We had ___ for dinner.', 'meat', 'meet'],
    ['Wave and say ___ to Grandma.', 'bye', 'buy'], ['The bus went ___ my house.', 'by', 'buy'], ['I said ___, thank you.', 'no', 'know'], ['The ___ is hot today.', 'sun', 'sun'],
    ['Mom and her ___ went to the park.', 'son', 'sun'],
    // 12/14 more sentences (appended: earlier numbers keep their clips)
    ['Give the ball ___ me.', 'to', 'to'], ['She has ___ cats.', 'two', 'to'], ['I like pizza, ___!', 'too', 'to'], ['Look over ___!', 'there', 'there'], ['The twins put on ___ coats.', 'their', 'there'],
    ['I think ___ coming now.', "they're", 'there'], ['The ___ is wide and blue.', 'sea', 'sea'], ['We ___ lunch at noon.', 'ate', 'ate'], ['I have ___ crayons.', 'eight', 'ate'], ['Raise your ___ hand.', 'right', 'right'],
    ['Please ___ your name here.', 'write', 'right'], ['The wind ___ my hat off.', 'blew', 'blue'], ['The ___ whale is huge.', 'blue', 'blue'], ['We ___ the race.', 'won', 'one'], ['I can have just ___.', 'one', 'one'],
    ['I have a gift ___ my friend.', 'for', 'four'], ['I have ___ socks.', 'four', 'four'], ['I will ___ a hat.', 'buy', 'buy'], ['Sit ___ me.', 'by', 'buy'], ['Come ___, please.', 'here', 'here'],
    ['Did you ___ that bell?', 'hear', 'here'], ['Do you ___ my name?', 'know', 'know'], ['I have ___ more candy.', 'no', 'know'], ['I will ___ you at the gate.', 'meet', 'meet'], ['I like ___ and rice.', 'meat', 'meet'],
    ['The ___ is shining.', 'sun', 'sun'], ['His ___ is five years old.', 'son', 'sun'],
    ['The table is made of ___.', 'wood', 'wood'], ['I ___ like a cookie.', 'would', 'wood'], ['We ___ our bikes to the park.', 'rode', 'road'], ['The ___ is long and wide.', 'road', 'road'],
    ['I got a ___ hat.', 'new', 'new'], ['She ___ the answer.', 'knew', 'new'], ['Mom used ___ to bake bread.', 'flour', 'flour'], ['The ___ is pink.', 'flower', 'flour'],
    ['The ___ ate fish.', 'bear', 'bear'], ['I walked in the sand in ___ feet.', 'bare', 'bear'], ['I ate a juicy ___.', 'pear', 'pair'], ['I have a ___ of socks.', 'pair', 'pair'],
    ['The dog wagged its ___.', 'tail', 'tail'], ['Please read me a ___.', 'tale', 'tail'], ['The boat has a ___.', 'sail', 'sail'], ['The shoes are on ___ today.', 'sale', 'sail'],
    ['I dug a ___ in the sand.', 'hole', 'whole'], ['I ate the ___ pie.', 'whole', 'whole'], ['The moon comes out at ___.', 'night', 'night'], ['The ___ rode a horse.', 'knight', 'night'],
    ['I want a ___ of pie.', 'piece', 'piece'], ['We want ___ and quiet.', 'peace', 'piece'], ['Do not ___ the glass.', 'break', 'break'], ['Press the ___ to stop the bike.', 'brake', 'break']];
  // words that sound the same (for audio-only sight-word prompts: never offer a sound-alike as a wrong choice)
  G.SOUND_ALIKE = Object.keys(G.HOMO_GROUPS).map(function (k) { return G.HOMO_GROUPS[k]; }).concat([words('red read'), words("its it's"), words('new knew'), words('be bee'), words('I eye'), words('so sew'), words('road rode'), words('would wood')]);
  G.soundsAlike = function (a, b) { a = String(a).toLowerCase(); b = String(b).toLowerCase(); return a === b || G.SOUND_ALIKE.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); };
  // prefixes / suffixes: [word, meaning, root]; level 1 = un- / re-, level 2 = -ful / -less
  G.AFFIX = [
    [['unhappy', 'not happy', 'happy'], ['unkind', 'not kind', 'kind'], ['unfair', 'not fair', 'fair'], ['unlock', 'to open a lock', 'lock'], ['unsafe', 'not safe', 'safe'],
     ['redo', 'do again', 'do'], ['reread', 'read again', 'read'], ['refill', 'fill again', 'fill'], ['replay', 'play again', 'play'], ['rebuild', 'build again', 'build'],
     ['unclean', 'not clean', 'clean'], ['unlucky', 'not lucky', 'lucky'], ['unequal', 'not equal', 'equal'], ['unwell', 'not well', 'well'], ['unpack', 'to take out of a bag', 'pack'], ['untie', 'to open a knot', 'tie'],
     ['unzip', 'to open a zipper', 'zip'], ['retell', 'tell again', 'tell'], ['rewrite', 'write again', 'write'], ['repaint', 'paint again', 'paint'], ['rewind', 'wind again', 'wind'], ['reheat', 'heat again', 'heat'], ['rewash', 'wash again', 'wash']],
    [['helpful', 'full of help', 'help'], ['helpless', 'without help', 'help'], ['careful', 'full of care', 'care'], ['careless', 'without care', 'care'], ['joyful', 'full of joy', 'joy'],
     ['colorful', 'full of color', 'color'], ['fearless', 'without fear', 'fear'], ['endless', 'without an end', 'end'], ['painless', 'without pain', 'pain'], ['playful', 'full of play', 'play'],
     ['hopeful', 'full of hope', 'hope'], ['hopeless', 'without hope', 'hope'], ['thankful', 'full of thanks', 'thank'], ['useful', 'full of use', 'use'], ['useless', 'without use', 'use'], ['harmful', 'full of harm', 'harm'],
     ['harmless', 'without harm', 'harm'], ['restful', 'full of rest', 'rest'], ['wonderful', 'full of wonder', 'wonder'], ['powerful', 'full of power', 'power'], ['powerless', 'without power', 'power'],
     ['cheerful', 'full of cheer', 'cheer'], ['thoughtful', 'full of thought', 'thought'], ['sleepless', 'without sleep', 'sleep'], ['cloudless', 'without clouds', 'cloud'], ['spotless', 'without spots', 'spot']]];
  G.AFFIX_TRAPS = { unhappy: 'happy happily', unkind: 'kind kindly', unfair: 'fair fairly', unlock: 'lock locked', unsafe: 'safe safely', redo: 'do undo', reread: 'read reader', refill: 'fill filled',
    replay: 'play player', rebuild: 'build builder', helpful: 'helpless unhelpful', helpless: 'helpful help', careful: 'careless caring', careless: 'careful caring', joyful: 'joyless enjoy',
    colorful: 'colorless color', fearless: 'fearful fear', endless: 'ending end', painless: 'painful pain', playful: 'player replay',
    unclean: 'clean cleaner', unlucky: 'lucky luckily', unequal: 'equal equally', unwell: 'well wells', unpack: 'pack repack', untie: 'tie retie', unzip: 'zip zipper', retell: 'tell teller', rewrite: 'write writer', repaint: 'paint painter',
    rewind: 'wind windy', reheat: 'heat heater', rewash: 'wash washer', hopeful: 'hopeless hope', hopeless: 'hopeful hope', thankful: 'thankless thank', useful: 'useless use', useless: 'useful use', harmful: 'harmless harm',
    harmless: 'harmful harm', restful: 'restless rest', wonderful: 'wonder wondering', powerful: 'powerless power', powerless: 'powerful power', cheerful: 'cheerless cheer', thoughtful: 'thoughtless thought',
    sleepless: 'sleepy sleep', cloudless: 'cloudy cloud', spotless: 'spotty spot' };
  // reading comprehension: [passage, question, answer, wrong choices (|-separated; every one uses words from the passage, so the
  // right answer is never "the only choice that is in the story"), kind: 'lit' (look back) or 'inf' (inference: feel / why / next)]
  G.RC = [
    [['Jammy has a red kite and a blue ball. Jammy flies the kite at the beach.', 'What color is the kite?', 'red', 'blue|ball|beach', 'lit'],
     ['Peel has a little dog and a big cat. The dog likes to dig. The cat likes to nap.', 'What does the dog like to do?', 'dig', 'nap|cat|big', 'lit'],
     ['Crunch ate a green grape. Then he gave a red grape to Bloop.', 'Who got the red grape?', 'Bloop', 'Crunch|green|grape', 'lit'],
     ['Bloop was sad and tired. Then she got a new puppy! She smiled and hugged it.', 'How did Bloop feel at the end?', 'happy', 'sad|tired|new', 'inf'],
     ['Dora was sleepy, but Crunch was not. His kite got stuck in a tall tree. He frowned and kicked a rock.', 'How did Crunch feel?', 'upset', 'sleepy|tall|stuck', 'inf'],
     ['Gray clouds filled the sky. Niblet put on his boots and took his umbrella.', 'What will happen next?', 'it will rain', 'Niblet will take off his boots|the sky will turn bright and sunny|Niblet will go swimming', 'inf'],
     ['The cat hid under the bed when it heard the loud thunder.', 'Why did the cat hide?', 'it was scared', 'it wanted the bed|it liked the thunder|it was loud', 'inf'],
     ['Dora and Jammy baked a cake for the picnic. They put on pink frosting.', 'What did they bake?', 'cake', 'picnic|pink|frosting', 'lit'],
     // 12/14: more short stories (new numbers are appended so earlier clips keep their numbers)
     ['Niblet has a red hat. He wears it in the snow.', 'Where does Niblet wear the hat?', 'in the snow', 'red|hat|Niblet', 'lit'],
     ['Petey has two fish in a tank. One fish is gold. One fish is blue.', 'How many fish does Petey have?', 'two', 'gold|blue|one', 'lit'],
     ['Dora put on her coat and her boots. She went out to play in the snow.', 'What did Dora wear on her feet?', 'boots', 'snow|play|out', 'lit'],
     ['Crisp has a pot and a pan. He cooks soup in the pot.', 'What does Crisp cook in the pot?', 'soup', 'pan|pot|Crisp', 'lit'],
     ['Bloop lost her hat. She looked in the bed. She looked in the box. It was on her head!', 'Where was the hat?', 'on her head', 'in the bed|in the box|lost', 'lit'],
     ['Jammy sat in the sun and got hot. He drank cold water.', 'What did Jammy drink?', 'water', 'sun|hot|sat', 'lit'],
     ['Peel dropped her ice cream on the ground. Her lip shook and a tear fell.', 'Why did a tear fall?', 'she dropped her ice cream', 'her lip was cold|the ground was wet|her cream was hot', 'inf'],
     ['Crunch ran and ran. His face was red and he took big breaths.', 'Why did Crunch take big breaths?', 'he ran and ran', 'his face was cold|he took a nap|he was red and sad', 'inf'],
     ['Dora got a gift in a big box. She tore off the paper and jumped up and down.', 'How did Dora feel?', 'happy', 'sad about the box|angry at the paper|scared of the gift', 'inf'],
     ['Niblet put on a hat and mittens. It was very cold outside.', 'Why did Niblet put on mittens?', 'it was cold', 'it was hot|he was sleepy|it was a party', 'inf'],
     ['Bloop filled the tub with water and soap. She got her rubber duck.', 'What will Bloop do next?', 'take a bath', 'drink the water|eat the soap|ride her duck', 'inf'],
     ['Petey rode a bike to the park. He met Jammy by the slide.', 'Who did Petey meet?', 'Jammy', 'slide|park|bike', 'lit'],
     ['The sun came up. A bird sang in the tree. It was a new day.', 'Where did the bird sing?', 'in the tree', 'sun|day|new', 'lit'],
     ['Crisp put on his pajamas and brushed his teeth. Then he got into bed.', 'What will Crisp do next?', 'fall asleep', 'brush his teeth again|put on his pajamas again|get out of bed', 'inf'],
     ['A frog sat on a log. It saw a bug and jumped.', 'What did the frog sit on?', 'a log', 'a bug|a frog|a bug that jumped', 'lit']],
    [['The wind was strong, so Bloop held her hat with both hands. She walked home slowly.', 'Why did Bloop hold her hat?', 'the wind was strong', 'she walked home slowly|her hands were cold|her hat was new', 'inf'],
     ['Petey found a shiny shell on the sand. He put it in his pocket to show his friends.', 'Where did Petey put the shell?', 'pocket', 'sand|friends|shell', 'lit'],
     ['After school, Peel fed the fish. Then she did her homework at the kitchen table.', 'What did Peel do first?', 'fed the fish', 'did her homework|sat at the kitchen table|went to school', 'lit'],
     ['Crunch was nervous and a little sleepy before the show. He sang his song, and everyone clapped and cheered.', 'How did Crunch feel after the show?', 'proud', 'nervous|sleepy|little', 'inf'],
     ['Bloop packed a towel, sunscreen and a shovel. She did not pack her school bag. Then she ran to the car.', 'Where is Bloop probably going?', 'the beach', 'school|the library|the car repair shop', 'inf'],
     ['First Crisp mixed the flour. Next he cracked two eggs. Last he put the pan in the oven.', 'What did Crisp do after mixing the flour?', 'cracked the eggs', 'put the pan in the oven|mixed the flour|washed the dishes', 'lit'],
     ["Dora's plant was brown and dry. She gave it water every day. Soon it had green leaves.", 'Why did the plant get green leaves?', 'she gave it water', 'it was brown|it was dry|she put it in a box', 'inf'],
     ['Jammy heard a knock at the door. Jammy opened it and saw Grandma holding a big gift with a bow. \u201cThis is for you!\u201d said Grandma.', 'What will Jammy do next?', 'open the gift', 'knock on the door|hide behind the door|wash the dishes', 'inf'],
     ['The class went to the zoo. A lion was sleeping on a rock, but the monkeys were swinging and playing.', 'Who was sleeping on the rock?', 'the lion', 'the monkeys|the class|the zoo', 'lit'],
     // 12/14: more longer stories
     ['Peel planted a seed in a pot. She watered it each day and set it by the window. In a week a tiny green sprout came up.', 'Where did Peel put the pot?', 'by the window', 'each day|in a week|a tiny sprout', 'lit'],
     ['Jammy could not find his left shoe. He looked under the couch and behind the door. At last his puppy came out with the shoe in its mouth.', 'Who had the shoe?', 'the puppy', 'the couch|the door|Jammy', 'lit'],
     ['The lights went out and the room was dark. Dora got a flashlight from the drawer.', 'Why did Dora get a flashlight?', 'the room was dark', 'the drawer was dark|the lights came on|she lost the flashlight', 'inf'],
     ['Before bed, Niblet takes a bath. Then he puts on his pajamas. Last, he reads a story.', 'What does Niblet do first?', 'takes a bath', 'puts on pajamas|reads a story|goes to bed', 'lit'],
     ['Bloop practiced the piano every day, even when she was tired. At the recital she played every note right.', 'Why did Bloop play so well?', 'she practiced a lot', 'she was tired|the piano was big|it was a recital', 'inf'],
     ['Crunch built a tall tower of blocks. Just as he put on the last block, it all fell down. He took a deep breath and began again.', 'What kind of person is Crunch?', 'someone who keeps trying', 'someone who puts the blocks down and quits|someone who knocks over his tower on purpose|someone who builds a short tower', 'inf'],
     ['The pond was frozen, so Petey put on his skates. He glided across the ice while his sister waved from the bank.', 'Why did Petey put on skates?', 'the pond was frozen', 'his sister waved|he was tired|it was snowing', 'inf'],
     ['Crisp mixed flour, milk and butter in a bowl. Next he poured the batter into a hot pan. The pancakes puffed up and turned golden.', 'What did Crisp do after he mixed the batter?', 'poured it into a pan', 'mixed the flour|turned golden|washed the bowl', 'lit'],
     ['Dark clouds covered the sky and the wind began to blow. Jammy ran inside and closed all the windows.', 'What was coming?', 'a storm', 'a clear sky|a quiet wind|a parade of clouds', 'inf'],
     ['A snail slid across the leaf. It left a shiny trail behind. It moved very slowly.', 'What did the snail leave behind?', 'a shiny trail', 'the leaf|a slow snail|a shiny leaf', 'lit'],
     ["Petey's team was losing by one point. In the last minute he passed to Dora and she scored. Everyone cheered and Petey gave her a high five.", 'How did Petey feel at the end?', 'proud and glad', 'sad and mad|bored and tired|scared and shy', 'inf'],
     ['Bees fly from flower to flower. They collect nectar and carry it back to the hive. There it turns into honey.', 'Where do the bees take the nectar?', 'the hive', 'a flower|the honey|the sky', 'lit'],
     ['Niblet pulled the wagon up the hill. At the top he sat inside and pushed off with his feet.', 'What will happen next?', 'the wagon will roll down the hill', 'the wagon will fly away|Niblet will walk home|the hill will move', 'inf'],
     ['On Monday it rained. On Tuesday it was cloudy. On Wednesday the sun came out, and Bloop rode her bike.', 'When did Bloop ride her bike?', 'Wednesday', 'Monday|Tuesday|rained', 'lit'],
     ['Crisp told Dora a secret and made her promise not to tell. The next day Dora kept it to herself, even when others asked.', 'What does this show about Dora?', 'she can keep a promise', 'she told the secret to others|she forgot the secret|she likes to tell secrets', 'inf']]];
  // Append only. Existing recordings use the level and position as their ID.
  G.RC[0].push(
    ['Bloop put a cup on the mat and a map in the bag. A hat sat on the log.', 'What was in the bag?', 'a map', 'a cup|a hat|a mat', 'lit'],
    ['Crisp ran to the pond. Niblet and Jammy sat by the tent. Bloop was on the dock.', 'Who ran to the pond?', 'Crisp', 'Niblet|Jammy|Bloop', 'lit'],
    ['The red flag is by the gate. The green flag is by the tree. The blue flag is by the pond.', 'Which flag is by the tree?', 'green', 'red|blue|yellow', 'lit'],
    ['Jammy got a bun. Then he cut it. Last, he put jam on it.', 'What did Jammy do just before adding jam?', 'cut the bun', 'got the bun|ate the bun|put on jam', 'lit'],
    ['Niblet set a bell on the bench. He set a drum on the rug and a horn on the step.', 'Where did he put the drum?', 'on the rug', 'on the bench|on the step|in the bag', 'lit'],
    ['A duck swam past Bloop. A frog hopped past her. A bee flew by.', 'Which animal hopped?', 'the frog', 'the duck|the bee|the fish', 'lit'],
    ['Crisp heard a pop. His big red balloon was now a tiny scrap.', 'What happened to the balloon?', 'It burst.', 'It grew.|It flew away.|It got wet.', 'inf'],
    ['Bloop saw a flash and heard thunder. She ran inside with the picnic rug.', 'Why did she run inside?', 'A storm was near.', 'It was bedtime.|The sun came out.|The rug was lost.', 'inf'],
    ['Jammy put on mittens. He blew on his hands and zipped up his coat.', 'How did Jammy feel?', 'cold', 'hot|hungry|sleepy', 'inf'],
    ['Niblet put a seed in a pot of soil. He set the pot in the sun and got some water.', 'What will he most likely do next?', 'water the seed', 'hide the pot|eat the seed|dump the soil', 'inf'],
    ['Bloop ran up the hill twice. She sat down and took big, fast breaths.', 'Why did Bloop sit down?', 'to rest', 'to race|to eat lunch|to tie a knot', 'inf'],
    ['Crisp held a net over the pond. A fish swam in. The net had a big hole in the bottom.', 'What could the fish do?', 'slip out', 'climb a tree|build a nest|fix the hole', 'inf']
  );
  G.RC[1].push(
    ['Jammy drew a map. Bloop marked the bridge on it. Crisp added the pond, and Niblet drew a path around the pond.', 'Who added the bridge?', 'Bloop', 'Crisp|Niblet|Jammy', 'lit'],
    ['First Bloop folded a paper boat. Next she drew a star on it. She put it in the stream and watched it drift away.', 'What did Bloop do just after drawing the star?', 'set the boat in water', 'folded the boat|watched it drift|drew a star', 'lit'],
    ['Crisp checked the tent before he checked the dock. Then he found his missing scarf under the picnic table.', 'Where did Crisp look second?', 'at the dock', 'in the tent|under the table|on the trail', 'lit'],
    ['The park sign says boats may use the lake in the morning. Swimmers may use it after lunch. The lake closes at dusk.', 'When may friends swim?', 'after lunch', 'in the morning|after dusk|before breakfast', 'lit'],
    ['Niblet made two signs. The one with a leaf pointed to the woods. The one with a shell pointed to the beach.', 'Which sign led to the beach?', 'the shell sign', 'the leaf sign|both signs|neither sign', 'lit'],
    ['Bloop brought cups for juice and bowls for soup. Jammy used a big spoon to fill the bowls and a jug to fill the cups.', 'What did Jammy use to serve the soup?', 'a big spoon', 'a jug|a cup|a fork', 'lit'],
    ['The wind kept lifting the corners of the picnic blanket. Crisp set a smooth stone on each corner. The blanket stayed flat.', 'How did the stones help?', 'They held it down.', 'They dried it.|They made it wider.|They blocked the sun.', 'inf'],
    ['Bloop saw a row of tiny muddy paw prints. They led from the pond to a basket. A wet puppy poked its nose out of the basket.', 'What best explains the prints?', 'The puppy walked there.', 'Rain filled the pond.|The basket fell.|Bloop washed her shoes.', 'inf'],
    ['Niblet tried to carry every cup at once. Two fell. On the next trip he took only three cups, and none fell.', 'What did Niblet learn?', 'Carry fewer at once.', 'Use bigger cups.|Walk much faster.|Fill every cup.', 'inf'],
    ['A bee visited a yellow flower. Yellow dust stuck to its legs. At the next flower, some dust rubbed off.', 'How did the dust reach the second flower?', 'The bee carried it.', 'Rain washed it there.|The stem grew taller.|The flower moved.', 'inf'],
    ['Jammy put one ice cube in the sun and one in the shade. Soon the sunny plate held only water. The other still held ice.', 'Which cube melted faster?', 'the one in the sun', 'the one in the shade|both at once|neither cube', 'inf'],
    ['Crisp had never read to a crowd. His hands shook as he opened his book. Bloop smiled at him, and his voice grew steady.', 'Which clue shows Crisp was nervous at first?', 'His hands shook.', 'His voice grew steady.|Bloop smiled.|He had a book.', 'inf']
  );
  // Append only. Existing story IDs also identify audio and saved practice.
  G.RC[0].push(
    ['Jammy put a plum in a cup. He set the cup on a log.', 'What was in the cup?', 'a plum', 'a log|a nut|a leaf', 'lit', 'Look at what Jammy put inside. The log holds the cup.'],
    ['Bloop had a red hat. A gust blew it into a bush.', 'Where is the hat now?', 'in a bush', 'on Bloop|in a bag|on a log', 'lit', 'Read the last sentence. Where did the wind move the hat?'],
    ['Crisp ran to the dock. Bloop sat in a boat and waved.', 'Who was in the boat?', 'Bloop', 'Crisp|Jammy|Bramble', 'lit', 'Find the friend who waved.'],
    ['A bee landed on a pink bud. Then it flew to a white rose.', 'Where did the bee land first?', 'on a bud', 'on a rose|on a twig|on a rock', 'lit', 'Find the place before the word “then.”'],
    ['Bloop put on boots. She jumped in a puddle. Splash!', 'What kept her feet dry?', 'her boots', 'her hat|the puddle|the sun', 'inf', 'What did she put on before she jumped?'],
    ['Jammy ran up a hill. At the top he sat down and took a long drink.', 'How did Jammy most likely feel?', 'thirsty', 'cold|angry|scared', 'inf', 'Think of why someone takes a long drink.'],
    ['Crisp felt a drop on his nose. He opened his umbrella.', 'What most likely started?', 'rain', 'a race|a picnic|a song', 'inf', 'What can fall from the sky and make you wet?'],
    ['Bloop cut an apple in half. She gave one piece to Jammy and kept one.', 'What did Bloop share?', 'an apple', 'a plum|a pear|a peach', 'lit', 'Find the fruit Bloop cut.']
  );
  G.RC[1].push(
    ['Bloop set a cup of ice in the sun. She set another in the shade. The sunny cup filled with water first.', 'What happened faster in the sun?', 'Ice melted.', 'Water froze.|Ice grew.|The cup broke.', 'inf', 'Think about how ice turns into water.'],
    ['Crisp tied a bell to the gate. From the kitchen he heard a ring. He looked out and saw Jammy walking up the path.', 'Why did the bell ring?', 'Jammy opened the gate.', 'Crisp left the kitchen.|Jammy called out.|Crisp tied a knot.', 'inf', 'What would move the bell when a friend came in?'],
    ['Jammy planted two seeds. He watered them each day. On Friday a green tip poked out of the soil.', 'What did Jammy do before he watered the seeds?', 'He planted them.', 'He saw a sprout.|He picked a leaf.|He moved the pot.', 'lit', 'Find his first action.'],
    ['Bloop read the map. The bridge was closed, so she followed the path around the pond. She reached the picnic just in time.', 'Why did Bloop go around the pond?', 'The bridge was closed.', 'She lost her map.|She wanted to swim.|The path was closed.', 'lit', 'Find the reason just before “so.”'],
    ['The soup was too hot to taste. Crisp poured a little into a wide bowl and waited. Soon he took a bite.', 'Why did Crisp wait?', 'To let the soup cool.', 'To heat the soup.|To find a bowl.|To make more soup.', 'inf', 'What needed to change before he could eat?'],
    ['A rabbit ate the lettuce in Jammy’s garden. Jammy put a fence around the plants. The next day the rabbit stayed outside.', 'What problem did the fence solve?', 'It kept the rabbit out.', 'It watered the plants.|It fed the rabbit.|It made more shade.', 'inf', 'Compare where the rabbit was before and after.'],
    ['Bloop drew a star on the bag of nuts and a moon on the bag of seeds. Crisp wanted to feed seeds to the birds.', 'Which bag should Crisp take?', 'the moon bag', 'the star bag|both bags|neither bag', 'inf', 'Match what the birds need to the mark on its bag.'],
    ['Jammy made a paper boat. Water leaked through a small hole. He covered the hole with tape and tried again. This time the boat stayed dry inside.', 'Which detail shows the repair worked?', 'The inside stayed dry.', 'He found a hole.|He got some tape.|He made a boat.', 'inf', 'Look for the result after Jammy used tape.']
  );
  // Append only. Saved sequences and narration files use these indices.
  G.clueStart = G.RC.map(level=>level.length);
  G.RC[0].push(
    ["Jammy set a red cup by the jug. A blue cup sat on the rug.", "Which cup was by the jug?", "the red cup", "the blue cup|both cups|neither cup", "lit", "Read the line with the word jug."],
    ["Bloop hung a hat on a peg. Then she put her wet boots in a tub.", "What went in the tub?", "the boots", "the hat|the peg|the rug", "lit", "Find the word wet."],
    ["Crisp dug a hole. He put a seed in it. Then he covered the seed with dirt.", "What did Crisp do just before he put in the seed?", "He dug a hole.", "He covered it.|He picked a leaf.|He got a cup.", "lit", "Go back one step from planting the seed."],
    ["A gust blew the map off the mat. Bloop put a rock on each end of the map.", "Why did Bloop use rocks?", "to hold the map down", "to draw a road|to clean the mat|to hide the trail", "inf", "What did the wind do?"],
    ["Jammy saw tiny tracks in the mud. A duck waddled away, leaving more of the same tracks.", "Who made the tracks?", "a duck", "a cat|a dog|a frog", "inf", "Who left more tracks?"],
    ["Crisp packed a pan and a pot. The pot had a lid. The pan did not.", "What had a lid?", "the pot", "the pan|both items|neither item", "lit", "Look at the second sentence."],
    ["The bell rang. Bloop ran to the gate. Jammy waved from the path.", "Who waved?", "Jammy", "Bloop|Crisp|Crunch", "lit", "Find the action word waved."],
    ["Crisp put a scarf on his snow pal. At noon only the scarf and a puddle were left.", "What happened to the snow pal?", "It melted.", "It grew taller.|It ran home.|It put on a hat.", "inf", "Think about where the water came from."],
    ["Bloop cut a pear. She gave a slice to Crisp. She put the rest in a tin.", "What did Crisp get?", "a slice of pear", "a tin|a whole pear|a cup of juice", "lit", "Find the part about giving."],
    ["Jammy held a net over the pond. A frog leaped out with a splash. Drops ran down his face.", "Why was Jammy wet?", "The frog splashed him.", "He took a bath.|It snowed.|He spilled milk.", "inf", "Which action moved the water?"],
    ["Crunch set out a kite. Its tail lay still. Even the leaves on the trees did not move.", "What did Crunch need to fly the kite?", "wind", "rain|a new tail|more leaves", "inf", "Why were the leaves still?"],
    ["The pals ate near a log. They played tag by the pond. They read under a tree.", "Where did they play tag?", "by the pond", "near the log|under the tree|in a tent", "lit", "Look for the words played tag."]
  );
  G.RC[1].push(
    ["Bloop marked the trail with bits of bread. On the way back she found birds pecking at the last bit. Next time she used bright stones.", "Why were stones a better choice?", "Birds would leave them.", "Birds could eat them.|They would float.|They would grow.", "inf", "What happened to the bread?"],
    ["Jammy rinsed the berries before he sliced them. He mixed the slices into yogurt and put the bowl on ice.", "What happened right after he sliced the berries?", "He mixed them in.", "He rinsed them.|He picked them.|He chilled the bowl.", "lit", "Find the step between slicing and chilling."],
    ["Two signs stood at the fork. The short trail crossed a stream. The long trail stayed dry. Crisp had a hole in his boot and took the long trail.", "What did Crisp want to avoid?", "a wet foot", "a long walk|a dry path|a fork in the trail", "inf", "How could a hole in a boot cause trouble?"],
    ["Crunch set out a bowl of water for a pup. The pup sniffed it and ran to the shade. Crunch moved the bowl there. The pup drank.", "Where did the pup drink?", "in the shade", "on the trail|in a stream|by the gate", "lit", "What place does there mean?"],
    ["Bloop and Jammy each made a paper fan. Bloop folded her paper many times. Jammy rolled his into a tube. Only Bloop could spread hers wide.", "How were the two fans alike?", "Both used paper.", "Both spread wide.|Both were tubes.|Both had folds.", "lit", "Read the first sentence to see what they shared."],
    ["Crisp saw a long line at the lemonade stand. He set out another jug and helped fill cups. Soon the last pal had a drink.", "What problem did Crisp help solve?", "a long wait", "a lost cup|a broken jug|a sour drink", "inf", "Why would a second helper be useful?"],
    ["Jammy put a dry cloth under the basket. After lunch the cloth was sticky. A jar of honey lay on its side with the lid off.", "What most likely made the cloth sticky?", "Honey leaked out.", "Rain fell on it.|The cloth dried.|The basket moved.", "inf", "Which container was open?"],
    ["Bloop heard a tapping inside the tent. She peeked in and saw a branch brushing the cloth each time the wind blew.", "What made the tapping sound?", "a branch", "a bird|a tent peg|a falling cup", "lit", "What touched the tent?"],
    ["Crunch practiced a new pass. His first throw fell short. He tried again and again. At last the ball sailed into Bloop’s paws.", "Which detail shows Crunch kept trying?", "He threw it many times.", "Bloop had paws.|The ball fell short.|He had a ball.", "inf", "Look for a phrase that means he repeated an action."],
    ["The pals planned to eat outside. Dark clouds rolled in. They carried the food onto a covered porch just before the rain began.", "Why did the pals change their plan?", "They expected rain.", "The food was gone.|The sun was hot.|The porch was wet.", "inf", "What warning did the sky give them?"],
    ["Jammy sent a note asking for a spoon. Crisp brought a fork instead. Jammy pointed to the soup and Crisp hurried back to the basket.", "What will Crisp probably bring next?", "a spoon", "another fork|a kite|a blanket", "inf", "Reread the request in the note."],
    ["Bloop planted beans in two pots. She watered both each day. One pot stood in the sun and one stood in a dark shed.", "What was different about the two pots?", "the light they got", "the kind of seed|how often she watered|who planted them", "lit", "Compare the places where the pots stood."]
  );
  G.RC[0].push(
    ["Pip put a cup on a log. A bug fell in. Pip tipped the cup and the bug ran off.", "How did Pip help the bug?", "tipped the cup", "hid the cup|moved the log|ran off", "lit", "Read the last line. Which action let the bug get out?"],
    ["A red flag hung on a pole. It did not move. Then it flapped and a hat blew off.", "What made the flag flap?", "the wind", "the pole|the hat|the sun", "inf", "Look for another thing that moved at the same time."],
    ["Bloop got a bag. She put a plum in it. Then she sat on the rug.", "What did Bloop do just before she sat down?", "packed a plum", "got a bag|ate a plum|rolled the rug", "seq", "Find the action between getting the bag and sitting down."],
    ["Jammy set out two bowls. One was for soup. The small one was for dip.", "What went in the small bowl?", "dip", "soup|a spoon|a cup", "lit", "Find the line that tells you the size."],
    ["Crisp saw a wet path. He took off his socks and rolled up his pants.", "What will Crisp likely do next?", "walk in water", "put on socks|go to bed|read a book", "inf", "Think about what he is trying to keep dry."],
    ["Pip saw a nest in a tree. A bird flew out of it and landed on a rock.", "Where was the bird at the end?", "on a rock", "in the nest|under a leaf|in a pond", "seq", "Follow the bird to the place where it landed."],
    ["Bloop put ice in a cup. She left it in the sun. Soon the cup held only water.", "What happened to the ice?", "It melted.", "It froze.|It grew.|It fell out.", "inf", "Think about what heat does to ice."],
    ["Jammy had a blue pen and a red pen. The red pen ran out of ink. She wrote with the other pen.", "Which pen did Jammy use to write?", "the blue pen", "the red pen|both pens|neither pen", "inf", "Rule out the pen that could no longer make marks."]
  );
  G.RC[1].push(
    ["Crisp hung a bell over the path to the stand. He could hear it from the kitchen each time a pal came in.", "Why did Crisp hang the bell?", "to hear visitors", "to call birds|to stir juice|to tell the time", "inf", "What happens each time the bell rings?"],
    ["Pip filled a jar with sand. Bloop filled a jar of the same size with pebbles. Water slipped into the spaces between the pebbles.", "What let water into the second jar?", "gaps in the rocks", "a hole in the lid|sand in the jar|a larger jar", "lit", "Look for a word that means gaps."],
    ["Jammy set a timer before baking the rolls. When it rang, she checked the rolls. They were still pale, so she gave them more time.", "Why did Jammy keep baking?", "They looked raw.", "The timer broke.|She lost a roll.|She forgot them.", "inf", "Which detail describes how the rolls looked?"],
    ["Bloop drew a map of the trail. First she marked the bridge. She drew the pond next and added the cave last.", "What did Bloop draw just after the bridge?", "the pond", "the cave|the bridge|the gate", "seq", "Use the words first, next and last to order the places."],
    ["Pip tried to carry all the cups at once. They tumbled into the grass. On the next trip, Pip carried just three.", "What did Pip learn?", "Take smaller loads.", "Use taller cups.|Walk faster.|Avoid the grass.", "inf", "Compare the two trips. What changed?"],
    ["The path by the lake was short but muddy. The hill path was longer and dry. Crisp wanted to keep his new shoes clean.", "Which path will Crisp probably choose?", "the hill path", "the lake path|both paths|a muddy trail", "inf", "Which feature of a path matters most to Crisp?"],
    ["Jammy poured juice into a tall cup. Then she poured all of it into a wide bowl. No juice spilled, but the juice looked lower.", "What stayed the same?", "how much juice", "the container|the liquid level|the cup shape", "inf", "Did Jammy add any juice or take any away?"],
    ["Bloop made a sign for the picnic. From across the field, Pip could not read it. Bloop painted the words again with a wider brush.", "What problem was Bloop trying to solve?", "hard to see words", "a missing brush|a wet field|a crooked sign", "inf", "What could Pip tell from far away?"]
  );
  // Append only. Existing IDs identify saved attempts and narration.
  G.RC[0].push(
    ["Pip set out three cups. Bloop put four straws beside them.", "How many cups did Pip set out?", "three", "one|two|four", "lit", "Find the number just before cups."],
    ["Two ducks swam by the dock. Five frogs sat on a log.", "How many frogs sat on the log?", "five", "two|three|four", "lit", "Read the line about the frogs."],
    ["Bloop likes to swim in the lake. Pip likes to fish from the dock.", "What does Pip like to do?", "fish", "swim|dive|row", "lit", "Find the action in the line about Pip."],
    ["Pip held a fork and a spoon. He put the fork down and ate his soup.", "Which tool did Pip use?", "the spoon", "the fork|a straw|a cup", "inf", "Which tool is still in his hand?"],
    ["Pip and Bloop were alone at the pond. Pip sat on the bank. Bloop came out of the water with wet hair.", "Who went for a swim?", "Bloop", "Pip|both pals|neither pal", "inf", "Look for a sign that someone was in the pond."],
    ["Jammy and Crisp came to the picnic. Jammy held a kite. Crisp had a streak of red paint on his paw. The red sign was still wet.", "Who most likely painted the sign?", "Crisp", "Jammy|Pip|Bloop", "inf", "Who has a mark that matches the sign?"]
  );
  G.RC[1].push(
    ["The pals picked berries in the morning. They made jam after lunch and washed the jars before bed.", "When did the pals make jam?", "after lunch", "in the morning|before bed|at sunrise", "lit", "Find the time beside the words made jam."],
    ["Pip could not find his little pup. He searched the whole park. When he spotted the pup asleep under the wagon, he let out a long sigh and smiled.", "How did Pip feel when he found the pup?", "relieved", "worried|angry|lonely", "inf", "Think about how the search ended."],
    ["Crisp filled a blue bucket with sand. Bloop filled a yellow bucket with sand. The buckets had different handles.", "How were the buckets alike?", "Both held sand.", "Both were blue.|Both were yellow.|Both had the same handle.", "lit", "Look for what went inside each bucket."],
    ["Bloop heard a whistle. She showed her ticket to the conductor and climbed aboard. Soon the wheels rolled along the tracks.", "Where was Bloop riding?", "on a train", "on a boat|in a wagon|on a bus", "inf", "What kind of ride needs tracks?"],
    ["Pip chose two books from a shelf. A helper scanned his card and told him to bring the books back in two weeks.", "Where was Pip most likely visiting?", "a library", "a toy shop|a bakery|a bookshop", "inf", "Where can you borrow books and return them?"],
    ["Jammy had one dry seat under the shelter. When a tired pal arrived in the rain, Jammy stood up and offered the seat.", "What does this show about Jammy?", "Jammy is thoughtful.", "Jammy is impatient.|Jammy dislikes sharing.|Jammy is forgetful.", "inf", "Think about who benefited from the offer."]
  );
  // Interleave old and new passages, including any beyond the last group.
  G.storyDeck = function(level) {
    const pool=[], start=G.clueStart[level], size=G.RC[level].length;
    let next=start;
    for(let i=0;i<start;i++){
      if(i%3===0 && next<size)pool.push(next++);
      pool.push(i);
    }
    while(next<size)pool.push(next++);
    return pool.filter(i=>!G.RC_RETIRED[level].includes(i));
  };
  G.rcWrong = function (r) { return r[3].split('|'); };
  // 12/14: two older stories mention a cake / eggs; their recorded clips stay (numbers are kept) but the stories are no longer picked
  G.RC_RETIRED = { 0: [7], 1: [5] };
  // One-based sentence containing a useful clue, keyed by permanent passage ID.
  // An inference may still require combining it with the surrounding sentences.
  G.clueSentence = [
    [1,2,2,2,3,1,1,null,2,1, 1,2,4,2,1,1,2,2,2,2,
     2,2,1,1,1,2,2,2,2,2, 1,2,2,2,3,1,2,2,1,1,
     2,2,1, 1,2,1,1,2,2,3,2,2,2,3,2, 3,3,2,3,2,2,2,2, 1,2,2,2,3,3],
    [1,2,1,2,1,null,2,2,2,2, 3,1,1,1,3,1,2,1,2,3,
     2,2,3,2,2,3,1,2,3,2, 3,3,3,2,2,2,3,3,1,2,
     1,3,1,4, 2,2,4,2,1,1,3,2,3,2,1,3, 2,3,3,3,3,3,3,2, 2,3,2,3,2,2]
  ];
  // Group by the reasoning needed to answer, not the first question word.
  // Keep an implied location separate from a place named in the passage.
  const readingGroups=[
    {
      place:[8,12,20,27,36,38,54,60], character:[2,19,24,28,37,49],
      quantity:[9,63,64], order:[26,45,57], action:[1,55,65],
      object:[10,11,13,22,23,35,42,44,48,51,58], attribute:[0,25,43],
      feeling:[3,4,16,31,40], prediction:[5,18,21,32,34,59],
      cause:[6,14,15,17,30,33,39,46,52,56], outcome:[29,41,50,61],
      inferCharacter:[47,67,68], inferObject:[53,62,66]
    },
    {
      place:[1,9,20,26,47], character:[8,10,24], time:[22,27,64],
      order:[2,12,16,25,38,45,59], object:[18,28,29], compare:[48,55,66],
      statedCause:[39,51,57], inferPlace:[4,67,68], feeling:[3,19,65],
      prediction:[7,17,21,54,61], trait:[14,23,69], lesson:[32,60],
      cause:[0,6,11,13,15,31,33,37,40,44,50,53,56,58],
      solution:[30,41,42,46,49,63], evidence:[35,43,52],
      inferComparison:[34,36,62]
    }
  ];
  const skills=readingGroups.map(groups=>{
    const byId=[];
    for(const [skill,ids] of Object.entries(groups)){
      for(const id of ids)byId[id]=skill;
    }
    return byId;
  });
  G.readingSkill=(L,id)=>skills[L]?.[id];
  function readingRow(x,L){
    return x.skill==='word:story'+L || (x.skill==='comprehension' &&
      String(x.level).split('/')[0]===String(L) && Number.isInteger(x.sequence));
  }
  G.readingChecks=function(p,L,game){
    return A.PracticeEvidence.reviewState(p,'reading',x=>readingRow(x,L) && G.readingSkill(L,x.sequence),game,L);
  };
  G.readingReview=function(p,L,game){
    if(!p || p.guest || !A.Ladder?.on(p) || p.levels?.reading==='off' || !A.PracticeEvidence)return;
    const E=A.PracticeEvidence;
    const last=E.recent(p).findLast(x=>readingRow(x,L));
    if(last && last.day===A.today() && !last.ok && G.readingSkill(L,last.sequence))return last;
    return G.readingChecks(p,L,game).due;
  };
  G.sameReadingTask=function(L,id,previous){
    const skill=G.readingSkill(L,id);
    return !!skill && id!==previous && skill===G.readingSkill(L,previous) &&
      G.RC[L][id][2]!==G.RC[L][previous][2];
  };
  function recentStories(p,L){
    return A.PracticeEvidence.trailHistory(p).filter(x=>readingRow(x,L)).slice(-12);
  }
  G.nextStory=function(p,L){
    const pool=G.storyDeck(L), past=recentStories(p,L);
    const review=G.readingReview(p,L,'word'), last=past.at(-1), prior=past.at(-2);
    // Resume the normal route after a focused example, even if that check
    // was difficult too. Do not chain a run of the same question type.
    const checking=prior?.ok===false && G.sameReadingTask(L,last.sequence,prior.sequence);
    const start=pool.indexOf((checking?prior:last)?.sequence)+1;
    const fresh=pool.slice(start).concat(pool.slice(0,start))
      .filter(id=>!past.some(x=>x.sequence===id));
    const delayed=review && review.day!==A.today();
    if(review && (delayed || !checking)){
      const matches=fresh.filter(id=>G.sameReadingTask(L,id,review.sequence));
      // Small groups may have no unseen examples left. On a later day
      // allow an older passage, never today's work or the last passage.
      if(delayed && !matches.length){
        for(const {sequence:id} of past){
          if(id!==last?.sequence && G.sameReadingTask(L,id,review.sequence) &&
            !past.some(x=>x.sequence===id && x.day===A.today()))matches.push(id);
        }
      }
      return matches.find(id=>id!==lastStory[L]) ?? matches[0] ?? fresh[0];
    }
    // A familiar word can ease the transition into an unseen passage.
    // Keep the selected reading level, review order and comprehension score.
    if(!checking && p && !p.guest && p.levels?.reading!=='off' && A.Ladder?.on(p)){
      const E=A.PracticeEvidence;
      const rows=E.recent(p).slice(-12);
      const after=rows.findLastIndex(r=>readingRow(r,L));
      const wins=new Set(rows.slice(after+1).filter(r=>r.ok && !r.help && r.link!=null &&
        ['word','hoops','bubble'].includes(r.game) && ['Read','Spell','Letter'].includes(r.topic)).map(r=>r.link));
      if(wins.size){
        for(const id of fresh.slice(0,10)){
          const [text,,answer]=G.RC[L][id];
          const answerWords=String(answer).toLowerCase().match(/[a-z]+/g)||[];
          const words=text.toLowerCase().match(/[a-z]+/g)||[];
          if(words.some(w=>w.length>=3 && !answerWords.includes(w) && wins.has(E.wordFingerprint(w))))return id;
        }
      }
    }
    return fresh[0];
  };
  // One deck per level for this play session. No new saved player data.
  var decks = [], lastStory = [];
  const offered=new WeakSet();
  G.rcPick = function (L) {
    if (!decks[L] || !decks[L].length) {
      var ids = G.RC[L].map(function (_,i) { return i; }).filter(function (i) {
        return G.RC_RETIRED[L].indexOf(i) < 0;
      });
      decks[L] = A.shuffle(ids);
      if (ids.length > 1 && ids[ids.length-1] === lastStory[L]) ids.unshift(ids.pop());
    }
    // Transfer at most once per missed passage in this session. Move an
    // unused card to the front without replacing or duplicating any card.
    const p=A.Store?.active?.(), review=G.readingReview(p,L);
    if(review && !offered.has(review)){
      const deck=decks[L], past=recentStories(p,L);
      const i=deck.findIndex(id=>id!==lastStory[L] && !past.some(x=>x.sequence===id) &&
        G.sameReadingTask(L,id,review.sequence));
      if(i>=0){
        deck.push(deck.splice(i,1)[0]);
        offered.add(review);
      }
    }
    return (lastStory[L] = decks[L].pop());
  };


  add('skill_longvowel', 'Long vowels! A silent e at the end makes the vowel say its name: cap, cape. Two vowels can team up too: rain, tree, boat.');
  add('skill_sight3', 'Big kid sight words! Second and third grade words.');
  add('skill_homophones', 'Homophones! Words that sound the same but are spelled differently, like to, two and too.');
  add('skill_affixes', 'Word parts! Un means not. Re means again. Ful means full of. Less means without.');
  add('skill_comprehension', 'Reading stories! Read the story, then answer the question.');
  add('skill_passages', 'Reading passages! Read the passage, then answer the questions.');
  add('rule_find_word', 'Munch the word', '+ word (the choices are never read aloud)');
  add('q_which_word', 'Which word is', '+ word'); add('rule_homophone', 'Munch the word that fits the sentence!'); add('rule_comprehension', 'Read the story. Munch the answer!');
  G.HOMO.forEach(function (h, i) { add('hom_' + i, h[0].replace('___', h[1].charAt(0).toUpperCase() === h[1].charAt(0) ? h[1] : h[1]).replace(/^./, function (c) { return c.toUpperCase(); }), 'homophone sentence (sounds the same whichever word fits)'); });
  G.AFFIX.forEach(function (lv) { lv.forEach(function (a) { add('aff_' + a[0], 'Which word means ' + a[1] + '?'); }); });
  G.RC.forEach(function (lv, L) { lv.forEach(function (r, i) { add('rc_' + L + '_' + i, r[0] + ' ' + r[1], 'reading passage + question (answers are not read aloud)'); add('rcq_' + L + '_' + i, r[1], 'story question only (when "Read stories aloud" is off)'); }); });
  G.LONG.forEach(function (lv) { Object.keys(lv).forEach(function (w) { wl(w); lv[w].forEach(wl); }); });
  G.DOLCH2.concat(G.DOLCH3).forEach(function (w) { add(A.SightWords.lineId(w), w, 'Dolch 2nd / 3rd grade sight word'); });

  /* ---------- Story mode: Pretzel Grove (a second side trip, one stop per 1st-grade skill, open from the start) ---------- */
  if (A.Story && A.Story.addArea) A.Story.addArea({ id: 'wordwoods', name: 'Pretzel Grove', emoji: '🧇', friend: 'corn', bg: '#bfe6a8', stroke: '#8fcf78', x: 85, y: 96, side: true,
    stops: words('cvc longvowel sight3 homophones affixes comprehension'), skill: 'cvc',
    beat: "Hello, reader! Welcome to Pretzel Grove. Every waffle tree here has a word on it. Let's read them and munch them!" });
})(window.Arcade);
