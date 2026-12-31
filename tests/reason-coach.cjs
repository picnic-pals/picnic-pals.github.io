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
  const findings=await page.evaluate(()=>{
    const A=Arcade,C=A.TrailCoach;
    A.Store.settings.voice=false;
    const issues=[];
    for(const topic of ['reason','measure','geometry','vocab'])for(const grade of [1,2,3]){
      const deck=A.TrailCards[topic+grade];
      for(const q of deck){
        const next=C.nextCard(deck,[{sequence:q.index,ok:false}]);
        if(next.answer===q.answer || C.strategy(next)!==C.strategy(q))issues.push(q.id);
        for(const wrong of q.wrong){
          if(!C.feedback(q,wrong) || /undefined|NaN/.test(C.feedback(q,wrong)))issues.push([q.id,wrong]);
        }
      }
      const past=[];
      for(let i=0;i<deck.length;i++){
        const next=C.nextCard(deck,past);
        past.push({sequence:next.index,ok:i%4!==0});
      }
      if(new Set(past.map(r=>r.sequence)).size<deck.length-2)issues.push('stuck '+topic+grade);
    }
    return issues;
  });
  assert.deepEqual(findings,[]);
  const start=()=>page.evaluate(()=>Arcade.storyMath({puzzle:{topic:'reason',level:1},count:1,answer(){},close(){}}));
  await start();
  const pick=value=>page.locator('#makeTen footer').getByRole('button',{name:String(value),exact:true});
  const note=page.locator('#makeTen p');
  await pick(5).tap();
  assert.match(await note.textContent(),/smaller group/);
  await pick(7).press('Enter');
  assert.match(await note.textContent(),/extra amount/);
  await pick(12).tap();
  await tap('.trailNext');
  await page.waitForSelector('#makeTen',{state:'detached'});
  await page.reload();
  await page.waitForSelector('.s2-place');
  await start();
  const next=await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active(),deck=A.TrailCards.reason1;
    const q=A.TrailCoach.nextCard(deck,A.PracticeEvidence.trailHistory(p).filter(x=>x.skill==='trail:reason'));
    return [q.answer,q.text,A.TrailCoach.strategy(q)];
  });
  assert.equal(next[2],'larger');
  assert.notEqual(next[0],12);
  assert.ok((await page.innerText('#makeTen .compareStory')).includes(next[1]));
  await pick(next[0]).tap();
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.slice(-4).map(x=>[x.ok,x.help,x.retry])),
    [[false,false,false],[false,true,true],[true,true,true],[true,false,false]]);
  await tap('.trailNext');
  await page.waitForSelector('#makeTen',{state:'detached'});
  for(const level of [2,3]){
    await page.evaluate(level=>Arcade.storyMath({puzzle:{topic:'measure',level},count:1,answer(){},close(){}}),level);
    await pick(5).tap();
    assert.match(await note.textContent(),level===2?/end mark/:/rows plus columns/);
    await page.waitForSelector(level===2?'.countSpaces':'.countRows');
    for(const [width,height] of [[320,568],[844,390],[390,844]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(150);
      const overflow=await page.locator('#makeTen').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
      assert.deepEqual(overflow,[0,0],level+' at '+width);
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  assert.deepEqual(errors,[]);
  console.log('Reasoning and measurement feedback, fresh practice, keyboard, reload and credit passed');
 }finally{await browser.close()}
})();
