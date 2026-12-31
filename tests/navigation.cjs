const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(process.env.TEST_URL);
  await p.fill('#nkName','Trial');
  await p.tap('text=Bloop');
  await p.tap('#nkAge button[aria-label="Age 6"]');
  await p.tap('#nkGo');
  const player=await p.evaluate(()=>Arcade.Store.active().id);
  await p.evaluate(()=>{
    document.querySelector('#modeStory').click();
    document.querySelector('#modeFree').click();
  });
  await p.waitForTimeout(550);
  assert.ok(await p.isVisible('#gamesBack'));
  await p.tap('#gamesBack');
  await p.tap('#modeStory');
  await p.waitForSelector('#sbkSkip');
  await p.waitForTimeout(500);
  for(let i=0;i<13;i++){
    await p.keyboard.press('Tab');
    assert.ok(await p.evaluate(()=>document.activeElement.closest('#storybook')!==null));
  }
  await p.focus('#sbkSkip');
  await p.keyboard.press('Enter');
  await p.waitForSelector('.s2-place');
  await p.reload();
  await p.waitForSelector('.s2-place');
  assert.equal(await p.isVisible('#sbkSkip'),false);
  await p.goto(process.env.TEST_URL+'index.html#games');
  const tile=p.locator('#tiles [data-game=moon]');
  await tile.tap();
  await p.waitForSelector('#orientTurn.on .orient-back');
  await p.tap('.orient-back');
  await p.waitForURL(/#games$/);
  await p.waitForSelector("#games.on");
  await p.waitForFunction(()=>document.activeElement.dataset.game==='moon');
  const r=await tile.boundingBox();
  assert.ok(r.y>=0 && r.y+r.height<=844);
  assert.equal(await p.evaluate(()=>Arcade.Store.active().id),player);
  await tile.tap();
  await p.waitForSelector('#orientTurn.on');
  await p.setViewportSize({width:844,height:390});
  await p.waitForSelector('#orientTurn.on',{state:'hidden'});
  await p.waitForSelector('.mp-home');
  await p.setViewportSize({width:390,height:844});
  await p.waitForSelector('#orientTurn.on');
  await p.keyboard.press('Escape');
  await p.waitForSelector("#games.on");
  await p.waitForFunction(()=>document.activeElement.dataset.game==='moon');
  assert.deepEqual(errors,[]);
  console.log('Book keyboard, saved skip, rotation, exit and Free Play return passed');
 } finally {await b.close();}
})();
