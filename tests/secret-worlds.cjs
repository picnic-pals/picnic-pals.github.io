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
    const A=Arcade,p=A.Store.active(),S=A.Story;
    for(const i of A.Story2.LEVELS.flat().slice(0,24))S.data(p).stops[S.path(p)+':'+i]={passed:true,stars:1};
    A.Store.settings.orientFree=true;
    A.Store.settings.voice=false;A.Store.save();
  });
  for(const [world,game,home,k] of [['woods','moon','.mp-home',3],['hills','football','#fbHome',2],['lagoon','packer','#pkHome',1]]){
    await page.setViewportSize(game==='packer'?{width:390,height:844}:{width:1024,height:768});
    const url=process.env.TEST_URL+'games/'+game+'/index.html?secret='+world;
    const map=process.env.TEST_URL+'games/munch/index.html?mode=story&to='+await page.evaluate(k=>Arcade.Story2.LEVELS[k][0],k);
    await page.evaluate(place=>sessionStorage.setItem('pp.secretTrip',JSON.stringify({place,playerId:'wrong'})),world);
    await page.goto(url);
    await page.waitForURL('**/index.html?from=game#games');
    await page.goto(map);
    for(const done of [false,true]){
      await tap('.sl-spot[data-secret="'+world+'"]');
      await tap('[data-sl-go]');
      await page.waitForSelector('.sl-game-banner');
      if(game==='moon'&&!done)for(const width of [320,375,390,430,768]){
        await page.setViewportSize({width,height:844});
        await page.waitForTimeout(250);
        const gap=await page.evaluate(()=>{
          const rect=s=>document.querySelector(s).getBoundingClientRect();
          return rect('.sl-game-banner').left-rect('.mp-home').right;
        });
        assert.ok(gap>=8,'Home clearance at '+width);
      }
      if(done){
        // Trigger each adapter at its completion boundary without replaying the sport.
        await page.evaluate(game=>{
          const p=Arcade.Store.active();
          if(game==='moon')__moon.arrive();
          else if(game==='football')Arcade.Football.ensureData(p).hits+=3;
          else p.games.packer.orders=(p.games.packer.orders||0)+3;
          // A child may leave in the same frame as the last catch/order.
          if(game!=='moon' && !Arcade.secretRoundComplete())throw Error('Late completion');
        },game);
        if(game==='moon'){
          await page.waitForFunction(()=>__moon.G.view==='book'||__moonSecret.ended());
          await page.evaluate(()=>{if(__moon.G.view==='book')__moon.closeBook()});
        }
        await page.waitForSelector('#slSecretEnd button:focus');
        await page.keyboard.press('Enter');
      }else await tap(home);
      await page.waitForSelector('.sl-spot[data-secret="'+world+'"]');
      assert.equal(await page.evaluate(w=>!!Arcade.Store.active().storySecrets[w].charm,world),done);
      console.log(world,done?'charm':'early return');
    }
    await page.reload();
    await page.waitForSelector('.sl-has-charm');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
