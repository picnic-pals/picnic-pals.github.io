// Spelling Basketball levels (phases 1-3): stage 1 pictures and pre-K/K support, ladder up to 13, stages 9-13, old saves keep their place.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('../audio/voice-tts/manifest.js');
require('../games/hoops/hoops-core.js');
global.document={addEventListener(){}};
global.addEventListener=()=>{};
require("../js/core/storage.js");
require('../js/core/progress.js');
const K = Arcade.Hoops, P = Arcade.Progress;
const words = K.allWords();

// counts
assert.equal(words.length, 713);
assert.equal(new Set(words.map(o => o.w)).size, words.length);
assert.equal(K.MAXST, 13);
assert.equal(K.TOPST, 13);
assert.deepEqual(K.STAGES.filter(st => st && st.words.length).map(st => st.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
assert.equal(P.DEF.hoops.max, 13);
assert.equal(K.STAGES[1].words.length, 77);
assert.equal(K.STAGES[9].words.length, 43);
for (const w of ['egg', 'ball', 'bell']) assert.ok(K.BY[w] && K.BY[w].stage === 1 && K.BY[w].pic, w);
for (const w of 'bug bun cub pup gum rug mop tub mud ham can top'.split(' ')) {
  assert.ok(K.BY[w].pic && fs.existsSync(K.BY[w].pic), 'picture for ' + w);
}
assert.ok(K.STAGES[1].words.filter(o => o.pic).length >= 45);

// every word has a clip, every picture exists
for (const o of words) {
  const id = K.wordPart(o.w).id;
  assert.ok(id && fs.existsSync('audio/voice-tts/' + ARCADE_TTS_MANIFEST.files[id]), 'clip ' + o.w);
  if (o.pic) assert.ok(fs.existsSync(o.pic), o.pic);
}

// stage 9: ending info matches the spelling, base pictures are reused
const build = {
  s: e => e.base + 's', es: e => e.base + 'es', ed: e => e.base + 'ed', ing: e => e.base + 'ing',
  double: e => e.base + e.base.slice(-1) + e.add, drop: e => e.base.slice(0, -1) + e.add,
  y: e => e.base.slice(0, -1) + 'i' + e.add, ys: e => e.base.slice(0, -1) + 'i' + e.add, keep: e => e.base + e.add
};
const rules = new Set();
for (const o of K.STAGES[9].words) {
  assert.ok(o.end && build[o.end.rule], o.w);
  assert.equal(build[o.end.rule](o.end), o.w);
  assert.equal(o.w, o.end.base.slice(0, o.end.rule === 'drop' || o.end.rule === 'y' || o.end.rule === 'ys' ? -1 : undefined) + (o.end.rule === 'double' ? o.end.base.slice(-1) : '') + (['y','ys'].includes(o.end.rule) ? 'i' : '') + o.end.add);
  rules.add(o.end.rule);
  const h = K.endingHint(o);
  assert.equal(h.chip, o.end.base + ' + ' + o.end.add);
  assert.ok(h.say.id && fs.existsSync('audio/voice-tts/' + ARCADE_TTS_MANIFEST.files[h.say.id]), 'rule clip ' + o.w);
  assert.ok(!h.text.toLowerCase().includes(o.w), 'rule does not spell ' + o.w);
}
assert.deepEqual([...rules].sort(), ['double', 'drop', 'ed', 'es', 'ing', 'keep', 's', 'y', 'ys']);
assert.equal(K.endingHint(K.BY.hopping).chip, 'hop + ing');
assert.equal(K.endingHint(K.BY.cat), null);
for (const [w, pic] of [['cats', K.BY.cat.pic], ['bugs', K.BY.bug.pic], ['boxes', K.BY.box.pic]]) assert.equal(K.BY[w].pic, pic, w);

// pre-K / K: pictured stage 1 words first, 2 extra tiles; grade 1 keeps 3 extra tiles
for (const band of ['pk', 'k']) {
  const p = { levels: { reading: band } };
  K.data(p).stage = 1;
  for (let i = 0; i < 30; i++) {
    const r = K.newRound(p); const w = K.nextWord(p, r);
    assert.equal(w.stage, 1);
    assert.ok(w.o.pic, band + ' pictured first: ' + w.w);
    assert.equal(K.tiles(w.w, null, 1, p).length, w.w.length + 2);
  }
}
{
  const p = { levels: { reading: '1' } };
  assert.equal(K.tiles('cat', null, 1, p).length, 6);
  assert.equal(K.tiles('cat', null, 1).length, 6);
}

// old save: stages, rotations and delayed recall survive, and nobody is moved
for (let st = 1; st <= 13; st++) {
  const seen = K.STAGES[st].words.slice(0, 5).map(o => o.w);
  const old = { games: { hoops: { v: 1, stage: st, rounds: 4, words: 30, recent: seen.slice(0, 2), seen: { [st]: seen.slice() },
    revisit: { [seen[0]]: { due: 1, recalled: false } } } }, prog: { v: 1, games: { hoops: { lvl: st, best: st, recent: [], since: 0, missRun: 0 } } } };
  const d = K.data(old);
  assert.equal(d.stage, st, 'saved stage ' + st);
  assert.deepEqual(d.seen[st], seen);
  assert.deepEqual(d.revisit[seen[0]], { due: 1, recalled: false });
  P.sync(old, 'hoops', d.stage);
  assert.equal(P.level(old, 'hoops'), st);
}

// Each stage steps up to the next one; stage 13 is the top.
function climb(stage, stopAtChange = false) {
  const p = { games: { hoops: { v: 1, stage, rounds: 5, recent: [] } } };
  for (let i = 0; i < 14; i++) {
    const r = K.newRound(p);
    while (!K.roundOver(r)) {
      const w = K.nextWord(p, r);
      assert.ok(K.STAGES[w.stage], 'word from an existing stage');
      K.wordDone(p, r, w, true);
      if (stopAtChange && K.data(p).stage !== stage) return K.data(p).stage;
    }
  }
  return K.data(p).stage;
}
assert.equal(climb(8, true), 9);
assert.equal(climb(9, true), 10);
assert.equal(climb(10, true), 11);
assert.equal(climb(11, true), 12);
assert.equal(climb(12, true), 13);
assert.equal(climb(11), 13);
assert.equal(climb(13), 13);
assert.equal(climb(9), 13);
assert.equal(K.playStage(12), 12);
assert.equal(K.playStage(13), 13);
assert.equal(K.playStage(14), 13);
for (const [from, to] of [[9, 10], [10, 11], [11, 12], [12, 13], [13, 13]]) {
  const d = K.data({}); d.stage = from;
  for (let i = 0; i < 6; i++) K.noteFirstTry(d, true, from, null);
  assert.equal(d.stage, to, 'no-player step from ' + from);
}
// no-player rule path also stops at the top built stage
{
  const d = K.data({}); d.stage = 13;
  for (let i = 0; i < 12; i++) K.noteFirstTry(d, true, 13, null);
  assert.equal(d.stage, 13);
}
// Shared progress rule: six right first tries move stages 11 and 12 up.
for (const from of [11, 12]) {
  const d = K.data({}); d.stage = from;
  const p = { games: { hoops: d } };
  for (let i = 0; i < 5; i++) K.noteFirstTry(d, true, from, p);
  assert.equal(d.stage, from, 'stays before six answers at ' + from);
  K.noteFirstTry(d, true, from, p);
  assert.equal(d.stage, from + 1, 'six right answers move up from ' + from);
}

// bonus word: the next stage's word; at the top stage (13) a harder word from stage 13
{
  const p = {};
  for (const st of [8, 9, 10, 11, 12]) {
    K.data(p).stage = st;
    assert.equal(K.bonusWord(p, K.newRound(p)).stage, st + 1);
  }
  K.data(p).stage = 13;
  const b = K.bonusWord(p, K.newRound(p));
  assert.equal(b.stage, 13);
  assert.equal(b.w.length, 6, 'hard bonus word ' + b.w);
}
// delayed recall still brings back a missed stage 1 word later, and stage 9 words can be queued too
{
  let day = 1; Arcade.Ladder = { dayN: () => day };
  const p = {}; K.data(p).stage = 9;
  K.data(p).revisit.hopping = { due: 1, recalled: false };
  const r = K.newRound(p);
  assert.equal(K.nextWord(p, r).w, 'hopping');
}
// stage 10: closed compound words, each with a picture; stage 11: soft c or soft g
assert.equal(K.STAGES[10].name, 'Compound words');
assert.equal(K.STAGES[11].name, 'Soft c and g');
const compounds = {
  "sunflower": [
    "sun",
    "flower"
  ],
  "cupcake": [
    "cup",
    "cake"
  ],
  "ladybug": [
    "lady",
    "bug"
  ],
  "jellyfish": [
    "jelly",
    "fish"
  ],
  "butterfly": [
    "butter",
    "fly"
  ],
  "toothbrush": [
    "tooth",
    "brush"
  ],
  "pineapple": [
    "pine",
    "apple"
  ],
  "watermelon": [
    "water",
    "melon"
  ],
  "football": [
    "foot",
    "ball"
  ],
  "snowflake": [
    "snow",
    "flake"
  ],
  "basketball": [
    "basket",
    "ball"
  ],
  "baseball": [
    "base",
    "ball"
  ],
  "pancake": [
    "pan",
    "cake"
  ],
  "seashell": [
    "sea",
    "shell"
  ],
  "sunglasses": [
    "sun",
    "glasses"
  ],
  "backpack": [
    "back",
    "pack"
  ],
  "starfish": [
    "star",
    "fish"
  ],
  "bathtub": [
    "bath",
    "tub"
  ],
  "raincoat": [
    "rain",
    "coat"
  ],
  "sandbox": [
    "sand",
    "box"
  ],
  "goldfish": [
    "gold",
    "fish"
  ],
  "doghouse": [
    "dog",
    "house"
  ],
  "treehouse": [
    "tree",
    "house"
  ],
  "mailbox": [
    "mail",
    "box"
  ],
  "hedgehog": [
    "hedge",
    "hog"
  ],
  "sailboat": [
    "sail",
    "boat"
  ],
  "notebook": [
    "note",
    "book"
  ],
  "bookshelf": [
    "book",
    "shelf"
  ],
  "playground": [
    "play",
    "ground"
  ],
  "waterfall": [
    "water",
    "fall"
  ],
  "armchair": [
    "arm",
    "chair"
  ],
  "dragonfly": [
    "dragon",
    "fly"
  ]
};
const pictured11 = ["city", "mice", "circle", "rice", "fence", "juice", "giant", "cage", "gem", "giraffe"];
assert.deepEqual(K.STAGES[10].words.map(o => o.w), Object.keys(compounds));
assert.equal(K.STAGES[10].words.length, 32);
assert.equal(K.STAGES[11].words.length, 32);
for (const st of [12, 13]) assert.equal(K.STAGES[st].words.length, 32, 'stage ' + st + ' word count');
for (const st of [10, 11]) {
  for (const o of K.STAGES[st].words) {
    assert.equal(o.stage, st);
    assert.equal(ARCADE_TTS_MANIFEST.files[K.wordPart(o.w).id], 'reader_' + o.w + '.mp3', 'reader clip ' + o.w);
    assert.ok(fs.statSync('audio/voice-tts/reader_' + o.w + '.mp3').size > 1000, o.w);
    assert.ok(typeof o.clue === 'string' && o.clue.length > 5 && !o.clue.includes('___'), 'clue ' + o.w);
    assert.ok(!o.clue.toLowerCase().includes(o.w), 'clue gives away ' + o.w);
    assert.equal(K.endingHint(o), null, o.w);
    const expectedPic = st === 10 || pictured11.includes(o.w);
    assert.equal(!!o.pic, expectedPic, 'picture expected for ' + o.w);
    if (o.pic) {
      const png = fs.readFileSync(o.pic);
      assert.equal(png.subarray(1, 4).toString(), 'PNG', o.pic);
    }
    // Reuse an existing picture-word icon whenever one is available.
    const existing = ['colors', 'rhymes', 'words', 'words2'].map(dir => 'art/icons/picture_words/' + dir + '/' + o.w + '.png').filter(f => fs.existsSync(f));
    if (existing.length) assert.ok(existing.includes(o.pic), 'existing picture for ' + o.w);
  }
  const p = { games: { hoops: { v: 1, stage: st, rounds: 3, recent: [] } } };
  const r = K.newRound(p), w = K.nextWord(p, r);
  assert.equal(w.stage, st);
}
for (const [w, parts] of Object.entries(compounds)) {
  assert.equal(parts.length, 2, w);
  assert.equal(parts.join(''), w, w);
}
const softC = [], softG = [];
for (const o of K.STAGES[11].words) {
  assert.match(o.w, /[cg][eiy]/, o.w);
  if (/c[eiy]/.test(o.w)) softC.push(o.w);
  if (/g[eiy]/.test(o.w.replace('magic','')) || ['giant','cage','page','gem','giraffe'].includes(o.w)) softG.push(o.w);
}
assert.deepEqual([K.BY.ice.stage, K.BY.face.stage, K.BY.pencil.stage], [4, 4, 8]);
for (const w of ['city', 'giant', 'mice', 'cage']) assert.equal(K.BY[w].stage, 11);
assert.ok(softC.length >= 14 && softG.length >= 14, 'balanced soft c and soft g');


// Stages 12 and 13: every word and every meaning clue has a recorded clip.
const vm = require('node:vm');
const leWords = ["bubble", "bottle", "puddle", "kettle", "beetle", "noodle", "pickle", "puzzle", "maple", "eagle", "marble", "waffle", "triangle", "sparkle", "needle", "saddle", "pebble", "whistle", "paddle", "bicycle", "icicle", "rattle", "ladle", "jungle", "cradle", "giggle", "uncle", "little", "middle", "wiggle", "snuggle", "handle"];
const lePictures = {"bubble": "art/icons/picture_words/words2/bubble.png", "bottle": "art/icons/picture_words/words2/bottle.png", "puddle": "art/icons/picture_words/words2/puddle.png", "kettle": "art/icons/picture_words/words2/kettle.png", "beetle": "art/icons/picture_words/words2/beetle.png", "noodle": "art/icons/picture_words/words2/noodle.png", "pickle": "art/icons/picture_words/words2/pickle.png", "puzzle": "art/icons/picture_words/words2/puzzle.png", "maple": "art/icons/scenery/maple_leaf.png", "eagle": "art/icons/animals/eagle.png", "marble": "art/icons/picture_words/words2/marble.png", "waffle": "art/icons/food/waffle.png", "triangle": "art/icons/chrome/red_triangle.png", "sparkle": "art/icons/chrome/sparkle.png", "needle": "art/icons/picture_words/words2/needle.png", "saddle": "art/icons/picture_words/words2/saddle.png", "pebble": "art/icons/picture_words/words2/pebble.png", "whistle": "art/icons/picture_words/words2/whistle.png", "paddle": "art/icons/picture_words/words2/paddle.png", "bicycle": "art/icons/picture_words/words2/bicycle.png", "icicle": "art/icons/picture_words/words2/icicle.png", "rattle": "art/icons/picture_words/words2/rattle.png", "ladle": "art/icons/picture_words/words2/ladle.png", "jungle": "art/icons/picture_words/words2/jungle.png", "cradle": "art/icons/picture_words/words2/cradle.png", "giggle": "art/icons/picture_words/words2/giggle.png", "uncle": null, "little": null, "middle": null, "wiggle": null, "snuggle": null, "handle": null};
const homophonePairs = [["sea", "see"], ["two", "too"], ["blue", "blew"], ["hear", "here"], ["night", "knight"], ["eight", "ate"], ["piece", "peace"], ["our", "hour"], ["there", "their"], ["buy", "bye"], ["one", "won"], ["right", "write"], ["new", "knew"], ["no", "know"], ["wear", "where"], ["break", "brake"]];
const homophonePictures = {"sea": "art/icons/scenery/water_wave.png", "see": "art/icons/body/eyes.png", "blue": "art/icons/picture_words/colors/blue_balloon.png", "blew": "art/icons/picture_words/words2/blew.png", "hear": "art/icons/body/ear.png", "here": "art/icons/picture_words/words2/here.png", "night": "art/icons/picture_words/words/moon.png", "knight": "art/icons/picture_words/words2/knight.png", "won": "art/icons/ui/trophy.png", "write": "art/icons/objects/pen.png", "brake": "art/icons/picture_words/words2/brake.png"};
assert.deepEqual(K.STAGES[12].words.map(o => o.w), leWords);
assert.equal(K.STAGES[12].name, 'Words ending in -le');
assert.equal(K.STAGES[13].name, 'Sound-alike words');
assert.deepEqual(K.STAGES[13].words.map(o => o.w), homophonePairs.flat());
for (const o of K.STAGES[12].words) {
  assert.match(o.w, /[bcdfghjklmnpqrstvwxz]le$/, o.w);
  assert.equal(o.pic, lePictures[o.w], 'picture for ' + o.w);
}
for (const st of [12, 13]) {
  for (const o of K.STAGES[st].words) {
    assert.equal(o.stage, st);
    assert.equal(K.endingHint(o), null, o.w);
    assert.equal(o.end, undefined, o.w);
    const wordId = K.wordPart(o.w).id;
    assert.equal(ARCADE_TTS_MANIFEST.files[wordId], 'reader_' + o.w + '.mp3', o.w);
    const clues = K.cluePart(o);
    assert.equal(clues.length, 1, o.w);
    assert.equal(clues[0].id, 'hoops_clue_' + o.w, o.w);
    assert.equal(clues[0].text, o.clue, o.w);
    for (const id of [wordId, clues[0].id]) {
      const file = ARCADE_TTS_MANIFEST.files[id];
      assert.ok(file && fs.statSync('audio/voice-tts/' + file).size > 1000, 'clip ' + id);
    }
    assert.ok(typeof o.clue === 'string' && o.clue.length > 5 && !o.clue.includes('___'), o.w);
    assert.ok(!o.clue.toLowerCase().includes(o.w), 'clue gives away ' + o.w);
    if (o.pic) {
      const png = fs.readFileSync(o.pic);
      assert.equal(png.subarray(1, 4).toString(), 'PNG', o.pic);
    }
    const existing = ['colors', 'rhymes', 'words', 'words2'].map(dir => 'art/icons/picture_words/' + dir + '/' + o.w + '.png').filter(f => fs.existsSync(f));
    if (existing.length) assert.ok(existing.includes(o.pic), 'existing picture for ' + o.w);
  }
  const p = { games: { hoops: { v: 1, stage: st, rounds: 3, recent: [] } } };
  const seen = new Set();
  for (let round = 0; round < 20 && seen.size < 32; round++) {
    const r = K.newRound(p);
    K.data(p).stage = st;
    for (let i = 0; i < K.SLOTS; i++) {
      K.data(p).stage = st;
      if (p.prog?.games?.hoops) Object.assign(p.prog.games.hoops, { lvl: st, recent: [] });
      const w = K.nextWord(p, r);
      assert.equal(w.stage, st);
      seen.add(w.w);
    }
  }
  assert.equal(seen.size, 32, 'all words can be played in stage ' + st);
}
for (const o of words.filter(o => o.stage < 12)) assert.deepEqual(K.cluePart(o), [], 'earlier speech unchanged: ' + o.w);

function canBuild(tiles, answer) {
  const left = tiles.slice();
  return left && answer.split('').every(c => {
    const i = left.indexOf(c);
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
}
assert.equal(homophonePairs.length, 16);
for (const [a, b] of homophonePairs) {
  assert.equal(K.BY[a].pair, b);
  assert.equal(K.BY[b].pair, a);
  assert.notEqual(K.BY[a].clue, K.BY[b].clue);
  if (K.BY[a].pic) assert.notEqual(K.BY[a].pic, K.BY[b].pic, 'distinct pictures ' + a + '/' + b);
}
for (const o of K.STAGES[13].words) {
  assert.equal(o.pic, homophonePictures[o.w] || null, 'homophone picture ' + o.w);
  for (const text of [o.clue, ...K.cluePart(o).map(c => c.text)]) {
    const lower = text.toLowerCase();
    assert.ok(!lower.includes(o.w), 'homophone clue contains ' + o.w + ': ' + text);
    assert.ok(!lower.split(/[^a-z]+/).includes(o.pair), 'homophone clue contains partner ' + o.pair + ': ' + text);
    assert.doesNotMatch(text, /\b(spell|spelled|spelling|letters?)\b/i, o.w);
  }
  for (let i = 0; i < 20; i++) {
    const t = K.tiles(o.w, null, 13);
    assert.ok(canBuild(t, o.w), o.w);
    assert.ok(t.length <= 12, o.w);
    assert.ok(canBuild(t, o.pair), 'tiles also offer ' + o.pair);
  }
}

// Run the game's own prompt, replay and answer-checking functions with visual effects stubbed.
{
  const source = fs.readFileSync(require('node:path').join(__dirname, '../games/hoops/hoops.js'), 'utf8');
  function extract(name) {
    const start = source.indexOf('\n  function ' + name + '(');
    assert.ok(start >= 0, name);
    const end = source.indexOf('\n  }\n', start);
    return source.slice(start, end + 4);
  }
  const noop = () => {};
  const G = {};
  let spoken = [], P = {};
  const game = {
    K, G, A: { Store: { save: noop } }, P,
    renderSpell: () => { G.view = 'spell'; }, stageIn: noop, sfx: noop, setMood: noop,
    burstBoxes: noop, refreshTopPills: noop, shotBridgeBanner: noop, cardBanner: () => ({ classList: { add: noop, remove: noop }, setAttribute: noop }),
    showEndingChip: noop, startShot: noop, nextWord: noop, endRound: noop,
    firstEmpty: () => G.box.indexOf(null),
    app: { querySelector: () => null },
    say: parts => { spoken.push(parts); return Promise.resolve(); },
    wait: () => ({ then: () => ({ then: () => {} }) }),
    pickOne: a => a[0], shotCount: () => 4, meadow: false, FAST: true, setTimeout: noop
  };
  // Keep the player object used by the extracted functions current.
  vm.createContext(game);
  vm.runInContext(['beginSpell', 'sayWord', 'checkWord'].map(extract).join('\n'), game);

  function prompt(o, hint = false) {
    P = { games: { hoops: { v: 1, stage: o.stage, rounds: 3, words: 0, right: 0, recent: [] } } };
    game.P = P;
    G.R = K.newRound(P);
    G.W = { w: o.w, o, stage: o.stage, hint };
    G.log = [];
    spoken = [];
    game.beginSpell();
    G.boxEls = o.w.split('').map(() => ({ classList: { add: noop, remove: noop } }));
  }
  function answer(o, text) {
    prompt(o);
    G.letters = text.split('');
    G.box = text.split('').map((_, i) => i);
    game.checkWord();
    const checks = G.log.filter(e => e.ev === 'check');
    assert.equal(checks.length, 1);
    return checks[0];
  }
  for (const st of [12, 13]) {
    for (const o of K.STAGES[st].words) {
      for (const hint of [false, true]) {
        prompt(o, hint);
        const first = spoken[0].filter(x => typeof x !== 'string');
        assert.deepEqual(Array.from(first.slice(0, 2), x => x.id), [K.wordPart(o.w).id, 'hoops_clue_' + o.w], 'initial speech ' + o.w);
        assert.equal(first[1].text, o.clue);
        if (hint) assert.equal(first[2].id, K.letterPart(o.w[0]).id);
        game.sayWord();
        const replay = spoken[spoken.length - 1];
        assert.deepEqual(Array.from(replay.slice(0, 2), x => x.id), [K.wordPart(o.w).id, 'hoops_clue_' + o.w], 'replay ' + o.w);
        if (hint) assert.equal(replay[2].id, K.letterPart(o.w[0]).id);
      }
    }
  }
  for (const w of ['cat', 'sunflower', 'city']) {
    prompt(K.BY[w]);
    assert.deepEqual(Array.from(spoken[0], x => x.id), [K.wordPart(w).id]);
    game.sayWord();
    assert.deepEqual(Array.from(spoken[1], x => x.id), [K.wordPart(w).id]);
  }
  for (const o of K.STAGES[13].words) {
    const right = answer(o, o.w);
    assert.equal(right.ok, true, 'accept requested ' + o.w);
    assert.equal(K.data(P).right, 1);
    const wrong = answer(o, o.pair);
    assert.deepEqual([wrong.w, wrong.got, wrong.ok], [o.w, o.pair, false], o.pair + ' must not count for ' + o.w);
    assert.equal(K.data(P).right, 0);
    assert.ok(K.data(P).revisit[o.w], 'missed homophone returns: ' + o.w);
  }
  for (const o of K.STAGES[12].words) assert.equal(answer(o, o.w).ok, true, o.w);
}

console.log('Spelling levels phases 1-3: 713 words, stages 9-13, spoken clues, exact homophone answers and old saves passed');

// Use the real shared classifier, planner history and parent-facing profile.
let day='2026-12-28';
Arcade.today=()=>day;
Arcade.Ladder.on=()=>true;
require('../js/core/practice-evidence.js');
require('../js/core/domains.js');
const evidence=Arcade.PracticeEvidence;
function attempt(p,w,choice=w,help=false){
  evidence.record(p,'hoops','spelling',w,choice===w,{choice,level:K.BY[w].stage,help,retry:help});
  return evidence.history(p).at(-1);
}
for(const o of words.filter(o=>o.stage>=9)){
  const p={};
  assert.ok(Arcade.Domains.grade('spelling',o.stage)>=4);
  const row=attempt(p,o.w);
  assert.equal(row.level,o.stage);
  assert.ok(row.chunks?.length,o.w);
  assert.ok(Arcade.Evidence.classify(row).independent);
  const retry=attempt(p,o.w,o.w,true);
  assert.equal(retry.chunks,undefined);
  assert.equal(Arcade.Evidence.classify(retry).independent,false);
  if(o.pair){
    assert.equal(attempt(p,o.w,o.pair).ok,false);
    assert.equal(K.tiles(o.w,null,13).length,K.tiles(o.pair,null,13).length);
  }
}
for(const [first,related,other] of [
  ['boxes','dishes','jumped'],['football','baseball','sailboat'],
  ['city','rice','giant'],['bubble','pebble','kettle'],['sea','see','brake']
]){
  const p={};
  day='2026-12-28';
  attempt(p,first);
  day='2026-12-29';
  assert.ok(!attempt(p,other).retention);
  if(first==='sea'){
    const focus=K.chunkFocus(p,13);
    assert.ok(focus.matches('see'));
    assert.ok(!focus.matches('break'));
  }
  assert.equal(attempt(p,related).retention,true,related);
}
const learner={};
day='2026-12-28';
for(const w of ['sea','two','hear'])attempt(learner,w);
day='2026-12-29';
attempt(learner,'brake');
assert.equal(Arcade.Domains.profile(evidence.history(learner)).retained,false);
attempt(learner,'see');
assert.equal(Arcade.Domains.profile(evidence.history(learner)).retained,true);
const soft={};
attempt(soft,'city','sity');
attempt(soft,'rice','rise');
const focus=K.chunkFocus(soft,11);
assert.ok(focus.matches('lace') && !focus.matches('page') && !focus.matches('city'));
assert.deepEqual(K.chunks('city',11,'coty'),[]);
assert.equal(K.spellingCue('city','sity',11),'C sounds like S');
console.log('Upper spelling evidence, coaching and later-day retention passed');
const disabled={levels:{reading:'off'}};
day='2026-12-28';
attempt(disabled,'sea');
day='2026-12-29';
assert.ok(!attempt(disabled,'brake').retention);
