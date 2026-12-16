const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    for (const [width,height] of [[390,844],[1280,800]]) {
      const p=await browser.newPage({viewport:{width,height},hasTouch:true});
      p.setDefaultTimeout(5000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8060/');
      await p.click('#bootPlay');
      await p.fill('#nkName','Trial');
      await p.click('#nkGrownup');
      const [a,b]=(await p.innerText('#gate .q')).match(/\d+/g).map(Number);
      await p.locator('#gate').getByText(String(a*b),{exact:true}).click();
      const tap=name=>p.locator('#startQuiz').getByRole('button',{name,exact:true}).tap();
      const begin=async()=>{ await p.tap('#findStart'); await tap('Start'); };
      const level=s=>p.locator('[data-nklv="'+s+'"]');
      assert.doesNotMatch(await level("math").locator('option[value="3"]').textContent(),/fallback/);
      assert.doesNotMatch(await level("reading").locator('option[value="3"]').textContent(),/fallback/);
      await begin();
      await tap('4');
      await tap('Cancel');
      assert.equal(await level('math').inputValue(),'auto');
      await level('math').selectOption('1');
      await begin();
      await tap('Skip subject');
      await tap('Cancel');
      assert.equal(await level('math').inputValue(),'1');
      assert.equal(await level('reading').inputValue(),'auto');
      await begin();
      for(const answer of ["m","b","s","f","cat","pig"]) await tap(answer);
      assert.match(await p.innerText("#startQuiz"),/Long vowels/);
      await tap("Cancel");
      assert.equal(await level("reading").inputValue(),"auto");
      await level('math').selectOption('auto');
      await begin();
      for(const answer of ['4','8','5','8','3','7','8','n','d']) await tap(answer);
      await tap('Use suggestions');
      assert.equal(await level('math').inputValue(),'2');
      assert.equal(await level('reading').inputValue(),'pk');
      await p.click('#nkGo');
      await p.waitForSelector('#modeFree');
      await p.reload();
      const result=await p.evaluate(()=>{
        const player=Arcade.Store.active();
        return [Arcade.Curriculum.track(player,'math').current,Arcade.Curriculum.track(player,'reading').current,player.levels.math,player.levels.reading,Object.values(player.skills).some(s=>s.attempts>0)];
      });
      assert.deepEqual(result,['a_mix','letters','2','pk',false]);
      assert.deepEqual(errors,[]);
      console.log(width,'placement passed');
    }
  } finally {await browser.close();}
})();
