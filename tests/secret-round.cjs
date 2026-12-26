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
    const {Store,Story:S,Story2:T}=Arcade,p=Store.active();
    for(const i of T.LEVELS[0].slice(0,3))S.data(p).stops[S.path(p)+':'+i]={passed:true,stars:1};
    Store.save();
    sessionStorage.setItem('pp.secretTrip',JSON.stringify({place:'meadow',playerId:'another',done:true}));
  });
  const map=process.env.TEST_URL+'games/munch/index.html?mode=story&to=0';
  await page.goto(map);
  await page.waitForSelector('.sl-spot');
  assert.equal(await page.evaluate(()=>!!Arcade.Store.active().storySecrets.meadow.charm),false);
  const progress=()=>page.evaluate(()=>{
    const p=Arcade.Store.active();
    return JSON.stringify([Arcade.Story.data(p).stops,p.skills,p.learn?.rate]);
  });
  const before=await progress();
  await tap('.sl-spot');
  await page.waitForSelector('[data-sl-go]:focus');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('[data-sl-back]:focus').count());
  await page.keyboard.press('Escape');
  await tap('.sl-spot');
  await tap('[data-sl-go]');
  await page.waitForFunction(()=>!!window.__fixitSecret);
  const stars=await page.evaluate(()=>Arcade.Store.active().stars);
  for(let i=1;i<=3;i++){
    await page.evaluate(()=>{
      const f=__fixit,j=f.G.job;
      f.T.fix=20;
      if(f.G.phase==='find')f.tapAt(j.part.x,j.part.y);
      f.pick(j.tool);
    });
    await page.waitForFunction(n=>__fixitSecret.fixed()===n,i);
    if(i<3)await page.waitForFunction(()=>!__fixit.busy());
  }
  await tap('#fxStageGo');
  if(await page.isVisible('#fxNewGo'))await tap('#fxNewGo');
  await page.waitForSelector('#fxSecretGo:focus');
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('#fxSecretGo:focus').count());
  assert.equal(await page.evaluate(()=>Arcade.Store.active().stars),stars+1);
  await page.keyboard.press('Enter');
  await page.waitForSelector('.sl-has-charm');
  await page.reload();
  await page.waitForSelector('.sl-has-charm');
  assert.equal(await page.evaluate(()=>Arcade.Store.active().storySecrets.meadow.plays),1);
  assert.equal(await progress(),before);
  assert.deepEqual(errors,[]);
  console.log('Secret return, profile isolation, keyboard, normal star and saved charm passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
