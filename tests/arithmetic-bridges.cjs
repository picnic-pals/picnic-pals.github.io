// Shared math practice should move examples, never placement or arcade rewards.
const assert=require('node:assert/strict');
let day='2026-12-30';
const A=global.Arcade={today:()=>day,Ladder:{on:p=>p.engine==='ladder'}};
global.window={Arcade:A,addEventListener(){}};
global.document={addEventListener(){}};
for(const f of ['storage','practice-evidence','domains'])require('../js/core/'+f+'.js');
require('../js/make-ten.js');
require('../games/football/football-core.js');
require('../games/football/practice.js');
require('../js/third/math.js');
const E=A.PracticeEvidence;
const kid=()=>({age:8,engine:'ladder',stars:9,skills:{}});
function attempt(p,game,text,ok=true,extra={}){
  const link=E.fact(text);
  E.record(p,game,link.topic,text,ok,{link,...extra});
  return E.history(p).at(-1);
}
for(const [base,fresh,other] of [
  ['6+7','8+5','6+3'],['32+19','43+18','43+15'],
  ['15-7','14-8','17-4'],['62-25','71-39','78-32'],
  ['4+?=9','3+?=8','4+?=10'],['10+4','10+6','8+4'],
  ['3×4','4×6','5×7']
]){
  day='2026-12-30';
  const p=kid();
  attempt(p,'baseball',base,false);
  attempt(p,'baseball',base,true,{retry:true});
  const restored=JSON.parse(JSON.stringify(p));
  const plan=E.planner(restored,'football','math');
  assert.deepEqual(plan.best([other,base,fresh],E.fact),[fresh],base);
  assert.equal(E.planner(kid(),'football','math'),null);
  assert(!attempt(restored,'football',fresh).transfer);
  const clean=kid();
  attempt(clean,'baseball',base);
  day='2026-12-31';
  const review=E.planner(clean,'football','math');
  assert(review.rank(E.fact(fresh))>review.rank(E.fact(other)),base);
  assert(!attempt(clean,'football',other).retention);
  const result=attempt(clean,'football',fresh);
  assert(result.transfer && result.retention,base);
  const assisted=kid();
  attempt(assisted,'math',base,true,{help:true});
  attempt(assisted,'baseball',base);
  assert(!attempt(assisted,'football',fresh).transfer);
  assert.equal(restored.stars,9);
  assert.deepEqual(restored.skills,{});
}
assert.deepEqual(E.fact('6 × 4 = ?'),E.fact('4 x 6'));
assert.equal(E.fact('4 × ? = 24'),null);
assert.equal(E.fact('24 ÷ 4 = ?'),null);
assert.equal(E.fact('7 + ? = 5'),null);
assert.equal(E.arithmeticCue(E.fact('3×4'),7).pattern,'sum');
assert.equal(E.arithmeticCue(E.fact('15 + ? = 31'),15).pattern,'given');
assert.equal(E.arithmeticCue(E.fact('52-27'),35).pattern,'borrow');
assert.equal(E.arithmeticCue(E.fact('32+19'),41).pattern,'carry');
const decks=A.PicnicProblems.factDecks();
assert.equal(decks.subtract.length,39);
assert.equal(decks.multiply.length,20);
for(const [op,deck] of [['+',decks.bridge],['-',decks.subtract],['×',decks.multiply]]){
  const keys=new Set(deck.map(pair=>E.fact(pair.join(op)).key));
  assert.equal(keys.size,{'+':18,'-':39,'×':14}[op]);
}
for(const [a,b] of decks.bridge)assert(a<10 && b<10 && a+b>10);
for(const [a,b] of decks.subtract)assert(a<=10 && b>0 && b<a);
for(const [a,b] of decks.multiply)assert(a<=5 && b<=6);
const facts=A.ThirdUnits.find(x=>x.id==='facts');
assert.equal(Array.from({length:facts.count},(_,i)=>E.fact(facts.generate(i).text)).filter(Boolean).length,100);
// Exercise the built-in questions when the ladder has no supported card.
A.Football.setQuestionProvider(null);
for(const grade of [1,2,3]){
  const p=kid();
  p.levels={math:String(grade)};
  for(let i=0;i<12;i++){
    const q=A.Football.nextQuestion(p,{track:'g1',qSeq:2*i+1});
    assert.equal(q.mathTrack,'g'+grade);
    assert(q.link,q.prompt);
    const wrong=(q.answer+1)%q.choices.length;
    A.PassPractice.record(p,q,false,false,wrong);
    A.PassPractice.record(p,q,true,true,q.answer);
    const [first,retry]=E.history(p).slice(-2);
    assert(!first.ok && !first.help && retry.retry && retry.help);
    assert.equal(first.link,E.fingerprint(q.link.key));
    assert.equal(first.ms,null);
  }
  assert.deepEqual(p.skills,{});
  assert.equal(p.stars,9);
}
console.log('Arithmetic handoffs, fresh facts, coaching, expanded decks and native Pass evidence passed');
