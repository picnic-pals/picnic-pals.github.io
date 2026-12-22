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
  await tap('#bootPlay');
  await page.fill('#nkName','Trial');
  const age=page.locator('#nkAge').getByText('7',{exact:true});
  await age.tap();
  assert.equal(await age.getAttribute('aria-pressed'),'true');
  await tap('text=Bloop');
  assert.equal(await age.getAttribute('aria-pressed'),'true');
  await tap('#nkGo');
  assert.notEqual(await page.evaluate(()=>Arcade.Store.settings.placement),false);
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  await tap('#sbkSkip');
  await page.waitForSelector('.s2-place');
  assert.deepEqual(await page.evaluate(()=>{
    const p=Arcade.Store.active();
    return [p.age,Arcade.Story.config(p,0).skill,Arcade.Ladder.pick(p,'reading').skill];
  }),[7,'a_dbl','digraph']);
  const results=await page.evaluate(()=>{
    const {Store,Ladder:L,Story:S,Story2:T,Levels,TrailPractice,PracticeEvidence:E}=Arcade;
    function player(age){
      const p=Store.blank('Trial','mochi');
      p.age=age;Store.startByAge(p);T.migrate(p);return p;
    }
    const start=p=>[S.config(p,0).skill,L.pick(p,'math').skill,L.pick(p,'reading').skill];
    const starts=[6,7,8].map(age=>start(player(age)));
    const family=player(6);
    Levels.set(family,'math','2');
    Levels.set(family,'reading','pk');
    const override=start(family);
    const p=player(6), q=player(6);
    const plan=()=>TrailPractice.plan(p).topic;
    const topics=[plan()];
    for(let i=0;i<3;i++){
      for(const u of [p,q]){
        const sk=L.pick(u,'math',{mc:true});
        L.answer(u,'math',sk.skill,u===p,{key:'pair'+i});
      }
    }
    topics.push(plan());
    const guide=L.pick(q,'math',{mc:true}).guided;
    for(let i=0;i<3;i++)E.record(p,'math','math:Place value',i,true,{help:true});
    topics.push(plan());
    for(let i=0;i<3;i++)E.record(p,'math','math:Place value',i,true);
    topics.push(plan());
    const restored=JSON.parse(JSON.stringify(p));
    const stored=L.peek(restored,'math',.85).skill===L.peek(p,'math',.85).skill;
    return {starts,override,guide,topics,stored};
  });
  assert.deepEqual(results,{
    starts:[['make10','make10','cvc'],['a_dbl','a_dbl','digraph'],['a_mix','a_mix','longvowel']],
    override:['a_mix','a_mix','letters'],guide:true,
    topics:['Number bonds','Place value','Place value','Compare groups'],stored:true
  });
  const L=await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active(),[meadow,lagoon]=A.Story2.LEVELS;
    p.age=7;p.readStories=false;
    for(const i of [...meadow,...lagoon.slice(0,2)])A.Story.record(p,i,{finished:true,correct:5,wrong:0,stars:2});
    for(let i=0;i<4;i++)A.PracticeEvidence.record(p,'math','math:compare:'+['large','small','difference'][i%3],i,true);
    // The fixture already cleared Meadow. Skip optional hero invitations on reload.
    for(const id of A.Story2.met(p))A.Story2.meta(p).asked[id]=1;
    A.Store.save();return lagoon;
  });
  await page.reload();
  await tap('.s2-place[data-k="1"]');
  const level=n=>tap('.s2-lv[data-i="'+L[n]+'"]');
  await level(2);
  await page.locator('#wordPicnic').getByText('Help me',{exact:true}).tap();
  assert.match(await page.innerText('#wordPicnic small'),/word jug/);
  for(let i=0;i<6;i++){
    if(i===0)await page.getByText('Read the line with the word jug.',{exact:true}).waitFor();
    else await page.getByText('Story '+(i+1)+' of 6',{exact:true}).waitFor();
    const answer=await page.evaluate(()=>Arcade.Grade1Words.RC.flat().find(row=>row[0]===document.querySelector('#wordPicnic p').textContent)[2]);
    await page.locator('#wordPicnic section').getByRole('button',{name:answer,exact:true}).tap();
  }
  await page.waitForSelector('#wordPicnic',{state:'detached'});
  await level(3);
  await page.locator('#makeTen .compareListen').click();
  await page.waitForFunction(()=>Arcade.Voice.last?.urls?.some(x=>x.endsWith('lagoon_pick.mp3')));
  await page.locator('#makeTen').getByText('Help me',{exact:true}).click();
  // An assisted add-then-subtract story gets a new example of that pattern.
  for(let i=0;i<6;i++){
    await page.waitForSelector('#makeTen .compareStory');
    const n=await page.evaluate(()=>Arcade.PicnicProblems.twoStepCard(Arcade.PicnicProblems.nextTwoStep(Arcade.Store.active())).answer);
    if(i<3)assert.equal(n,[7,9,7][i]);
    await page.locator('#makeTen footer').getByRole('button',{name:String(n),exact:true}).tap();
    await tap('#makeTen .trailNext');
  }
  await page.waitForSelector('#makeTen',{state:'detached'});
  assert.deepEqual(await page.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).slice(-6,-3).map(x=>x.help)),[true,false,false]);
  await level(4);
  await page.waitForURL('**/stand/index.html?mode=story&stop='+L[4]);
  await page.waitForFunction(()=>window.__stand?.G.plan?.list.length===4&&document.querySelector('#shopChip').hidden);
  assert.ok(await page.evaluate(()=>Arcade.Story.playable(Arcade.Store.active(),Number(new URLSearchParams(location.search).get('stop')))));
  assert.deepEqual(errors,[]);
  console.log('Skill starts, guided fallback, reading, two-step stories and Lagoon routing passed');
 }finally{await browser.close();}
})();
