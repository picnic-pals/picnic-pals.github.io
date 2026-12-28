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
    const A=Arcade,E=A.PracticeEvidence,D=A.Domains,T=A.TrailPractice;
    const failures=[];
    function check(name,condition){if(!condition)failures.push(name);}
    for(const skill of ['muldiv','equiv','round3','frac','missing']){
      const id='ff:g3:'+skill;
      check(id,D.grade(id)===5 && D.domain(id)===({frac:'Fractions',round3:'Place value'}[skill]||'Operations'));
    }
    for(const kind of ['clean','repeat','help','retry','miss','other','old','family','pinned']){
      const p=A.Store.blank('Trial','mochi');p.age=6;A.Store.startByAge(p);
      if(kind==='family')p.levels={math:'1'};
      if(kind==='pinned')p.math.pin=true;
      for(let i=0;i<4;i++){
        E.record(p,'foodfight',kind==='other'?'ff:g3:frac':'ff:compare:g1',kind==='repeat'?1:i,
          kind!=='miss'||i<2,{level:3,help:kind==='help',retry:kind==='retry'});
        if(kind==='old')E.history(p).at(-1).day='2000-01-01';
      }
      const before=JSON.stringify(p),plan=T.plan(p);
      check(kind,plan.topic===(kind==='clean'?'Compare groups':'Number bonds'));
      check(kind+' arcade', (D.entry(p,'math')?.skill||null)===(kind==='clean'?'teen':null));
      check(kind+' preview',before===JSON.stringify(p));
    }
    const p=A.Store.active();
    A.Store.settings.muteAll=true; A.Store.settings.voice=false;
    p.levels={math:'3'};
    const plan=T.plan(p);
    check('grade 3',plan.topic==='Multiply');
    window.responses=[];
    A.storyMath({plan,pace:{count:4},count:4,answer:ok=>responses.push(ok),close:done=>window.done=done});
    return failures;
  });
  assert.deepEqual(checks,[]);
  const answer=name=>page.locator('#makeTen footer').getByRole('button',{name,exact:true});
  const next=()=>tap('#makeTen .trailNext');
  await answer('12').tap();await next();
  await answer('4').press('Enter');await next();
  await answer('2').tap();await next();
  assert.match(await page.innerText('#makeTen .compareStory'),/Pip packs/);
  await answer('3').tap();await next();
  await page.waitForFunction(()=>window.done);
  assert.deepEqual(await page.evaluate(()=>window.responses),[true,true,true,true]);
  await page.reload();
  await page.waitForSelector('.s2-place');
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active();
    A.storyMath({plan:A.TrailPractice.plan(p),count:2,answer(){},close(){}});
  });
  await answer('8').tap();
  await answer('Help me').tap();
  for(let i=0;i<5;i++)await answer('Fill one basket').tap();
  await answer('15').tap();await next();
  assert.match(await page.innerText('#makeTen .sum'),/4 × 4/);
  await answer('16').tap();await next();
  await page.waitForSelector('#makeTen',{state:'detached'});
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.slice(-3).map(x=>[x.ok,x.help,x.retry])),
    [[false,false,false],[true,true,true],[true,false,false]]);
  assert.deepEqual(errors,[]);
  console.log('Cross-game placement and Grade 3 Story transfer passed');
 }finally{await browser.close();}
})();
