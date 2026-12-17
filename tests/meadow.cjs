const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const tap=s=>page.locator(s).first().tap();
  await page.goto(process.env.TEST_URL);
  await tap('#bootPlay');
  await page.fill('#nkName','Trial');
  await tap('text=Bloop');
  await tap('#nkGo');
  await page.evaluate(()=>{Arcade.Store.settings.placement=false;Arcade.Store.save();});
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  await page.evaluate(()=>document.querySelector('#sbkSkip').click());
  await tap('.s2-place');
  await tap('.s2-lv');
  const box=page.locator('#berryBeat');
  await box.waitFor();
  assert.match(await box.innerText(),/Bloop/);
  const snapshot=()=>page.evaluate(()=>{const p=Arcade.Store.active();return [p.stars,p.skills,p.story.stops];});
  const before=await snapshot();
  const pick='#berryBeat .picks button:enabled';
  for(let i=0;i<5;i++) await tap(pick);
  await page.waitForSelector('#berryBeat.found');
  assert.deepEqual(await snapshot(),before);
  await page.waitForTimeout(550);
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.cell')?.getBoundingClientRect().width>=60);
  await page.evaluate(()=>{
    const m=window.__munch;
    m.noBonusCue=true;
    Arcade.BonusQ.pick=()=>({q:'Look at ____ big sun!',parts:[],answer:0,choices:['the','said','is','jump'].map(text=>({text,emoji:'<span class="ea-word">'+text+'</span>',hideText:true,parts:[]}))});
    m.openBonus(m.PL[0]);
  });
  await page.waitForSelector('.wordBonus');
  assert.ok(await page.locator('.choice').evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1)));
  // Fixture for the final encounter. No real profile or saved progress is used.
  await page.evaluate(()=>{
    const A=Arcade,u=A.Store.active(),s=A.Story.data(u);
    A.Story2.LEVELS[0].slice(0,5).forEach(i=>s.stops[A.Story.path(u)+':'+i]={passed:true,stars:2,plays:1});
    A.Store.save();
  });
  await page.reload();
  await tap('.s2-place');
  await tap('.s2-lv.boss');
  await page.getByText(/I spilled my jam/).waitFor();
  await tap('.s2-reveal [data-action="next"]');
  await page.waitForFunction(()=>window.__munch.G.active);
  await page.evaluate(()=>{
    const m=window.__munch;
    m.B.plannedAt=-1;
    m.goTo(m.nearestGood(m.PL[0]));
  });
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>Number(document.querySelector('.jamTrail')?.getAttribute('aria-valuenow'))>0);
  // Finish via the board's existing test controls. Real answer, reward and save handlers run.
  for(let i=0;i<15;i++){
    await page.waitForTimeout(630);
    const done=await page.evaluate(()=>{
      const m=window.__munch,pl=m.PL[0];
      if(!m.G.active||pl.done)return true;
      const cell=m.nearestGood(pl);
      if(cell>=0){m.goTo(cell);m.munch(0);}
      return false;
    });
    if(done)break;
  }
  await page.getByText(/Bloop and Bramble cleared/).waitFor();
  await tap('.s2-win [data-action="next"]');
  await page.getByText(/is free!/).first().waitFor();
  await page.reload();
  await page.waitForSelector('.s2-place[data-k="1"]');
  assert.ok(await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active();
    return A.Story2.bossBeaten(p,0)&&A.Story2.met(p).includes(A.Story2.PLACES[0].art.friend)&&A.Story2.hero(p)==='blueberry';
  }));
  assert.deepEqual(errors,[]);
  console.log('Berry Meadow start, bonus labels, saved trail and Bramble passed');
 }finally{await browser.close();}
})();
