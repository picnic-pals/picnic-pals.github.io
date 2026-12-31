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
  const checks=await page.evaluate(()=>{
    const A=Arcade,E=A.PracticeEvidence,T=A.TrailPractice,S=A.Story,p=A.Store.active();
    const failures=[];
    for(const i of A.Story2.LEVELS.flat())S.data(p).stops[S.path(p)+':'+i]={passed:true,stars:1};
    for(let grade=1;grade<=3;grade++){
      const u=A.Store.blank('Trial','mochi');u.age=grade+5;A.Store.startByAge(u);
      const seen=new Set();
      for(let n=0;n<48;n++){
        const q=A.WordTrails.next(u,grade);
        if(!q.hint||new Set([q.answer,...q.wrong]).size!==3||!A.Voice.ttsFor(A.Hoops.wordPart(q.answer).id))failures.push(q.answer);
        seen.add(q.text);
        E.record(u,'puzzle','trail:context',q.id,true,{level:grade,sequence:q.index,link:E.word(q.answer)});
      }
      if(seen.size!==48)failures.push([grade,seen.size]);
    }
    for(let k=1;k<7;k++){
      const paths=T.paths(p,k);
      if(paths.length!==2||paths[0].puzzle.topic!=='context')failures.push(k);
      const rounds=T.rescue(p,k);
      const topic=['','measure','geometry','reason','geometry','measure','reason'][k];
      if(rounds.length!==2 || rounds[0].puzzle.topic!=='context' || rounds[1].puzzle.topic!==topic ||
          rounds.some(r=>r.count!==2))failures.push(['boss',k,rounds]);
    }
    const listener=JSON.parse(JSON.stringify(p));
    for(const id of [1,2])E.record(listener,'word','word:story0',id,true,{listened:true,sequence:id});
    if(T.rescue(listener,1).some(r=>r.game==='word'))failures.push('narration counted as reading');
    const cumulative=JSON.parse(JSON.stringify(p));
    for(const w of ['hat','mat'])E.record(cumulative,'word','word:first',w,true);
    const mixed=T.rescue(cumulative,1);
    if(!mixed.some(r=>r.game==='word')||mixed.reduce((n,r)=>n+r.count,0)!==4)
      failures.push('cumulative reading round');
    cumulative.levels={reading:'off'};
    if(T.rescue(cumulative,1).some(r=>r.game==='word'))failures.push('reading disabled');
    const copy=JSON.parse(JSON.stringify(p));
    for(let n=0;n<4;n++)E.record(copy,'puzzle','trail:context','word'+n,true,{level:1});
    if(T.rescue(copy,1)[0].count!==1)failures.push('short review');
    E.record(copy,'puzzle','trail:measure','ruler',false,{level:1});
    if(T.rescue(copy,1)[0].puzzle.topic!=='measure')failures.push('review order');
    p.levels={reading:'off'};
    if(T.paths(p,1).length!==1 || T.rescue(p,1).length!==1 || T.rescue(p,1)[0].puzzle.topic!=='measure')failures.push('disabled');
    p.levels={};
    for(const w of ['drum','cat','dog','bat'])E.record(p,'hoops','spelling',w,w!=='drum',{level:1});
    if(A.WordTrails.next(p,1).answer!=='drum')failures.push('transfer');
    A.Hoops.data(p).revisit.drum={due:1,recalled:false};
    A.Store.settings.voice=false;A.Store.save();
    return failures;
  });
  assert.deepEqual(checks,[]);
  const url=await page.evaluate(()=>Arcade.Story2.LEVELS[1][0]);
  await page.goto(process.env.TEST_URL+'games/munch/index.html?mode=story&to='+url);
  await tap('#meadowPaths');
  await page.getByRole('button',{name:/Word Hunt/}).tap();
  for(let n=0;n<4;n++){
    await page.waitForSelector('#makeTen .choice');
    const q=await page.evaluate(()=>Arcade.WordTrails.next(Arcade.Store.active(),1));
    if(!n)assert.equal(q.answer,'drum');
    const choice=word=>page.locator('#makeTen footer').getByRole('button',{name:word,exact:true});
    if(n===3)await choice(q.wrong[0]).tap();
    await choice(q.answer).tap();
    await tap('.trailNext');
  }
  await page.waitForSelector('#makeTen',{state:'detached'});
  await page.reload();
  await page.waitForSelector('#meadowPaths');
  assert.deepEqual(await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active();
    return [p.games.hoops.revisit.drum.recalled,A.TrailPractice.rescue(p,1)[0]?.puzzle.topic,A.TrailPractice.rescue(p,2).length];
  }),[false,'context',2]);
  await tap(".s2-lv.boss");
  await tap(".s2-reveal [data-action=next]");
  await page.waitForSelector("#makeTen .jamStep");
  assert.match(await page.innerText(".jamStep"),/1 of 3/);
  for(let n=0;n<2;n++){
    const word=await page.evaluate(()=>Arcade.WordTrails.next(Arcade.Store.active(),1).answer);
    await page.locator('#makeTen footer').getByRole('button',{name:word,exact:true}).tap();
    await tap('.trailNext');
  }
  await page.locator('.jamStep').filter({hasText:'2 of 3'}).waitFor();
  assert.match(await page.innerText('.jamStep'),/2 of 3/);
  await page.keyboard.press('Escape');
  await page.waitForSelector("#meadowPaths");
  await page.goto(process.env.TEST_URL+"games/munch/index.html?mode=story&to="+url);
  await page.waitForSelector("#meadowPaths");
  await tap('.s2-lv.boss');
  await tap('.s2-reveal [data-action=next]');
  await page.waitForSelector('#makeTen .jamStep');
  {
    const word=await page.evaluate(()=>Arcade.WordTrails.next(Arcade.Store.active(),1).answer);
    await page.locator('#makeTen footer').getByRole('button',{name:word,exact:true}).tap();
    await tap('.trailNext');
  }
  await page.locator('.jamStep').filter({hasText:'2 of 3'}).waitFor();
  await page.locator('#makeTen .choice').filter({hasText:/^3$/}).tap();
  await tap('.trailNext');
  const press=name=>page.locator('#makeTen').getByRole('button',{name,exact:true});
  const count=()=>page.evaluate(()=>Arcade.Store.active().learn.practice.length);
  const before=await count();
  await press('Add one inch').tap();
  await press('Remove one inch').tap();
  await press('Add five inches').tap();
  assert.equal(await page.locator('.lemonBridge i').count(),5);
  for(let i=0;i<5;i++)await press('Remove one inch').tap();
  await press('Add one inch').press('Enter');
  assert.equal(await count(),before);
  await press('Check').tap();
  assert.ok(await press('Check').isDisabled());
  for(let i=0;i<3;i++)await press('Add one inch').tap();
  assert.equal(await page.locator('.inchStrip i').count(),4);
  await press('Check').tap();
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.slice(-2).map(x=>[x.ok,x.help,x.retry])),
    [[false,false,false],[true,true,true]]);
  await tap('.trailNext');
  await page.waitForFunction(()=>window.__munch.G.active);
  await page.goto(process.env.TEST_URL);
  await page.locator('#bootPlay').evaluate(b=>b.click());
  await page.locator('#playBtn:visible,#modeFree:visible').first().waitFor();
  if(await page.isVisible('#playBtn'))await tap('#playBtn');
  await tap('#modeFree');
  await page.evaluate(()=>Arcade.Parent.open({tab:'progress'}));
  assert.match(await page.innerText('.spellingPractice'),/drum/);
  assert.deepEqual(errors,[]);
  console.log('144 contexts, 6 maps, transfer, retry, boss review and reload passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
