// First visits use actual game selectors, practice records and local saves.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(process.env.TEST_URL);
    await page.fill('#nkName','Trial');
    await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.tap('#modeFree');
    await page.addScriptTag({url:'/games/hoops/hoops-core.js'});
    await page.addScriptTag({url:'/games/munch/trail-practice.js'});
    const failures=await page.evaluate(()=>{
      const A=Arcade,{Store,Hoops:H,PracticeEvidence:E,Domains:D,Ladder:L,TrailPractice:T}=A;
      const errors=[];
      function same(name,got,want){
        if(JSON.stringify(got)!==JSON.stringify(want))errors.push([name,got,want]);
      }
      function kid(age=6){
        const p=Store.blank('Trial','mochi');p.age=age;Store.startByAge(p);return p;
      }
      function work(p,game,skill,pattern,opt={}){
        [...pattern].forEach((bit,i)=>E.record(p,game,skill,skill+i,bit==='1',opt));
      }
      function spell(p,pattern){
        const r=H.newRound(p);
        for(const bit of pattern){
          let w=H.nextWord(p,r);
          while(w.hint){
            E.record(p,'hoops','spelling',w.w,true,{retry:true,help:true,level:w.stage});
            H.wordDone(p,r,w,true);
            w=H.nextWord(p,r);
          }
          E.record(p,'hoops','spelling',w.w,bit==='1',{level:w.stage});
          H.wordDone(p,r,w,bit==='1');
        }
        return H.data(p).stage;
      }
      same('spelling starts',[4,5,6,7,8].map(age=>H.data(kid(age)).stage),[1,1,1,2,3]);
      same('strong start',spell(kid(6),'111'),2);
      same('mixed start',spell(kid(7),'101'),2);
      same('early support',spell(kid(8),'010'),2);
      const old=kid(8);
      old.games.hoops={v:1,stage:6,words:60,rounds:7};
      same('saved stage',H.data(old).stage,6);
      const p=kid();
      work(p,'math','math:Number bonds','1111',{clock:()=>28000});
      work(p,'word','word:story0','1111',{help:true});
      const math=L.state(p,'math'),before=math.cur;
      const cfg=A.Story.config(p,0);
      same('preview',[cfg.skill,math.cur],['teen',before]);
      A.Story.config(p,0);
      same('preview repeated',math.cur,before);
      L.beginStory(p,cfg,'munch');
      same('committed',[math.seeded,math.n,Object.keys(math.mast).length],['practice',0,0]);
      same('read aloud excluded',L.pick(p,'reading').skill,'cvc');
      const saved=JSON.parse(JSON.stringify(p));
      same('saved practice start',L.pick(saved,'math').skill,'teen');
      const q=kid();
      work(q,'word','word:story0','1111');
      work(q,'math','math:Number bonds','1111',{retry:true});
      same('mixed strengths',[L.pick(q,'reading').skill,L.pick(q,'math').skill,H.data(q).stage],['digraph','make10',1]);
      const advanced=kid(7);
      work(advanced,'word','word:middle','001');
      same('step back',L.pick(advanced,'reading').skill,'cvc');
      const repeated=kid();
      for(let i=0;i<6;i++)E.record(repeated,'math','math:Place value','same',true);
      same('duplicate',L.pick(repeated,'math').skill,'make10');
      for(const subject of ['math','reading']){
        const child=kid(),state=L.state(child,subject),start=state.cur;
        function play(key){
          const item=L.pick(child,subject,{mc:true});
          A.Curriculum.recordAnswer(child,item.skill,true,{level:item.level,key});
        }
        play('same');
        const estimate=state.th;
        for(let j=0;j<8;j++)play('same');
        same(subject+' repeated turns',[state.cur,state.th],[start,estimate]);
        play('second');play('third');
        L.pick(child,subject,{mc:true,noReview:true});
        same(subject+' varied answers',state.cur>start,true);
      }
      for(const subject of ['math','reading'])for(const grade of [false,true]){
        let child=kid();
        if(grade){
          child=Store.blank('Trial','mochi');child.levels={math:'2',reading:'2'};
          Store.startByAge(child);
        }
        const label=subject+(grade?' grade ':' age ');
        const state=()=>L.state(child,subject);
        const pick=()=>L.pick(child,subject,{mc:true,noReview:true});
        function answer(key,ok=true,extra={}){
          const item=pick();
          A.Curriculum.recordAnswer(child,item.skill,ok,{level:item.level,key,...extra});
        }
        const start=state().cur;
        answer('hint',true,{hint:true});
        answer('retry',true,{retry:true});
        answer('one');answer('two');
        pick();
        same(label+'independent only',[state().cur,state().startWork.length],[start,2]);
        answer('three');pick();
        const next=state().cur;
        same(label+'single step',next,start+1);
        answer('four');
        const estimate=state().th;
        child=JSON.parse(JSON.stringify(child));
        for(let i=0;i<10;i++)answer('four');
        same(label+'duplicates after reload',[state().cur,state().th,state().startWork.length],[next,estimate,4]);
        answer('five',false);
        pick();
        same(label+'one slip',state().cur,next);
        answer('six',false);
        same(label+'support',[state().cur,state().hint],[next-1,true]);
        same(label+'separate subjects',L.state(child,subject==='math'?'reading':'math').n,0);
        for(let i=7;i<=15;i++)answer('item'+i);
        same(label+'handoff',state().startWork,undefined);
      }
      const a=kid(7);
      work(a,'baseball','a_dbl','001');
      work(a,'football','digraph','1111');
      same('lesson support',[T.plan(a).topic,T.plan(a).guide,T.plan(a).read],['Number bonds',true,true]);
      const b=kid(6);
      work(b,'football','time_5min','1111');
      same('measurement only',[D.plan(b,4).level,D.plan(b,2).level,D.plan(b,3).level],[2,1,1]);
      const c=kid(6);
      work(c,'math','math:Number bonds','1111');
      c.levels={math:'1'};
      same('parent setting',D.entry(c,'math'),null);
      c.levels={};c.math.pin=true;
      same('pin',D.entry(c,'math'),null);
      c.math.pin=false;
      Store.settings.placement=false;
      same('disabled',D.entry(c,'math'),null);
      Store.settings.placement=true;
      for(const row of E.history(c))row.day='2001-01-01';
      same('stale',D.entry(c,'math'),null);
      const active=Store.active();active.age=7;Store.save();
      return errors;
    });
    assert.deepEqual(failures,[]);
    await page.goto(process.env.TEST_URL+'games/hoops/index.html');
    await page.waitForFunction(()=>window.__hoops?.G.W && !__hoops.G.busy);
    assert.equal(await page.evaluate(()=>__hoops.G.W.stage),2);
    await page.keyboard.type(await page.evaluate(()=>__hoops.G.W.w));
    await page.waitForFunction(()=>Arcade.PracticeEvidence.history(__hoops.P()).length===1);
    await page.reload();
    await page.waitForFunction(()=>window.__hoops?.G.W);
    assert.deepEqual(await page.evaluate(()=>[__hoops.G.W.stage,__hoops.P().games.hoops.words]),[2,1]);
    assert.deepEqual(errors,[]);
    console.log('Independent first visits, family settings, Story, Free Play and spelling reload passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
