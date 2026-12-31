const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window={Arcade:{}};
require('../audio/voice-tts/manifest.js');
require('../games/munch/trail-cards.js');
require('../games/football/football-core.js');
const A=window.Arcade,F=A.Football;
const clips=new Set();
function voice(id){
  const file=window.ARCADE_TTS_MANIFEST.files[id];
  assert.equal(file,id+'.mp3');
  clips.add(file);
}
for(const [key,deck] of Object.entries(A.TrailCards)){
  const rows=[],seen=new Set();
  const tasks=deck.map(q=>JSON.stringify([q.text,q.model,q.answer]));
  assert.equal(new Set(tasks).size,deck.length,key+' has duplicate tasks');
  if(/^reason[12]$/.test(key))continue;
  const old=/^geometry|^vocab/.test(key)?6:8;
  assert.equal(deck.length,key==='reason3'||key==='geometry1'?48:key.startsWith('vocab')?40:36);
  for(let i=0;i<deck.length;i++){
    const q=A.TrailCoach.nextCard(deck,rows);
    assert.equal(q.id,'trail_'+key+'_'+q.index);
    assert.equal(deck[q.index],q);
    if(i===2 && /^(geometry|vocab)/.test(key))assert.notEqual(q.standard,deck[0].standard);
    rows.push({sequence:q.index,ok:true});
    seen.add(q.id);
    if(q.index<old)continue;
    voice(q.id);
    assert.equal(new Set([q.answer,...q.wrong]).size,3,q.id);
    assert.ok(q.hint && !/undefined|NaN/.test(q.text));
    if(q.strip){
      const {widths,marked}=q.strip;
      assert.equal(widths.reduce((a,b)=>a+b),4);
      assert.ok(marked>=0 && marked<widths.length);
      assert.equal(new Set(widths).size>1,q.answer==='No',q.id);
    }
    if(q.model){
      const [cols,n,start]=q.model;
      assert.equal(cols*n,q.answer,q.id);
      if(start)assert.deepEqual(q.text.match(/\d+/g).map(Number),[start,start+cols]);
      if(q.grade===1)assert.ok(q.text.includes('one '+q.unit));
      assert.ok(q.answer<=(n===1?10:49));
    }
    if(key==='reason3'){
      const [a,b,c]=q.text.match(/\d+/g).map(Number);
      const expected={share:a/b-c,save:(a-b)/c,extra:a*b+c,lost:a*b-c}[q.skill];
      assert.equal(q.answer,expected,q.id);
      assert.ok(Number.isInteger(q.answer)&&q.answer>0&&q.answer<=49);
    }
  }
  assert.equal(seen.size,deck.length);
  assert.equal(A.TrailCoach.nextCard(deck,rows).index,0);
}
const visual=A.TrailCards.geometry1.filter(q=>q.strip);
assert.equal(visual.length,12);
for(const answer of ['Yes','No'])assert.equal(visual.filter(q=>q.answer===answer).length,2);
const compare=A.TrailCards.reason2.slice(48);
for(const kind of ['larger','smaller','difference'])assert.equal(compare.filter(q=>q.skill===kind).length,8);
assert.equal(compare.length,24);
for(const q of compare){
  const [first,second]=q.text.match(/\d+/g).map(Number);
  const a=Math.max(first,second),b=Math.min(first,second);
  assert.equal(q.answer,q.skill==='larger'?a+b:a-b,q.id);
  assert.equal(new Set([q.answer,...q.wrong]).size,3,q.id);
  assert.equal(q.wrong.includes(a),true);
  voice(q.id);
}
for(const track of ['pk','g1','g2','g3']){
  const seen=new Set(), n=40;
  let p={games:{football:{touchdowns:3}}};
  const get=(player,k)=>F.nextQuestion(player,{track,qSeq:k*4+2});
  const first=get(p,0).id;
  for(let k=0;k<n;k++){
    const q=get(p,k);
    assert.equal(get(p,k).id,q.id);
    assert.equal(q.sentenceTrack,track);
    assert.ok(q.choices[q.answer]?.label);
    assert.equal(new Set(q.choices.map(c=>c.label)).size,q.choices.length);
    for(const c of q.choices)if(c.img)assert.ok(fs.existsSync(c.img));
    voice(q.say[0].id);
    seen.add(q.id);
    F.recordAnswer(p,k%2===0,q);
    const math=F.nextQuestion(p,{track,qSeq:1});
    F.recordAnswer(p,true,math);
    p=JSON.parse(JSON.stringify(p));
    assert.equal(p.games.football.touchdowns,3);
    assert.equal(get({},k).id,first);
  }
  assert.equal(seen.size,n);
  assert.equal(get(p,0).id,first);
}
assert.equal(F.nextQuestion({levels:{reading:'2'}},{track:'g1',qSeq:2}).sentenceTrack,'g2');
assert.equal(F.nextQuestion({levels:{reading:'off'}},{track:'g1',qSeq:2}).sentenceTrack,undefined);
assert.equal(F.nextQuestion({levels:{math:'off'}},{track:'g2',qSeq:1}).sentenceTrack,'g2');
assert.equal(clips.size,512);
for(const file of clips)assert.ok(fs.statSync('audio/voice-tts/'+file).size>1000,file);
console.log('Story deck rotation, math models, recorded prompts and saved sentence cycles passed');
