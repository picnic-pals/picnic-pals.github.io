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
  assert.deepEqual(errors,[]);
  console.log('Grade 1–3 boss builders passed');
 }finally{await browser.close()}
})();
