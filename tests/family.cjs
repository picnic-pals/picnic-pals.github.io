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
      await p.locator('#bootPlay').evaluate(b=>{if(window.__brandBoot.isVisible())b.click();});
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
        const E=Arcade.PracticeEvidence;
        E.record(child,'football','add10','2+3',true,{link:E.fact('2+3')});
        E.history(child).at(-1).day='2024-01-01';
        E.record(child,'baseball','add10','4+3',true,{link:E.fact('4+3')});
        for(const item of ['6-2','5-1'])E.record(child,'baseball','sub10',item,false,{link:E.fact(item)});
        for(const object of ['spoons','cups']){
          const q=C.compareStory(9,5,4,object,object==='cups'?'plates':'forks','small',false);
          E.record(child,'math','math:compare:small',q.text,true,{comparison:'small',story:q});
        }
        E.record(child,'math','math:compare:small','practice',false,{comparison:'small'});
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
      const practice=p.locator('.practiceEvidence');
      await practice.locator('summary').click();
      assert.match(await practice.innerText(),/later day without help/);
      assert.match(await practice.innerText(),/another game without help/);
      assert.match(await practice.innerText(),/Try one together/);
      assert.match(await practice.innerText(),/1 different number pair solved independently/);
      assert.match(await practice.innerText(),/3 more spoons than forks/);
      assert.match(await practice.innerText(),/Still to check on another day/);
      assert.ok(await practice.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await p.click('[data-kid="'+second+'"]');
      assert.match(await view.innerText(),/Bea/);
      assert.equal(await view.locator('.famLine').count(),0);
      assert.doesNotMatch(await view.innerText(),/Alex|Due for review/);
      assert.equal(await practice.count(),0);
      const first=await p.evaluate(()=>{
        const A=Arcade,E=A.PracticeEvidence;
        const player=A.Store.profiles().find(x=>x.name==='Alex');
        const yesterday=A.today(new Date(Date.now()-86400000));
        E.history(player).at(-1).day=yesterday;
        const q=A.Curriculum.compareStory(12,7,5,'ducks','frogs','small',false);
        E.record(player,'baseball','wordprob',q.text,true,{comparison:'small',story:q});
        return player.id;
      });
      await p.click('[data-kid="'+first+'"]');
      await practice.locator('summary').click();
      assert.match(await practice.innerText(),/independently on a later day in Snack Slugger/);
      const summary=await practice.innerText();
      assert.doesNotMatch(summary.split('Take away to 10')[0],/Still to check/);
      assert.match(summary,/Take away to 10[^]*?Still to check/);
      await p.click('[data-kid="'+second+'"]');
      await p.addScriptTag({url:'/games/munch/trail-cards.js'});
      await p.evaluate(()=>{
        const A=Arcade, kid=A.Store.profiles().find(x=>x.name==='Alex');
        for(const index of [30,1]){
          const q=A.TrailCards.geometry1[index];
          A.PracticeEvidence.record(kid,'puzzle','trail:geometry',q.id,index===1,{level:1,sequence:index});
        }
      });
      await p.click('[data-kid="'+first+'"]');
      await practice.locator('summary').click();
      const report=await practice.innerText();
      assert.match(report,/Shape properties[^]*?1 of 1 correct independently/);
      assert.match(report,/Equal shares[^]*?0 of 1 correct independently[^]*?Fold a napkin/);
      assert.ok(await practice.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      assert.deepEqual(errors,[]);
      console.log(width,'family summary passed');
    }
  } finally {await browser.close();}
})();
