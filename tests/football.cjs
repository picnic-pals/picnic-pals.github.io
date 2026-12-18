// Run against the local hub using TEST_URL and CHROMIUM, as in tests/check.sh.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
    await page.fill('#nkName','Trial');
    await page.tap('#nkGo');
    await page.evaluate(()=>{
      const p=Arcade.Store.active();
      p.age=7;
      p.talk='auto';
      Arcade.Store.save();
    });
    await page.tap('#modeFree');
    await page.tap('.tile.football');
    await page.waitForSelector('.fb-ans');
    assert.equal(await page.evaluate(()=>Arcade.Talk.mode()),'tap');
    await page.tap('#fbSpeak');
    await page.waitForFunction(()=>Arcade.Voice.last?.text===__football.G.q.say);
    await page.evaluate(()=>{
      Arcade.Store.active().talk='off';
      Arcade.Voice.last=null;
    });
    await page.tap('#fbSpeak');
    assert.equal(await page.evaluate(()=>Arcade.Voice.log.at(-1).said),false);
    await page.evaluate(()=>{Arcade.Store.active().talk='auto';});

    const idx=await page.evaluate(()=>__football.G.q.answer);
    await page.focus('.fb-ans[data-idx="'+idx+'"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>__football.G.qSeq),1);
    await page.keyboard.press(String(idx+1));
    await page.waitForFunction(()=>__football.G.phase==='aim_angle');
    assert.equal(await page.evaluate(()=>__football.G.qSeq),1);
    await page.tap('#fbFieldWrap');
    assert.equal(await page.evaluate(()=>__football.G.phase),'aim_dist');
    await page.tap('#fbFieldWrap');
    await page.waitForFunction(()=>__football.G.phase!=='flying');
    await page.reload();
    const data=await page.evaluate(()=>Arcade.Store.active().games.football);
    assert.equal(data.throws,1);
    assert.deepEqual(data.recent,[1]);
    assert.deepEqual(errors,[]);
    console.log('Picnic Pass read-aloud, mute, keyboard, single credit, touch and reload passed');
  } finally {await browser.close();}
})();
