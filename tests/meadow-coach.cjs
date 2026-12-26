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
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
  await page.locator('#bootPlay').evaluate(b=>b.click());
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
  await page.evaluate(()=>{
    Arcade.Store.settings.voice=false;
    Arcade.storyMath({plan:{topic:'Compare groups'},count:2,answer(){},close(){}});
  });
  const press=name=>page.getByRole('button',{name,exact:true}).tap();
  await press('2');
  assert.equal(await page.locator('.pairLine .covered').count(),7);
  await press('Add 7 extras');
  assert.equal(await page.locator('.pairLine .covered').count(),0);
  assert.equal(await page.evaluate(()=>Arcade.Store.active().learn.practice.length),1);
  await press('12');
  await tap('.trailNext');
  assert.equal(await page.locator('.pairedBars').count(),0);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#makeTen',{state:'detached'});
  const simulation=await page.evaluate(()=>{
    const {Store,PracticeEvidence:E,PicnicProblems:B,Ladder:L,Curriculum:C}=Arcade;
    const failures=[];
    for(let id=0;id<300;id++){
      const p=Store.blank('Sim','mochi');
      p.age=6+(id%2);
      Store.startByAge(p);
      const subject=id%4<2?'math':'reading';
      let seed=id+1;
      const draw=()=>((seed=seed*16807%2147483647)/2147483647);
      const rate=[.35,.65,.82,.97,1][id%5];
      for(let turn=0;turn<18;turn++){
        const old=L.state(p,subject).cur;
        const q=L.pick(p,subject,{mc:true,noReview:true});
        if(turn<15 && Math.abs(old-L.state(p,subject).cur)>1)failures.push([id,turn,'jump']);
        C.recordAnswer(p,q.skill,draw()<rate,{key:id+'-'+turn,level:q.level,hint:q.hint,guided:q.guided});
        const plan=E.comparisonPlan(p),card=B.comparisonCard(plan);
        const ok=draw()<rate;
        E.record(p,'math','math:compare:'+plan.missing,card.text,ok,
          {sequence:turn,comparison:plan.missing,help:plan.model});
        if(!ok){
          E.record(p,'math','math:compare:'+plan.missing,card.text,true,
            {retry:true,help:true,comparison:plan.missing});
          const next=E.comparisonPlan(p),fresh=B.comparisonCard(next);
          if(next.missing!==plan.missing || fresh.text===card.text || !next.easier)
            failures.push([id,turn,'transfer']);
        }
      }
    }
    return failures.slice(0,5);
  });
  assert.deepEqual(simulation,[]);
  await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active(),S=A.Story;
    for(const i of A.Story2.LEVELS[0].slice(0,4))
      S.data(p).stops[S.path(p)+':'+i]={passed:true,stars:1};
    A.Store.settings.voice=false;
    A.Store.save();
  });
  await page.goto(process.env.TEST_URL+'games/munch/index.html?mode=story&to=0');
  const paths='#meadowPaths';
  await page.waitForSelector(paths);
  for(const [width,height] of [[390,844],[844,390],[1024,768]]){
    await page.setViewportSize({width,height});
    await page.locator(paths).press('Enter');
    await page.waitForSelector('.berryPaths');
    assert.equal(await page.locator('.berryPaths button').count(),3);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.berryPaths',{state:'detached'});
  }
  const progress=()=>page.evaluate(()=>{
    const A=Arcade,p=A.Store.active();
    return JSON.stringify([p.stars,A.Story.data(p).stops,p.skills]);
  });
  const before=await progress();
  await tap(paths);
  await tap('.berryPaths button');
  await page.waitForSelector('#makeTen.puzzle');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#makeTen',{state:'detached'});
  assert.equal(await page.evaluate(()=>!!Arcade.Store.active().meadowPaths),false);
  await tap(paths);
  await page.locator('.berryPaths button').nth(1).tap();
  for(let n=0;n<4;n++){
    await page.waitForSelector('#makeTen .choice');
    const [right,wrong]=await page.evaluate(()=>{
      const q=Object.values(Arcade.TrailCards).flat().find(q=>document.querySelector('.compareStory').textContent.endsWith(q.text));
      return [q.answer,q.wrong[0]].map(v=>[...document.querySelectorAll('#makeTen button.choice')].findIndex(el=>el.textContent===String(v)));
    });
    if(n===3)await page.locator('#makeTen .choice').nth(wrong).tap();
    await page.locator('#makeTen .choice').nth(right).tap();
    await tap('.trailNext');
  }
  await page.waitForSelector('#makeTen',{state:'detached'});
  await page.reload();
  await page.waitForSelector(paths);
  assert.equal(await progress(),before);
  assert.deepEqual(await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active(),rounds=()=>A.TrailPractice.rescue(p);
    const last=rounds().at(-1);
    const result=[p.meadowPaths.reason,last.puzzle?.topic,last.count];
    A.PracticeEvidence.record(p,'puzzle','trail:reason','fresh',true,{level:1});
    result.push(rounds().some(x=>!!x.puzzle));
    p.levels={math:'off'};
    result.push(A.TrailPractice.paths(p).map(x=>x.id));
    return result;
  }),[true,'reason',1,false,['vocab']]);
  assert.deepEqual(errors,[]);
  console.log('300 simulated players, side trails, boss review, keyboard and save passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
