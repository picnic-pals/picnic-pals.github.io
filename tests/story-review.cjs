const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const tap=s=>page.locator(s).first().tap();
  await page.goto(process.env.TEST_URL);
  await tap('#bootPlay');
  await page.fill('#nkName','Trial');
  await tap('text=Bloop');
  await tap('#nkAge button[aria-label="Age 6"]');
  await tap('#nkGo');
  assert.notEqual(await page.evaluate(()=>Arcade.Store.settings.placement),false);
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  await tap('#sbkSkip');
  await page.waitForSelector('.s2-place');
  const results=await page.evaluate(()=>{
    const {Store,Story:S,Story2:T,Ladder:L,Curriculum:C,Coach}=Arcade;
    const p=Store.active();
    p.age=6;
    Store.startByAge(p);
    T.migrate(p);
    const state=L.state(p,'math'), k=p.skills.add10;
    k.status='open'; k.level=0; k.placed=false;
    let day=0;
    Coach.now=()=>Date.UTC(2026,2,1+day,18);
    for(const ok of [false,false,true,true,true]) C.recordAnswer(p,'add10',ok);
    const cfg=S.config(p,0), plan=k.recall.follow;
    const pick=(c=cfg,i=0)=>L.storyPractice(p,i,c);
    const checks={different:cfg.skill!=='add10',early:pick()===cfg};
    day++;
    const boss=T.LEVELS[0].at(-1);
    checks.boss=pick(cfg,boss)===cfg;
    p.math.pin=true;
    checks.pin=pick()===cfg;
    p.math.pin=false;
    checks.helper=!pick({...cfg,helper:true}).ladder.followUp;
    checks.distance=!pick({...cfg,ladder:{...cfg.ladder,d:1}}).ladder.followUp;
    checks.due=pick().skill==='add10' && pick().level===0;
    checks.unspent=plan.passed===0 && plan.due===L.dayN();
    const learner=Store.blank('Trial','mochi');
    learner.age=7;
    Store.startByAge(learner);
    T.migrate(learner);
    for(const levels of T.LEVELS){
      const stop=levels.at(-1), before=S.config(learner,stop);
      const state=L.state(learner,before.ladder.subj);
      state.guided=true;
      const supported=S.config(learner,stop);
      state.guided=false;
      const again=S.config(learner,stop);
      checks['boss'+stop]=before.bossHarder && !supported.hard && !supported.bossHarder &&
        supported.ladder.support && supported.ladder.i<=state.cur && again.bossHarder &&
        before.bossFree===supported.bossFree;
    }
    Store.save();
    return checks;
  });
  assert.deepEqual(Object.keys(results).filter(k=>!results[k]),[]);
  await tap('.s2-place');
  await tap('.s2-lv');
  await page.waitForFunction(()=>window.__munch.G.active);
  assert.equal(await page.evaluate(()=>window.__munch.PL[0].round.skill.id),'add10');
  await page.waitForFunction(()=>Date.now()>(window.__munch.G.tapGuard||0));
  const index=await page.evaluate(()=>{
    const {PL,COLS,G}=window.__munch, pos=PL[0].pos;
    return G.cells.findIndex((c,i)=>c.ok && i!==pos.r*COLS+pos.c);
  });
  await page.locator('.cell').nth(index).tap();
  await page.waitForFunction(i=>{
    const {PL,COLS}=window.__munch, pos=PL[0].pos;
    return pos.r*COLS+pos.c===i;
  },index);
  await page.keyboard.press("Space");
  await page.waitForFunction(()=>Arcade.Store.active().skills.add10.recall.follow.passed===1);
  await page.reload();
  assert.equal(await page.evaluate(()=>Arcade.Store.active().skills.add10.recall.follow.passed),1);
  assert.deepEqual(errors,[]);
  console.log('Story follow-up, safety guards, touch and keyboard and saved recall passed');
 }finally{await browser.close();}
})();
