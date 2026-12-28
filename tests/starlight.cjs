const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE=process.env.TEST_URL||'http://127.0.0.1:8000/';
const WORLDS=['meadow','lagoon','hills','woods','peaks','bay','caves'];

async function fresh(page, opts={}){
  await page.goto(BASE);
  await page.evaluate((opts)=>{
    const S=Arcade.Store;
    S.resetAll();
    const pl=S.add('Trial','bloop');
    S.setActive(pl.id);
    if(opts.grade3){ pl.age=8; pl.levels=pl.levels||{}; pl.levels.math='3'; }
    pl.storySecrets={};
    const n=opts.charms==null?7:opts.charms;
    WORLDS.slice(0,n).forEach(w=>{ pl.storySecrets[w]={charm:true}; });
    S.save();
    return pl.id;
  }, opts).catch(()=>{});
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url());});
    page.setDefaultTimeout(15000);

    // a) Grade 3 Starlight Food Fight is playable and does not award on the unsupported screen.
    await page.goto(BASE);
    const grade=await page.evaluate(()=>{
      const S=Arcade.Store; S.resetAll();
      const pl=S.add('Trial','bloop'); S.setActive(pl.id);
      pl.age=8; pl.levels=pl.levels||{}; pl.levels.math='3';
      pl.storySecrets={};
      ['meadow','lagoon','hills','woods','peaks','bay','caves'].forEach(w=>{ pl.storySecrets[w]={charm:true}; });
      S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'foodfight', playerId:pl.id, done:false}));
      return pl.id;
    });
    await page.setViewportSize({width:768,height:1024});
    await page.goto(BASE+'games/foodfight/index.html?starlight=foodfight&noorient=1');
    await page.waitForSelector('.st-game-banner');
    await page.waitForTimeout(1600);
    const start=await page.evaluate(()=>{
      const G=window.__foodfight.G;
      return {supported:G.band.supported, flips:G.flips, phase:G.phase, notice:/bigger deck/i.test(document.body.innerText), done:window.__starlightRound.done(), cards:document.querySelectorAll('.ff-card').length};
    });
    assert.equal(start.supported, true, 'Grade 3 Starlight Food Fight should be playable');
    assert.equal(start.notice, false, 'unsupported screen should not show in Starlight');
    assert.ok(start.cards>=2, 'cards should be dealt');
    assert.equal(start.done, false, 'no crown before a real match');
    const placement=await page.evaluate(()=>{const p=Arcade.Store.active(); return JSON.stringify({levels:p.levels, prog:p.prog, learn:p.learn});});

    // Unsupported screen itself must not count, even if .ff-results is present.
    const fake=await page.evaluate(()=>{
      const G=window.__foodfight.G;
      G.band.supported=false; G.phase='ready'; G.flips=0;
      const box=document.createElement('div'); box.className='ff-results'; box.innerHTML='<h2>A bigger deck is growing!</h2>';
      document.body.appendChild(box);
      const done=window.__starlightRound.done();
      box.remove();
      G.band.supported=true;
      return done;
    });
    assert.equal(fake, false, 'unsupported results screen must not complete the championship');

    await page.evaluate(()=>{
      const G=window.__foodfight.G;
      G.flips=10;
      G.phase='done';
    });
    await page.waitForFunction(()=>window.__starlightRound.done(), null, {timeout:15000});
    const finished=await page.evaluate(()=>{
      const p=Arcade.Store.active(); const G=window.__foodfight.G;
      return {phase:G.phase, flips:G.flips, levels:p.levels.math, place:JSON.stringify({levels:p.levels, prog:p.prog, learn:p.learn})};
    });
    assert.equal(finished.phase,'done');
    assert.ok(finished.flips>0);
    assert.equal(finished.levels,'3');
    assert.equal(finished.place, placement, 'Grade 3 learning placement stays unchanged');

    // ?secret=caves unsupported screen (Grade 4+) must not count as a finished match.
    await page.goto(BASE);
    await page.evaluate(()=>{
      const S=Arcade.Store; const pl=S.active();
      pl.age=9; pl.levels=pl.levels||{}; pl.levels.math='4';
      S.save();
      sessionStorage.setItem('pp.secretTrip', JSON.stringify({place:'caves', playerId:pl.id, done:false}));
    });
    await page.goto(BASE+'games/foodfight/index.html?secret=caves&noorient=1');
    await page.waitForSelector('.ff-results');
    await page.waitForTimeout(800);
    const secret=await page.evaluate(()=>({
      notice:/bigger deck/i.test(document.body.innerText),
      complete:Arcade.secretRoundComplete?Arcade.secretRoundComplete():null,
      supported:window.__foodfight.G.band.supported
    }));
    assert.equal(secret.notice, true);
    assert.equal(secret.supported, false);
    assert.equal(secret.complete, false, 'secret caves must not award on the unsupported screen');

    // b) reset invalidates a pending trip, and return with fewer than 7 charms awards nothing.
    await page.goto(BASE);
    const ids=await page.evaluate(()=>{
      const S=Arcade.Store; S.resetAll();
      const pl=S.add('Trial','bloop'); S.setActive(pl.id);
      pl.storySecrets={};
      ['meadow','lagoon','hills','woods','peaks','bay','caves'].forEach(w=>{ pl.storySecrets[w]={charm:true}; });
      S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'slugger', playerId:pl.id, done:true}));
      S.resetProgress(pl.id);
      return {id:pl.id, trip:sessionStorage.getItem('pp.starlightTrip')};
    });
    assert.equal(ids.trip, null, 'resetProgress clears pending Starlight trip');

    await page.evaluate((id)=>{
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'slugger', playerId:id, done:true}));
      Arcade.Store.resetAll();
    }, ids.id);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('pp.starlightTrip')), null, 'resetAll clears pending Starlight trip');

    await page.goto(BASE);
    await page.evaluate(()=>{
      const S=Arcade.Store;
      const pl=S.add('Trial','bloop'); S.setActive(pl.id);
      pl.storySecrets={};
      ['meadow','lagoon','hills','woods','peaks','bay','caves'].forEach(w=>{ pl.storySecrets[w]={charm:true}; });
      S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'hoops', playerId:pl.id, done:true}));
      const copy=JSON.parse(JSON.stringify(pl));
      S.importPlayer(copy, pl);
    });
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('pp.starlightTrip')), null, 'import replacement clears pending Starlight trip');

    // Return with a done trip but fewer than 7 charms awards no prop.
    await page.goto(BASE);
    await page.evaluate(()=>{
      const S=Arcade.Store; const pl=S.active();
      pl.storySecrets={meadow:{charm:true}};
      delete pl.starlight;
      S.save();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'slugger', playerId:pl.id, done:true}));
    });
    await page.goto(BASE+'games/munch/index.html?mode=story&starlight=map');
    await page.waitForTimeout(1500);
    const awarded=await page.evaluate(()=>{
      const p=Arcade.Store.active();
      return {stops:p.starlight&&p.starlight.stops, trip:sessionStorage.getItem('pp.starlightTrip'), board:!!document.querySelector('.st-board')};
    });
    assert.equal(!!(awarded.stops&&awarded.stops.slugger&&awarded.stops.slugger.done), false, 'fewer than 7 charms awards no prop');
    assert.equal(awarded.trip, null, 'pending trip discarded');
    assert.equal(awarded.board, false, 'locked player does not enter Starlight');

    // A trip for a player who lost charms cannot start a remix.
    await page.goto(BASE);
    await page.evaluate(()=>{
      const S=Arcade.Store; const pl=S.active();
      sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'slugger', playerId:pl.id, done:false}));
    });
    await page.goto(BASE+'games/baseball/index.html?mode=solo&starlight=slugger');
    await page.waitForURL('**/index.html?from=game#games');

    // c) tablet banner clears question and answers; phones still clear Home.
    await page.goto(BASE);
    await page.evaluate(()=>{
      const S=Arcade.Store; let pl=S.active();
      if(!pl){ pl=S.add('Trial','bloop'); S.setActive(pl.id); }
      pl.storySecrets={};
      ['meadow','lagoon','hills','woods','peaks','bay','caves'].forEach(w=>{ pl.storySecrets[w]={charm:true}; });
      S.save();
    });
    async function bannerCheck(vp){
      await page.setViewportSize(vp);
      const id=await page.evaluate(()=>Arcade.Store.active().id);
      await page.evaluate(id=>sessionStorage.setItem('pp.starlightTrip', JSON.stringify({stop:'slugger', playerId:id, done:false})), id);
      await page.goto(BASE+'games/baseball/index.html?mode=solo&starlight=slugger');
      await page.waitForSelector('.st-game-banner');
      await page.waitForTimeout(1800);
      return page.evaluate(()=>{
        const bn=document.querySelector('.st-game-banner').getBoundingClientRect();
        const overlap=(c)=>c.width && !(bn.left>=c.right||bn.right<=c.left||bn.top>=c.bottom||bn.bottom<=c.top);
        const cards=[...document.querySelectorAll('.bcard')].filter(e=>overlap(e.getBoundingClientRect())).length;
        const home=document.querySelector('#homeBtn').getBoundingClientRect();
        const homeOverlap=overlap(home);
        return {cards, homeOverlap, banner:[bn.top,bn.bottom].map(Math.round)};
      });
    }
    for(const vp of [{width:1024,height:768},{width:768,height:1024}]){
      const r=await bannerCheck(vp);
      assert.equal(r.cards, 0, 'tablet banner overlaps answer cards at '+vp.width+'x'+vp.height);
    }
    for(const vp of [{width:390,height:844},{width:844,height:390}]){
      const r=await bannerCheck(vp);
      assert.equal(r.homeOverlap, false, 'phone banner overlaps Home at '+vp.width+'x'+vp.height);
      assert.equal(r.cards, 0, 'phone banner overlaps answer cards at '+vp.width+'x'+vp.height);
    }

    assert.deepEqual(errors, []);
    console.log('Starlight regression checks passed');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
