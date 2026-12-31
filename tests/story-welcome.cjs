const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    const base=process.env.TEST_URL || 'http://127.0.0.1:8000/';
    page.setDefaultTimeout(15000);
    const scene=page.locator('.storyWelcome');
    const enter=async()=>{
      await page.goto(base+'index.html#mode');
      await page.tap('#modeStory');
      await page.waitForURL('**/games/munch/**');
    };
    const beat=name=>page.waitForSelector('.storyWelcome[open][data-beat="'+name+'"]');
    const map=async()=>{
      await scene.waitFor({state:'detached'});
      await page.waitForSelector('.s2-place.cur');
      assert.equal(await page.isVisible('#sbkSkip'),false);
      assert.equal(page.url().includes('welcome='),false);
    };
    await page.goto(base);
    await page.fill('#nkName','Trial');
    await page.tap('text=Bloop');await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.evaluate(()=>{
      Arcade.Store.settings.muteAll=true;
      Arcade.Store.active().age=6;
      Arcade.Store.save();
    });
    await page.tap('#modeStory');
    await page.waitForSelector('#sbkSkip');
    assert.equal(await scene.count(),0);
    await page.tap('#sbkSkip');
    await map();
    const save=()=>page.evaluate(()=>{
      const p=Arcade.Store.active();
      return JSON.stringify([p.id,p.stars,p.story.stops,p.learn?.practice,p.story.introSkipped]);
    });
    const before=await save();
    await enter();
    await beat('wind');
    assert.ok(await page.evaluate(()=>document.activeElement.matches('.storyWelcome button') &&
      document.querySelector('.storyWelcome').matches(':modal')));
    assert.match(await scene.locator('.sw-hero').getAttribute('src'),/blueberry\/oops/);
    assert.match(await scene.locator('.sw-pal').getAttribute('src'),/mochi\/oops/);
    await page.keyboard.press('Tab');
    await page.setViewportSize({width:844,height:390});
    await beat('trail');
    assert.match(await scene.innerText(),/Find Dora Dumpling!\s*Tap Berry Meadow/);
    const controls=await scene.locator('button').boundingBox();
    assert.ok(controls.height>=44 && controls.x+controls.width<=844);
    await map();
    assert.equal(await save(),before);
    assert.ok(await page.evaluate(()=>document.activeElement.matches('.s2-place.cur')));
    await page.reload();
    await map();
    await enter();
    await beat('trail');
    await page.keyboard.press('Escape');
    await map();
    // A world reached on a later visit has its own rescue. Never spoil a locked place.
    await page.evaluate(()=>{
      const A=Arcade,p=A.Store.active();
      for(const i of A.Story2.LEVELS[0])A.Story.record(p,i,{finished:true,correct:5,wrong:0,stars:2});
      for(const id of A.Story2.met(p))A.Story2.meta(p).asked[id]=1;
      A.Store.save();
    });
    await enter();await beat('wind');
    assert.match(await scene.locator('.sw-pal').getAttribute('src'),/banana\/oops/);
    await scene.locator('button').tap();await map();
    assert.equal(await page.innerText('.s2-place.cur .nm'),'Tap Lemonade Lagoon');
    await page.emulateMedia({reducedMotion:'reduce'});
    await enter();
    await map();
    assert.equal(await scene.count(),0);
    assert.deepEqual(errors,[]);
    console.log('Story opening, saved hero, rotation, landing, reload, skips, Lagoon and reduced motion passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
