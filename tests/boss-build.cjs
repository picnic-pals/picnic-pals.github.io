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
  for(const [topic,level] of [['measure',1],['measure',2],['measure',3],['reason',1],['reason',2],['reason',3]]){
    const answer=await page.evaluate(([topic,level])=>{
      const A=Arcade;
      A.Store.settings.voice=false;
      A.storyMath({boss:true,puzzle:{topic,level},count:1,answer(){},close(){}});
      return A.TrailCards[topic+level][0].answer;
    },[topic,level]);
    for(const [width,height] of [[320,568],[844,390],[390,844]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(150);
      assert.ok(await page.locator('#makeTen').evaluate(e=>e.scrollWidth<=e.clientWidth+1),topic+level+' at '+width);
    }
    const input=topic==='measure'&&level<3?Array(answer).fill('Add one inch'):String(answer).split('');
    for(const key of input)await page.locator('.buildKeys').getByRole('button',{name:key,exact:true}).tap();
    await page.getByRole('button',{name:'Check',exact:true}).tap();
    await tap('.trailNext');
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  for(const level of [1,2,3]){
    const [answer,before]=await page.evaluate(level=>{
      const A=Arcade,deck=A.TrailCards['reason'+level];
      A.storyMath({boss:true,world:'caves',puzzle:{topic:'reason',level},count:1,answer(){},close(){}});
      return [deck[deck[0].nextIndex??1].answer,A.Store.active().learn.practice.length];
    },level);
    const press=name=>page.locator('#makeTen').getByRole('button',{name,exact:true});
    await press('Add 10 cookies').press('Enter');
    await press('Remove 10 cookies').tap();
    assert.ok(await press('Seal tray').isDisabled());
    for(let n=0;n<Math.floor(answer/10);n++)await press('Add 10 cookies').tap();
    for(let n=0;n<answer%10;n++)await press('Add 1 cookie').tap();
    assert.equal(await page.locator('.cookieTray b').count(),Math.floor(answer/10));
    assert.equal(await page.locator('.cookieTray i').count(),answer%10);
    assert.equal(await page.evaluate(()=>Arcade.Store.active().learn.practice.length),before);
    await press('Seal tray').tap();
    await tap('.trailNext');
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  for(const world of ['hills','peaks'])for(const level of [1,2,3]){
    const {answer,before}=await page.evaluate(([world,level])=>{
      const A=Arcade,p=A.Store.active(),topic='geometry';
      const prev=A.PracticeEvidence.trailHistory(p).findLast(x=>x.skill==='trail:geometry'&&x.level===level);
      A.storyMath({boss:true,world,puzzle:{topic,level},count:1,answer(){},close(){}});
      const deck=A.TrailCards[topic+level];
      const applied=A.Domains.automatic(p,'math') && A.Domains.floor(p)>=3;
      const index=prev ? deck[prev.sequence].nextIndex : applied ? ({1:12,2:10}[level]??0) : 0;
      const card=deck[index];
      if(!document.querySelector('#makeTen .compareStory').textContent.includes(card.text))
        throw Error('Unexpected '+world+' geometry prompt for grade '+level+' expected '+index);
      return {answer:card.answer,before:p.learn.practice.length};
    },[world,level]);
    for(const [width,height] of [[320,568],[844,390]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(150);
      const size=await page.locator('#makeTen').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
      assert.deepEqual(size,[0,0],world+level+' at '+width);
    }
    const press=name=>page.locator('#makeTen').getByRole('button',{name,exact:true});
    if(world==='hills'){
      await press('Previous block').press('Enter');
      for(let i=0;i<2 && !(await page.innerText('.shapeBlock')).includes(answer);i++)
        await press('Next block').press('Enter');
    }else{
      assert.ok(await press('Serve').isDisabled());
      await tap('.shapeCake');
      await press(answer).tap();
    }
    assert.equal(await page.evaluate(()=>Arcade.Store.active().learn.practice.length),before);
    await press(world==='hills'?'Stack':'Serve').tap();
    await tap('.trailNext');
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  // Resume after a prior card in the original save format and build
  // lengths in the requested unit, including irregular plurals.
  await page.setViewportSize({width:390,height:844});
  for(const [index,unit,plural] of [[9,'foot','feet'],[10,'centimeter','centimeters'],[11,'hand span','hand spans']]){
    const answer=await page.evaluate(i=>{
      const A=Arcade,kid=A.Store.active(),deck=A.TrailCards.measure1;
      A.PracticeEvidence.record(kid,'puzzle','trail:measure',deck[i-1].id,true,{level:1,sequence:i-1});
      A.storyMath({boss:true,world:'lagoon',puzzle:{topic:'measure',level:1},count:1,answer(){},close(){}});
      return deck[i].answer;
    },index);
    const add=page.getByRole('button',{name:'Add one '+unit,exact:true});
    await add.tap();
    assert.ok((await page.innerText('.bossBuild')).includes('1 '+unit));
    for(let n=1;n<answer;n++)await add.tap();
    assert.ok((await page.innerText('.bossBuild')).includes(answer+' '+plural));
    await page.getByRole('button',{name:'Check',exact:true}).tap();
    await tap('.trailNext');
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  assert.deepEqual(errors,[]);
  console.log('Grade 1–3 boss builders passed');
 }finally{await browser.close()}
})();
