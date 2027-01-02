const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const portrait = {width:390,height:844}, landscape = {width:844,height:390};
    const p = await browser.newPage({viewport:portrait,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    // Simulate a stale device report while the visible viewport changes.
    await p.addInitScript(() => {
      if (screen.orientation) Object.defineProperty(screen.orientation,'type',{get:()=> 'landscape-primary'});
    });
    const url = process.env.TEST_URL;
    await p.goto(url);
    const id = await p.evaluate(() => {
      const S = Arcade.Store, player = S.add('Trial','blueberry');
      player.age = 7;
      S.settings.muteAll = true;
      S.setActive(player.id);
      S.save();
      return player.id;
    });
    await p.goto(url+'games/moon/index.html');
    const play = p.locator('#orientTurn.on .orient-keep');
    await play.waitFor();
    await p.setViewportSize(landscape);
    await p.waitForFunction(()=>!Arcade.Orient.blocked());
    await p.setViewportSize(portrait);
    await play.tap();
    await p.waitForFunction(()=>!Arcade.Orient.blocked());
    await p.reload();
    await p.waitForSelector('[data-k=go]');
    assert.equal(await p.evaluate(()=>Arcade.Orient.blocked()),false);
    await p.goto(url+'games/fixit/index.html');
    await p.waitForSelector('#wsEntry');
    for (const size of [portrait,{width:667,height:375},{width:320,height:568},landscape]) {
      await p.setViewportSize(size);
      await p.waitForTimeout(350);
      const entry = await p.locator('#wsEntry').boundingBox();
      const scene = await p.locator('#fxScene').boundingBox();
      const meter = await p.locator('#fxMeter').boundingBox();
      assert.ok(entry.height >= 43.9 && entry.x >= meter.x+meter.width && entry.y+entry.height <= scene.y,JSON.stringify({size,entry,meter,scene}));
    }
    await p.tap('#wsEntry');
    await p.waitForSelector('.ws-mode-card');
    assert.doesNotMatch(await p.locator('body').innerText(), /2\.0|version/i);
    await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await p.waitForSelector('.ws-mode-card');
    assert.equal(await p.evaluate(()=>Arcade.Store.active().id),id);
    assert.deepEqual(errors,[]);
    console.log('View changes, same-tab play, Fix-It layout and return passed');
  } finally { await browser.close(); }
})();
