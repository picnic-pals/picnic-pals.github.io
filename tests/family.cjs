const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    for (const [width,height] of [[390,844],[1280,800]]) {
      const p=await browser.newPage({viewport:{width,height}});
      p.setDefaultTimeout(6000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8062/');
      await p.click('#bootPlay');
      await p.fill('#nkName','Alex');
      await p.click('#nkAge button[aria-label="Age 6"]');
      await p.click('#nkGo');
      await p.waitForSelector('#modeFree');
      const second=await p.evaluate(()=>{
        const {Store,Parent,Curriculum:C,Ladder:L}=Arcade;
        const child=Store.active();
        child.age=6;
        const other=Store.add('Bea','mochi');
        Store.startByAge(other);
        Store.setActive(child.id);
        C.recordAnswer(child,'add10',true,{key:'2 + 3'});
        C.recordAnswer(child,'add10',true,{hint:true});
        C.recordAnswer(child,'add10',false,{});
        const state=L.state(child,'math');
        state.mast.add10={due:L.dayN(),done:1,h:1};
        Object.assign(child.skills.add10,{status:'mastered',placed:false});
        Object.assign(child.skills.count10,{status:'mastered',placed:true});
        Object.assign(child.skills.sub10,{status:'mastered',placed:false,testedOut:true});
        Parent.open({tab:'progress'});
        return other.id;
      });
      const view=p.locator('.familyView');
      const math=view.locator('[data-family=math]');
      assert.match(await view.innerText(),/Alex/);
      assert.deepEqual(await math.locator('.famLine b').allTextContents(),['1','1','1']);
      assert.match(await math.innerText(),/mastered in play · 1/);
      assert.match(await math.innerText(),/Tested out · 1/);
      assert.match(await math.innerText(),/Due for review/);
      assert.match(await math.innerText(),/four spoons/);
      await math.locator('.famEvidence summary').click();
      assert.match(await math.locator('.famEvidence').innerText(),/1 of 2 correct\s+1 different item solved/);
      assert.equal(await view.locator('[data-family=reading] .famLine').count(),0);
      assert.ok(await view.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await p.click('[data-kid="'+second+'"]');
      assert.match(await view.innerText(),/Bea/);
      assert.equal(await view.locator('.famLine').count(),0);
      assert.doesNotMatch(await view.innerText(),/Alex|Due for review/);
      assert.deepEqual(errors,[]);
      console.log(width,'family summary passed');
    }
  } finally {await browser.close();}
})();
