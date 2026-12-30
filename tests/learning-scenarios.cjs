// Reproduce the release audit with fictional learners and a controlled calendar.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page=await browser.newPage({timezoneId:'America/Chicago'});
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:8000/');
    await page.addScriptTag({url:'/games/munch/trail-practice.js'});
    const checks=await page.evaluate(()=>{
      const {Curriculum:C,Ladder:L,Store,Coach,PracticeEvidence:E,TrailPractice:T}=Arcade;
      const checks={};
      let day=0;
      Coach.now=()=>Date.UTC(2026,4,1+day,18);
      function learner(age=6){
        const p=Store.blank('Trial','mochi');
        p.age=age;
        Store.startByAge(p);
        return p;
      }
      for(const age of [6,7])for(const subject of ['math','reading']){
        const p=learner(age),s=L.state(p,subject);
        const start=s.th, rung=s.cur;
        for(let i=0;i<20;i++){
          const q=L.pick(p,subject,{mc:true});
          C.recordAnswer(p,q.skill,true,{key:i,hint:true,choices:4});
        }
        checks[age+subject]=s.th===start && s.cur===rung &&
          !Object.values(s.independent).some(Boolean) && !Object.values(s.mast).some(m=>!m.done);
      }
      const key=Arcade.Questions.practiceKey;
      const word=(words,i)=>({text:'Which word is this?',choices:words.map(label=>({label})),answer:i});
      const cat=key(word(['cat','pig','dog'],0));
      checks.order=cat===key(word(['bat','cat','hen'],1));
      checks.targets=cat!==key(word(['cat','pig','dog'],1));
      checks.fact=key({text:'What’s 3 − 2?'})==='3 − 2';
      const id='add10';
      function session(){
        const p=learner(),s=L.state(p,'math');
        s.th=L.topRung('math',id).d+1;
        p.skills[id].status='open';
        p.skills[id].placed=false;
        delete s.mast[id];
        return p;
      }
      const submit=(p,key,ok=true,opt={})=>C.recordAnswer(p,id,ok,{key,...opt});
      const schedule=p=>L.state(p,'math').mast[id];
      const repeated=session(),unknown=session(),weak=session(),ready=session();
      for(let i=0;i<10;i++){
        submit(repeated,i%2?'2 + 3':'2+3');
        submit(unknown,undefined);
        submit(weak,i,i>=2);
        submit(ready,i);
      }
      checks.variety=!schedule(repeated) && L.evidence(repeated.skills[id]).distinct===1;
      checks.unknown=!schedule(unknown);
      checks.accuracy=!schedule(weak) && L.evidence(weak.skills[id]).correct===8;
      checks.pending=schedule(ready)?.done===0;
      const review=(p,ok=true,extra={})=>submit(p,'review'+day,ok,{review:true,...extra});
      for(let i=0;i<5;i++)review(ready);
      checks.early=schedule(ready).due===L.dayN()+1 && !schedule(ready).done;
      const restore=()=>JSON.parse(JSON.stringify(ready));
      day++;
      const pass=restore(),miss=restore(),help=restore();
      review(miss,false);
      review(help,true,{guided:true});
      for(let i=0;i<5;i++){review(pass);review(miss);review(help);}
      checks.once=schedule(pass).h===2 && schedule(pass).due===L.dayN()+2 &&
        pass.skills[id].earnedBy==='ladder';
      checks.noRetryCredit=[miss,help].every(p=>!schedule(p).done && schedule(p).due===L.dayN()+1);
      day+=2;
      review(pass);
      checks.nextInterval=schedule(pass).h===4 && schedule(pass).due===L.dayN()+4;
      C.resetSkill(pass,id);
      checks.reset=L.evidence(pass.skills[id]).attempts===0 && !schedule(pass);
      const placed=session();
      Object.assign(placed.skills[id],{status:'mastered',placed:true});
      L.state(placed,'math').mast[id]={done:1,due:L.dayN(),h:1,since:null};
      review(placed);
      checks.placement=placed.skills[id].placed;
      const upper=learner(),reading=L.state(upper,'reading');
      reading.th=5;
      upper.skills.cvc.status='open';
      delete reading.mast.cvc;
      for(let i=0;i<12;i++)C.recordAnswer(upper,'cvc',true,{key:i,level:0});
      checks.easyOnly=!reading.mast.cvc;
      C.recordAnswer(upper,'cvc',true,{key:14,level:1});
      checks.oneUpperInsufficient=!reading.mast.cvc;
      for(let i=15;i<24;i++)C.recordAnswer(upper,'cvc',true,{key:i,level:1});
      checks.upper=reading.mast.cvc?.done===0;
      day++;
      C.recordAnswer(upper,'cvc',true,{key:23,level:1,review:true});
      checks.repeatedCheck=!reading.mast.cvc.done;
      day++;
      C.recordAnswer(upper,'cvc',true,{key:24,level:1,review:true});
      checks.freshCheck=reading.mast.cvc.done===1;
      const sounds=learner();
      for(const word of ['man','fan','pan','van','cat','mat'])E.record(sounds,'word','word:first',word,true);
      checks.positions=!T.plan(sounds).read;
      E.record(sounds,'word','word:middle','hot',true);
      E.record(sounds,'word','word:last','bus',true);
      checks.mixed=T.plan(sounds).read;
      const reader=learner();
      for(let i=0;i<3;i++)C.recordAnswer(reader,'cvc',true,{key:'cat'});
      checks.repeatedWord=!T.plan(reader).read;
      for(const key of ['sun','pig'])C.recordAnswer(reader,'cvc',true,{key});
      checks.variedWords=T.plan(reader).read;
      for(const i of [0,1])E.record(reader,'word','word:story0',i,false);
      E.record(reader,'word','word:first','mat',true);
      checks.recovery=!T.plan(reader).read;
      for(const key of ['sun','pig'])E.record(reader,'word','word:first',key,true);
      checks.backToReading=T.plan(reader).read;
      const u=learner(7);
      let i=0;
      function compare(kind,ok=true,opts={}){
        E.record(u,'math','math:compare:'+kind,i,ok,{comparison:kind,sequence:i++,...opts});
      }
      for(const k of ['large','small','large','small'])compare(k);
      const topic=()=>T.plan(u).topic;
      checks.coverage=topic()==='Compare groups';
      compare('difference');
      checks.advance=topic()==='Two steps';
      compare('small',false);
      compare('small',true,{help:true,retry:true});
      checks.retry=topic()==='Compare groups' && E.comparisonPlan(u).missing==='small';
      E.record(u,'baseball','wordprob','pitch',false,{comparison:'small'});
      checks.model=topic()==='Compare groups' && E.comparisonPlan(u).model;
      compare('small',true,{help:true});
      checks.fade=!E.comparisonPlan(u).model && topic()==='Compare groups';
      for(const k of ['small','difference','large','small'])compare(k);
      for(let j=0;j<420;j++)E.record(u,'hoops','spelling',j,true);
      checks.sameDay=E.history(u).length===400 && T.plan(JSON.parse(JSON.stringify(u))).topic==='Compare groups';
      const today=Arcade.today;
      Arcade.today=()=>new Date(Date.parse(today())+86400000).toISOString().slice(0,10);
      E.record(u,'baseball','wordprob','fresh pitch',true,{comparison:'small'});
      checks.persistent=T.plan(JSON.parse(JSON.stringify(u))).topic==='Two steps';
      E.reset(u,'math:compare:difference');
      checks.clearStory=topic()==='Compare groups';
      Arcade.today=today;
      return checks;
    });
    assert.deepEqual(Object.keys(checks).filter(k=>!checks[k]),[]);
    console.log(Object.keys(checks).length+' learning scenarios passed');
  } finally { await browser.close(); }
})();
