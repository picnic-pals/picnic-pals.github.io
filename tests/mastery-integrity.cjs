// No browser or network required. Exercise the shipped evidence and coach code.
const assert=require('node:assert/strict');
const A=global.Arcade={today:()=> '2026-12-29'};
global.window={Arcade:A,addEventListener(){}};
global.document={addEventListener(){}};
for(const module of ['storage','practice-evidence','coach','domains'])require('../js/core/'+module+'.js');
const E=A.PracticeEvidence;
const p={stars:10};
function answer(opts){
  E.record(p,'baseball','story','book',true,opts);
  return E.history(p).at(-1);
}
assert.equal(answer({}).help,false);
for(const opts of [{hint:true},{guided:true},{tierHint:true},{hintsUsed:1},{readAloud:true},{assisted:true},{independentAttempt:false}]){
  const row=answer(opts);
  assert.ok(row.help && row.ms===null);
  A.Coach.answer(p,'story','book',true,A.Evidence.classify(opts));
}
assert.equal(A.Coach.independentLog(p,'story').length,0);
assert.ok(answer({retry:true}).retry);
const n=E.history(p).length;
answer({isAcademic:false});
assert.equal(E.history(p).length,n);
const stats=E.report(p,'story','baseball');
assert.deepEqual([stats.independent,stats.helped,stats.listeningCorrect,stats.retries],[1,7,1,1]);
const prior={topic:'Add',link:1,ok:true,game:'math',day:'2026-12-28'};
const next={...prior,game:'baseball',link:2,day:A.today()};
assert.deepEqual(E.followUp([prior],next),{retention:true,transfer:true});
assert.deepEqual(E.followUp([prior],{...next,game:'math'}),{retention:true,transfer:false});
assert.deepEqual(E.followUp([prior],{...next,day:prior.day}),{retention:false,transfer:true});
for(const change of [{retry:true},{help:true},{listened:true},{link:1},{topic:'Spell'},{ok:false}]){
  assert.equal(E.followUp([prior],{...next,...change}),null);
}
assert.equal(E.followUp([{...prior,help:true}],next),null);
const old={stars:9,skills:{add:{status:'mastered'}},learn:{practice:[{retry:true,ms:900}],trailPast:[{listened:true}]}};
A.Evidence.migrateEvidence(old);
const copy=JSON.stringify(old);
A.Evidence.migrateEvidence(old);
assert.equal(JSON.stringify(old),copy);
assert.ok(old.learn.practice[0].help && old.learn.trailPast[0].help);
assert.equal(old.skills.add.status,'mastered');
assert.equal(old.stars,9);
assert.equal(p.stars,10);

// Load the real outer curriculum wrapper. Use a spy in place of the
// inner game-specific scorer so this also checks rejected attempts.
const calls=[];
A.Curriculum={byId:{},recordAnswer(p,id,ok,o){calls.push(o);}};
A.Questions={};
A.Learn={};
require('../js/core/ladder.js');
for(const flags of [{listened:true},{help:true},{guided:true},{tierHint:true},{hint:true},{readAloud:true}]){
  A.Curriculum.recordAnswer(p,'story',true,{...flags,ms:500,fast:true});
  assert.equal(calls.at(-1).hint,true);
  assert.equal(calls.at(-1).ms,null);
  assert.equal(calls.at(-1).fast,false);
}
for(const flags of [{retry:true},{untouched:true},{isAcademic:false}]){
  A.Curriculum.recordAnswer(p,'story',true,flags);
}
assert.equal(calls.length,6);
delete A.Learn;
require('../js/core/stand-core.js');
const customer={age:5,engine:'classic'};
const order={step:'o_count',ladder:'orders'};
const result={ok:true,first:true,peek:true};
for(let i=0;i<25;i++)assert.ok(!A.Stand.record(customer,order,result).mastered);
assert.equal(A.Stand.state(customer,order.step).ok,0);
assert.equal(A.Stand.tipFor(result),3);
// Run Slugger's actual answer path up to its curriculum write, without
// mounting the stadium or executing animation timers.
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require.resolve('../games/baseball/baseball.js'),'utf8');
function part(start,end){
  const i=src.indexOf(start),j=src.indexOf(end,i+1);
  assert.ok(i>=0 && j>i);
  return src.slice(i,j);
}
const code=part('function noteNarration','function enterPassageRead')+
  part('function answer(i, how)','    if(!ok && !q.retry && A.PracticeEvidence')+'\n}';
for(const [voice,muteAll,questionOnly,spoken] of [
  [false,false,false,false],[true,false,false,true],[true,true,false,false],[true,false,true,false]
]){
  const q={skill:'story',answer:0,choices:[{label:'A'}],rc:'rc_1_2',say:['text'],sayAuto:['question']};
  const P={},S={voice,muteAll},G={q,accept:true,questionOnly};
  const ctx={S,G,A:{...A,Talk:{allows:()=>true},Pace:{CFG:{FRESH_Q:0},scale:1},Age:{little:()=>false}},
    UI:{},clearInterval(){},bat:()=>({P,pitches:0}),elapsed:()=>0,itemKey:()=>q.rc,C:A.Curriculum};
  vm.runInNewContext(code+";noteNarration(G.q,'prompt',G.questionOnly?G.q.sayAuto:G.q.say); S.voice=false;answer(0)",ctx);
  assert.equal(E.history(P)[0].help,spoken);
  assert.equal(calls.at(-1).hint,spoken);
}
const munch=fs.readFileSync('games/munch/munch.js','utf8');
const speech=munch.slice(munch.indexOf('function ruleSay('),munch.indexOf('function ruleKind('));
for(const auto of [true,false]){
  const rule={rc:'passage',say:['text'],sayAuto:['question']};
  vm.runInNewContext(speech+';ruleParts(auto)',{auto,PL:[{rule}],TWO:false,S:{voice:true},
    A:{Talk:{mode:()=>'on'},ReadAloud:{auto:(p,r)=>r.sayAuto}}});
  assert.equal(!!rule.listeningSupport,!auto);
}
A.Ladder={on:()=>true};
const learner={};
for(const [game,skill,topic] of [['hoops','spelling','Spell'],['word','word:first','Read']]){
  E.record(learner,game,skill,'mat',true,{level:1});
  const first=E.history(learner).at(-1);
  assert.equal(first.topic,topic);
  first.day=prior.day;
  E.record(learner,game,skill,'cat',true,{level:1});
  assert.equal(E.history(learner).at(-1).retention,true);
  const fresh={...first,link:123,day:next.day};
  for(const diff of [{skill:'word:last'},{level:2},{chunks:['sh']}]){
    assert.equal(E.followUp([{...first,...diff}],fresh),null);
  }
  assert.equal(E.followUp([first,{...fresh,retry:true}],fresh),null);
}
console.log('Mastery integrity checks passed');
