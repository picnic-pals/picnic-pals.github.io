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
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
  await page.locator('#bootPlay').evaluate(b=>b.click());
  await page.fill('#nkName','Trial');
  await tap('text=Bloop');
  await tap('#nkAge button[aria-label="Age 6"]');
  await tap('#nkGo');
  assert.notEqual(await page.evaluate(()=>Arcade.Store.settings.placement),false);
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  await tap('#sbkSkip');
  await page.waitForSelector('.s2-place');
  await page.evaluate(()=>{
    const A=Arcade;
    A.Store.settings.muteAll=true;
    A.Store.settings.voice=false;
    A.Store.active().age=7;
    A.Store.active().engine='ladder';
    window.lesson={count:3,answer(){},close(){}};
    A.storyMath({...lesson,plan:{topic:'Compare groups'}});
  });
  const press=name=>page.getByRole('button',{name,exact:true}).tap();
  await press('7');
  await press('Cover extras');
  assert.equal(await page.locator('.pairLine .covered').count(),7);
  await page.getByRole('button',{name:'Show all'}).press('Enter');
  assert.equal(await page.locator('.pairLine .covered').count(),0);
  await press('12');
  await tap('#makeTen .trailNext');
  assert.match(await page.innerText('.compareStory'),/cups/);
  assert.equal(await page.locator('.pairedBars').count(),0);
  await press('10');
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.map(x=>[x.ok,x.retry,x.help])),
    [[false,false,false],[true,true,true],[true,false,false]]);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#makeTen',{state:'detached'});
  await page.evaluate(()=>Arcade.storyWords({...lesson,plan:{read:true,level:1}}));
  const dialog=page.locator('#wordPicnic');
  const story=await dialog.locator('p').textContent();
  const [bad,answer]=await page.evaluate(()=>{
    const G=Arcade.Grade1Words;
    const row=G.RC[1][G.storyDeck(1)[0]];
    return [[...document.querySelectorAll('.passage button')].find(b=>b.textContent!==row[2]).textContent,row[2]];
  });
  await press(bad);
  assert.match(await dialog.locator('mark').innerText(),/birds/);
  assert.equal(await dialog.locator('p').textContent(),story);
  await press(answer);
  await tap('#wordPicnic .trailNext');
  assert.equal(await dialog.locator('mark').count(),0);
  assert.notEqual(await dialog.locator('p').textContent(),story);
  assert.equal(await page.evaluate(()=>{
    const G=Arcade.Grade1Words;
    const next=G.RC[1].findIndex(row=>row[0]===document.querySelector('#wordPicnic p').textContent);
    return G.sameReadingTask(1,next,G.storyDeck(1)[0]) && G.sameReadingTask(1,G.rcPick(1),G.storyDeck(1)[0]);
  }),true);
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.slice(-2).map(x=>[x.ok,x.retry,x.help])),
    [[false,false,false],[true,true,true]]);
  // A saved location miss should not send a child to the fish-counting
  // question next in the ordinary rotation. Exercise both game paths.
  const practice=await page.evaluate(()=>{
    const A=Arcade, p=A.Store.active(), G=A.Grade1Words;
    A.PracticeEvidence.record(p,'word','word:story0',8,false,{level:0,sequence:8});
    A.PracticeEvidence.record(p,'word','word:story0',8,true,{level:0,sequence:8,retry:true,help:true});
    const shared=G.rcPick(0), word=G.nextStory(p,0);
    return [shared,word].map(i=>G.RC[0][i][1]);
  });
  for(const question of practice){
    assert.match(question,/^Where /);
    assert.doesNotMatch(question,/Niblet/);
  }
  assert.notEqual(...practice);
  assert.deepEqual(errors,[]);
  console.log('Teaching checks passed');
 }finally{await browser.close();}
})();
