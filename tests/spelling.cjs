const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
require('../audio/voice-tts/manifest.js');
require('../games/hoops/hoops-core.js');
const K = Arcade.Hoops;
for(const [id,file] of Object.entries(ARCADE_TTS_MANIFEST.files)){
  if(!/^(pw|c|word|num|lt)_/.test(id))continue;
  assert.match(file,/^(reader|spell)_/,id);
  assert.ok(fs.statSync('audio/voice-tts/'+file).size>1000,id);
}
const words = K.allWords();
assert.equal(new Set(words.map(o=>o.w)).size, words.length);
assert.ok(words.length>=500);
for(const [stage,miss,pattern] of [[1,'cat',/at$/],[3,'ship',/sh/],[4,'cake',/ake$/],[5,'boat',/oa/]]){
  const p={};
  K.data(p).stage=stage;
  const r=K.newRound(p);
  r.used[miss]=1;
  K.wordDone(p,r,{w:miss,stage},false);
  const bridge=K.nextWord(p,r);
  assert.notEqual(bridge.w,miss);
  assert.match(bridge.w,pattern);
  K.wordDone(p,r,bridge,true);
  const retry=K.nextWord(p,r);
  assert.ok(retry.hint && retry.w===miss);
}
for(const o of words){
  assert.match(o.w,/^[a-z]+$/);
  assert.ok(o.clue && !o.clue.toLowerCase().split(/\W+/).includes(o.w),o.w);
  const file = ARCADE_TTS_MANIFEST.files[K.wordPart(o.w).id];
  assert.match(file,/^(reader|spell)_/,o.w);
  assert.ok(file && fs.statSync('audio/voice-tts/'+file).size>1000,o.w);
  if(o.pic) assert.ok(fs.existsSync(o.pic),o.w);
  const tiles=K.tiles(o.w,null,o.stage);
  assert.ok(tiles.length>o.w.length && tiles.length<=12);
  for(const letter of o.w) {
    assert.ok(tiles.includes(letter),o.w);
    tiles.splice(tiles.indexOf(letter),1);
  }
}
for(const stage of K.STAGES.slice(1)){
  assert.ok(stage.words.length>=4*K.SLOTS);
  // Hold stage fixed to check the whole deck, including across visits.
  let p={games:{hoops:{v:1,stage:stage.id,rounds:10,recent:[]}}};
  const seen=new Set();
  let r;
  for(let i=0;i<stage.words.length;i++){
    if(i%K.SLOTS===0){
      p=JSON.parse(JSON.stringify(p));
      r=K.newRound(p);
    }
    const w=K.nextWord(p,r);
    assert.equal(w.stage,stage.id);
    assert.ok(!seen.has(w.w),w.w);
    seen.add(w.w);
    r.idx++;
  }
  assert.equal(p.games.hoops.rounds,10);
}
let day=1;
Arcade.Ladder={dayN:()=>day};
let p={}, r=K.newRound(p);
const w=K.nextWord(p,r);
K.wordDone(p,r,w,false);
K.wordDone(p,r,K.nextWord(p,r),true);
const retry=K.nextWord(p,r);
assert.ok(retry.hint && retry.w===w.w);
K.wordDone(p,r,retry,true);
assert.equal(r.first,1);
assert.equal(K.data(p).revisit[w.w].due,2);
p=JSON.parse(JSON.stringify(p));
K.data(p).stage=2;
day=2;
r=K.newRound(p);
const review=K.nextWord(p,r);
assert.equal(review.w,w.w);
assert.equal(review.hint,false);
const old=JSON.stringify(K.data(p).last);
K.wordDone(p,r,review,true);
assert.equal(JSON.stringify(K.data(p).last),old);
assert.equal(K.data(p).revisit[w.w].due,5);
day=5;
r=K.newRound(p);
K.wordDone(p,r,K.nextWord(p,r),true);
assert.ok(!K.data(p).revisit[w.w]);
// A miss in the last slot still earns an independent return.
r.idx=7;
const last=K.nextWord(p,r);
K.wordDone(p,r,last,false);
day++;
assert.equal(K.nextWord(p,K.newRound(p)).w,last.w);
// Several queued words should return across the round without taking it over.
p={};
const waiting=['cat','dog','sun','pig','bus'];
for(const word of waiting) K.data(p).revisit[word]={due:day,recalled:false};
r=K.newRound(p);
const positions=[];
while(!K.roundOver(r)){
  const item=K.nextWord(p,r);
  if(waiting.includes(item.w)) positions.push(r.idx);
  K.wordDone(p,r,item,true);
}
assert.deepEqual(positions,[0,2,4]);
assert.equal(r.idx,8);
console.log(words.length,'spelling words, stage coverage, saved rotations and delayed recall passed');

for(const [word,guess,stage,expected] of [
  ['cat','cot',1,'Middle vowel: A'], ['ship','chip',3,'Starts with SH'],
  ['fish','fist',3,'Ends in SH'], ['cake','caks',4,'End with E'],
  ['boat','boot',5,'Look for OA'], ['boat','baot',5,'Switch these two'],
  ['boat','coat',5,'Try B here']
]) assert.equal(K.spellingCue(word,guess,stage),expected);

for(const [stage,w,guess,expected] of [
  [2,'plant','blant',['pl']], [2,'plant','plank',['nt']], [2,'plant','plint',[]],
  [3,'catch','cathh',['tch']], [3,'ship','hsip',[]], [3,'ship','chop',[]],
  [4,'cake','cane',[]], [4,'bike','bake',['i_e']], [4,'fire','firs',[]],
  [5,'boat','baot',[]], [5,'boat','coat',[]], [5,'rain','rein',['ai']]
]) assert.deepEqual(K.chunks(w,stage,guess),expected);
