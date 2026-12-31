const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page=await browser.newPage({viewport:{width:820,height:1180},hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.TEST_URL);
    await page.fill('#nkName','Trial');
    await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.waitForSelector('#modeFree');
    await page.evaluate(()=>{
      Arcade.Store.active().age=7;
      Arcade.Store.settings.voice=true;
      Arcade.Store.save();
    });
    await page.goto(process.env.TEST_URL+'games/room/index.html');
    await page.tap('#rdemo [data-go]');
    // Check speech requests only. Audio quality needs a real device.
    await page.evaluate(()=>{
      window.lines=[];
      speechSynthesis.speak=u=>window.lines.push(u.text);
    });
    await page.tap('#storybookBtn');
    const key=k=>page.keyboard.press(k);
    const focused=()=>page.evaluate(()=>!!document.activeElement.closest('#friendStorybook'));
    for(const k of ['Shift+Tab','Tab','Tab']){
      await key(k);
      assert.ok(await focused());
    }
    await key('Enter');
    await page.waitForSelector('.fsb-scene');
    await page.tap('[data-mode=self]');
    const bubble=page.locator('.fsb-bub, .fsb-cap').first();
    await bubble.focus();
    await page.evaluate(()=>window.lines=[]);
    await key('Enter');
    assert.equal(await page.evaluate(()=>window.lines.length),1);
    assert.equal(await page.getAttribute('.fsb-scene','data-page'),'1');
    await page.evaluate(()=>Arcade.Store.settings.voice=false);
    await page.locator('.fsb-btxt .w').first().tap();
    assert.equal(await page.evaluate(()=>window.lines.length),1);
    await key('ArrowRight');
    assert.equal(await page.getAttribute('.fsb-scene','data-page'),'2');
    assert.ok(await focused());
    await key('Escape');
    assert.ok(await focused());
    await key('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'storybookBtn');
    await page.reload();
    assert.equal(await page.evaluate(()=>Arcade.Store.active().friendStories.mode),'self');
    assert.deepEqual(errors,[]);
    console.log('Storybook focus, speech requests, mute and reload passed');
  } finally {await browser.close();}
})();
