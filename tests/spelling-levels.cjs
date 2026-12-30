// Spelling Basketball levels (phases 1-2): stage 1 pictures and pre-K/K support, ladder up to 13, stages 9-11, old saves keep their place.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('../audio/voice-tts/manifest.js');
require('../games/hoops/hoops-core.js');
require('../js/core/progress.js');
const K = Arcade.Hoops, P = Arcade.Progress;
const words = K.allWords();

// counts
assert.equal(words.length, 649);
assert.equal(new Set(words.map(o => o.w)).size, words.length);
assert.equal(K.MAXST, 13);
assert.equal(K.TOPST, 11);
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
for (let st = 1; st <= 11; st++) {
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

// Each stage steps up to the next one; stage 11 is the top for now (stages 12-13 have no words yet).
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
assert.equal(climb(11), 11);
assert.equal(climb(9), 11);
assert.equal(K.playStage(12), 11);
assert.equal(K.playStage(13), 11);
for (const [from, to] of [[9, 10], [10, 11], [11, 11]]) {
  const d = K.data({}); d.stage = from;
  for (let i = 0; i < 6; i++) K.noteFirstTry(d, true, from, null);
  assert.equal(d.stage, to, 'no-player step from ' + from);
}
// no-player rule path also stops at the top built stage
{
  const d = K.data({}); d.stage = 11;
  for (let i = 0; i < 12; i++) K.noteFirstTry(d, true, 11, null);
  assert.equal(d.stage, 11);
}

// bonus word: the next stage's word; at the top built stage (11) a harder word from stage 11
{
  const p = {};
  for (const st of [8, 9, 10]) {
    K.data(p).stage = st;
    assert.equal(K.bonusWord(p, K.newRound(p)).stage, st + 1);
  }
  K.data(p).stage = 11;
  const b = K.bonusWord(p, K.newRound(p));
  assert.equal(b.stage, 11);
  assert.ok(b.w.length >= 7, 'hard bonus word ' + b.w);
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
for (const st of [12, 13]) assert.ok(!K.STAGES[st] || !K.STAGES[st].words.length, 'stage ' + st + ' is not built yet');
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

console.log('Spelling levels phases 1-2: 649 words, stage 1 pictures, pre-K/K support, stages 9-11 and old saves passed');
