const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const tap=s=>page.locator(s).first().tap();
  await page.goto(process.env.TEST_URL);
  await page.locator('#bootPlay').evaluate(b=>{if(window.__brandBoot.isVisible())b.click();});
  // Keep the full historical route covered for saved players who skipped
  // age before it was required. New-player routes are exercised in starts.
  await tap('text=Bloop');
  await page.evaluate(()=>{
    const A=Arcade;
    const p=A.Store.add('Trial',document.querySelector('#nkBlob .sel').dataset.v);
    p.flags.madeByKid=true;
    A.Store.startByAge(p);
    A.Store.setActive(p.id);
    A.Store.save();
    window.__hub.goHome();
  });
  assert.notEqual(await page.evaluate(()=>Arcade.Store.settings.placement),false);
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  assert.deepEqual(await page.evaluate(()=>{
    const a=Arcade,missing=[];
    for(const v of ['simple','rich']) for(let i=0;i<5;i++){
      const pg=a.StoryBook.pageOf(i,v);
      if(!a.Voice.ttsFor(pg.id))missing.push(pg.id);
    }
    for(const {id} of a.Blobs.CAST) for(const i of [1,5]) for(const v of ['simple','rich']){
      const key='storybook_'+i+'_'+v+'_'+id;
      if(!a.Voice.ttsFor(key))missing.push(key);
    }
    return missing;
  }),[]);
  assert.equal(await page.evaluate(()=>Arcade.StoryBook.seen(Arcade.Store.active())),false);
  await page.reload();
  await tap('#sbkSkip');
  await tap('#s2Book');
  await tap('#sbkDots [data-p="3"]');
  assert.match(await page.innerText('#sbkTxt'),/Whoosh!/);
  await tap('#sbkDots [data-p="4"]');
  for(const [width,height] of [[820,1060],[1180,820],[667,375],[320,568],[1024,768]]){
    await page.setViewportSize({width,height});
    await page.waitForFunction(()=>{
      const tx=document.querySelector('#sbkTxt'),line=tx.firstChild;
      const img=document.querySelector('#sbkImg').getBoundingClientRect();
      const text=tx.getBoundingClientRect();
      return img.width>=innerWidth*.45 && (img.right<=text.left+1 || img.bottom<=text.top+1) &&
        line.offsetHeight<=tx.clientHeight && line.scrollWidth<=tx.clientWidth &&
        ['#sbkNext','#sbkPrev','#sbkSkip','#sbkStage'].every(sel=>{
          const r=document.querySelector(sel).getBoundingClientRect();
          return r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth;
        });
    });
  }
  await page.waitForSelector('#sbkNext:not(.pace-wait)');
  await tap('#sbkNext');
  await page.waitForFunction(()=>!!Arcade.Store.active().story.introFinished);
  await page.waitForSelector(".worldWelcome");
  assert.equal(await page.textContent(".worldWelcome"),"Welcome to Picnic World");
  assert.equal(await page.isVisible("#game"),false);
  assert.equal(await page.title(),"Picnic World · Picnic Pals");
  await tap('.s2-place');
  await page.waitForSelector('.meadowLife');
  assert.equal(await page.locator('.berryCourt').count(),0);
  assert.equal(await page.getAttribute('[data-i="1"]','aria-disabled'),'true');
  await tap('.s2-lv');
  const box=page.locator('#berryBeat');
  await box.waitFor();
  assert.match(await box.innerText(),/Bloop/);
  await tap('#berryBeat .read');
  await page.waitForFunction(()=>Arcade.Voice.last?.urls?.some(url=>url.endsWith('berry_pick5.mp3')));
  const snapshot=()=>page.evaluate(()=>{const p=Arcade.Store.active();return [p.stars,p.skills,p.story.stops];});
  const before=await snapshot();
  const pick='#berryBeat .picks button:enabled';
  for(let i=0;i<5;i++) await tap(pick);
  await page.waitForSelector('#berryBeat.found');
  assert.deepEqual(await snapshot(),before);
  // Success advances automatically without a Play click.
  await page.waitForFunction(()=>document.querySelector('.cell')?.getBoundingClientRect().width>=60);
  await page.evaluate(()=>{
    const m=window.__munch;
    const label=document.querySelector('#ruleTxt .berryCount');
    if(label){
      const n=label.querySelectorAll('.red').length;
      if(!m.G.cells.every(c=>c.ok===(Number(c.label)===n)))throw Error('Berry count mismatch');
    }
    m.noBonusCue=true;
    Arcade.BonusQ.pick=()=>({q:'Look at ____ big sun!',parts:[],answer:0,choices:['the','said','is','jump'].map(text=>({text,emoji:'<span class="ea-word">'+text+'</span>',hideText:true,parts:[]}))});
    m.openBonus(m.PL[0]);
  });
  await page.waitForSelector('.wordBonus');
  assert.ok(await page.locator('.choice').evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1)));
  assert.equal(await page.evaluate(()=>__munch.PL[0].round.boards),2);
  await page.waitForFunction(()=>Date.now()-__munch.B.t0>=Arcade.Pace.CFG.FRESH_Q);
  await tap('.choice');
  await page.waitForFunction(()=>!__munch.B.open);
  // Finish both boards with real answer and save handlers. Board one alone
  // must never pass the stop or award its stars.
  for(let board=1;board<=2;board++){
    await page.waitForFunction(n=>__munch.G.active && __munch.PL[0].round.board===n,board);
    assert.equal(await page.evaluate(()=>Arcade.Story2.current(Arcade.Store.active(),0)),0);
    const size=await page.evaluate(()=>{__munch.B.plannedAt=-1;return __munch.PL[0].remaining;});
    for(let i=0;i<size;i++){
      await page.waitForTimeout(650);
      await page.evaluate(()=>{
        const m=__munch,pl=m.PL[0];
        const cell=m.nearestGood(pl);
        if(cell<0)throw Error('No reachable target');
        m.goTo(cell);m.munch(0);
      });
    }
  }
  await page.waitForFunction(()=>Arcade.Story2.current(Arcade.Store.active(),0)===1);
  // A saved clear alone cannot prove the reward lets the player leave.
  const result=page.locator('.overlay.storyres');
  await result.waitFor();
  await page.waitForFunction(()=>document.querySelector('.storyres')?.__pace.ready());
  for(const [width,height] of [[1180,820],[390,844],[844,390],[1024,768]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(400);
    assert.ok(await result.locator('.bigbtn').evaluate(b=>{
      const r=b.getBoundingClientRect(), c=b.closest('.card').getBoundingClientRect();
      return r.top>=c.top && r.bottom<=Math.min(c.bottom,innerHeight) &&
        b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),'Map button must be fully visible and tappable at '+width);
  }
  await result.locator('.bigbtn').tap();
  await page.waitForSelector('.meadowLife');
  await page.waitForSelector('.s2-lv[data-i="1"]');
  await page.reload();
  await tap('.s2-place');
  const current=()=>page.evaluate(()=>Arcade.Story2.current(Arcade.Store.active(),0));
  assert.equal(await current(),1);
  const stops=await page.evaluate(()=>Arcade.Store.active().story.stops);
  await tap('.s2-lv[data-i="1"]');
  await page.waitForURL('**/hoops/index.html?from=meadow');
  await page.waitForFunction(()=>window.__hoops?.G.W);
  for(const letter of await page.evaluate(()=>__hoops.G.W.w)) await page.locator('.sb-tile:not(.gone)').filter({hasText:letter}).first().tap();
  await page.waitForFunction(()=>Arcade.PracticeEvidence.history(__hoops.P()).some(x=>x.game==='hoops'&&x.ok));
  await tap('.sb-home');
  await page.waitForSelector('.meadowLife');
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().story.stops),stops);
  await tap('.s2-lv[data-i="1"]');
  await page.waitForFunction(()=>window.__hoops?.G.W);
  // Use the game's word scoring and end-of-round handlers. Shooting misses do not block progress.
  await page.evaluate(()=>{
    const {G,K,P,endRound}=__hoops;
    if(G.R.goal!==9)throw Error("Unexpected Story spelling goal");
    while(!K.roundOver(G.R)){
      K.wordDone(P(),G.R,G.W,true);
      if(!K.roundOver(G.R))G.W=K.nextWord(P(),G.R);
    }
    endRound();
  });
  await page.waitForSelector('.sb-arrival');
  await page.waitForSelector('.meadowLife');
  assert.equal(await current(),2);
  await tap('.s2-lv[data-i="2"]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#wordPicnic',{state:'detached'});
  assert.equal(await current(),2);
  const wordDialog=page.locator('#wordPicnic');
  const answerWord=word=>wordDialog.locator('section').getByRole('button',{name:word,exact:true}).tap();
  // Hoops can move a recently spelled word to the end of the set.
  // Check the visible prompt against the expected first deck in any order.
  const targets=new Map(Object.entries({sat:'mat',fan:'man',fin:'fit',sit:'sat',set:'net',sum:'sun'}));
  const positions=new Set();
  async function sound(){
    await wordDialog.locator('.swapModel .blank').waitFor();
    const [base,mask]=await wordDialog.locator('.swapModel span').allTextContents();
    const target=targets.get(base);
    assert.ok(target,'Unexpected or repeated prompt: '+base);
    targets.delete(base);
    const pos=[...base].findIndex((letter,i)=>letter!==target[i]);
    positions.add(pos);
    assert.equal(mask,base.slice(0,pos)+'_'+base.slice(pos+1));
    await answerWord(target);
    await wordDialog.locator('.trailNext').waitFor();
    assert.equal(await wordDialog.locator('.swapModel span').last().textContent(),target);
    return target;
  }
  async function passage(){
    await page.waitForSelector('#wordPicnic .passage button:enabled');
    const answer=await page.evaluate(()=>{
      const d=document.querySelector('#wordPicnic');
      return Arcade.Grade1Words.RC.flat().find(row=>row[0]===d.querySelector('p').textContent &&
        row[1]===d.querySelector('.passage strong').textContent)[2];
    });
    await answerWord(answer);
    await tap('#wordPicnic .trailNext');
  }
  async function math(comparisons,steps){
    for(let n=0;n<comparisons+steps;n++){
      await page.waitForSelector('#makeTen .compareStory');
      const answer=await page.evaluate(compare=>{
        const p=Arcade.Store.active(),problems=Arcade.PicnicProblems;
        return compare?problems.comparisonCard(Arcade.PracticeEvidence.comparisonPlan(p)).answer:
          problems.twoStepCard(problems.nextTwoStep(p)).answer;
      },n<comparisons);
      await page.locator('#makeTen footer').getByRole('button',{name:String(answer),exact:true}).tap();
      await tap('#makeTen .trailNext');
    }
    await page.waitForSelector('#makeTen',{state:'detached'});
  }
  await tap('.s2-lv[data-i="2"]');
  const firstWord=await sound();
  await wordDialog.getByRole('button',{name:'Pause'}).tap();
  await page.waitForTimeout(1900);
  assert.equal(await wordDialog.locator('.swapModel span').last().textContent(),firstWord);
  await wordDialog.getByRole('button',{name:'Continue'}).press('Enter');
  for(let i=1;i<5;i++){
    await sound();
    await tap('#wordPicnic .trailNext');
  }
  // Five independent successes unlock a passage only after all three
  // sound positions. If the middle sound came last, finish that clue.
  if(positions.size===3)await passage();
  else{
    await sound();
    assert.equal(positions.size,3);
    await tap('#wordPicnic .trailNext');
  }
  await page.waitForSelector('#wordPicnic',{state:'detached'});
  assert.equal(await current(),3);
  await tap('.s2-lv[data-i="3"]');
  await math(4,2);
  assert.equal(await current(),32);
  await tap('.s2-lv[data-i="32"]');
  for(let i=0;i<3;i++)await passage();
  await math(0,3);
  assert.equal(await current(),33);
  await page.reload();
  await tap('.s2-place');
  await page.waitForSelector('.meadowLife');
  await tap('.s2-lv.boss');
  await page.getByText(/Dora Dumpling calls out/).waitFor();
  await tap('.s2-reveal [data-action="next"]');
  await page.waitForSelector('#wordPicnic .jamStep');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.meadowLife');
  assert.equal(await current(),33);
  await tap('.s2-lv.boss');
  await tap('.s2-reveal [data-action="next"]');
  // The rescue requires a reading and math review before the final board.
  await passage();
  await passage();
  await page.waitForSelector(".jamBlob");
  assert.equal(await page.locator(".jamBlob").count(),2);
  await math(0,2);
  await page.waitForFunction(()=>window.__munch.G.active);
  assert.deepEqual(await page.evaluate(()=>{
    const a=Arcade,p=a.Store.active(),lagoon=a.Story2.LEVELS[1];
    return [__munch.PL[0].round.skill.id,...lagoon.slice(0,2).map(i=>a.Story.sluggerConfig(p,i).skill)];
  }),['missing','a_ndbl','s_noX']);
  // A whole inning of 18−8, 14−4, etc. would always have the same answer.
  assert.ok(await page.evaluate(()=>new Set(Arcade.Steps.FAM.s_noX().map(f=>f.v)).size>=6));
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
