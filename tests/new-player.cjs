const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(12000);
    await page.goto(process.env.TEST_URL);
    await page.locator('#bootPlay').evaluate(b=>b.click());
    await page.fill('#nkName','Trial');
    const group=page.locator('#nkAge');
    const pick=name=>group.getByRole('button',{name,exact:true});
    const make=()=>page.tap('#nkGo');
    await make();
    assert.equal(await page.evaluate(()=>Arcade.Store.profiles().length),0);
    assert.equal(await group.locator('[aria-pressed=true]').count(),0);
    assert.ok(await group.locator(':focus').count());
    await pick('Age 6').tap();
    await pick('Grade').tap();
    await make();
    assert.equal(await page.evaluate(()=>Arcade.Store.profiles().length),0);
    await pick('Grade 2').press('Enter');
    await page.tap('text=Bloop');
    assert.equal(await pick('Grade 2').getAttribute('aria-pressed'),'true');
    await make();
    await page.tap('#modeFree');
    await page.waitForSelector('#wordTile');
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>{
      const p=Arcade.Store.active();
      return [p.age,p.levels.math,p.levels.reading,Arcade.Store.profiles().length];
    }),[null,'2','2',1]);
    await page.evaluate(()=>window.__hub.goHome());
    await page.tap('#modeStory');
    await page.waitForURL('**/games/munch/**');
    await page.waitForSelector('#sbkSkip',{state:'attached'});
    await page.tap('#sbkSkip');
    await page.waitForSelector('.s2-place');
    assert.deepEqual(await page.evaluate(()=>{
      const A=Arcade,p=A.Store.active();
      return [A.Story.config(p,0).skill,A.Ladder.pick(p,'reading').skill,A.TrailPractice.plan(p).topic];
    }),['a_mix','longvowel','Place value']);
    assert.deepEqual(errors,[]);
    console.log('Required choice, grade-only player, saved placement and Story passed');
  }finally{await browser.close();}
})();
