// Spelling Basketball levels (phase 1): stage 1 pictures and pre-K/K support, ladder up to 13, stage 9 endings, old saves keep their place.
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('../audio/voice-tts/manifest.js');
require('../games/hoops/hoops-core.js');
require('../js/core/progress.js');
const K = Arcade.Hoops, P = Arcade.Progress;
const words = K.allWords();

// counts
assert.equal(words.length, 585);
assert.equal(new Set(words.map(o => o.w)).size, words.length);
assert.equal(K.MAXST, 13);
assert.equal(K.TOPST, 9);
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
for (let st = 1; st <= 8; st++) {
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

// stage 8 steps up to stage 9; stage 9 is the top for now (stages 10-13 have no words yet)
function climb(stage) {
  const p = { games: { hoops: { v: 1, stage, rounds: 5, recent: [] } } };
  for (let i = 0; i < 14; i++) {
    const r = K.newRound(p);
    while (!K.roundOver(r)) {
      const w = K.nextWord(p, r);
      assert.ok(K.STAGES[w.stage], 'word from an existing stage');
      K.wordDone(p, r, w, true);
    }
  }
  return K.data(p).stage;
}
assert.equal(climb(8), 9);
assert.equal(climb(9), 9);
// no-player rule path also stops at the top built stage
{
  const d = K.data({}); d.stage = 9;
  for (let i = 0; i < 12; i++) K.noteFirstTry(d, true, 9, null);
  assert.equal(d.stage, 9);
}

// bonus word: stage 8 gets a stage 9 word; at the top built stage (9) a harder word from stage 9
{
  const p = {}; K.data(p).stage = 8;
  assert.equal(K.bonusWord(p, K.newRound(p)).stage, 9);
  K.data(p).stage = 9;
  const b = K.bonusWord(p, K.newRound(p));
  assert.equal(b.stage, 9);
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
console.log('Spelling levels phase 1: 585 words, stage 1 pictures, pre-K/K support, ladder to 13, stage 9 endings and old saves passed');
