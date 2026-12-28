const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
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
    A.storyMath({...lesson,plan:{topic:'Two steps'}});
  });
  const press=name=>page.getByRole('button',{name,exact:true}).tap();
  const history=()=>page.evaluate(()=>Arcade.Store.active().learn?.practice?.length||0);
  const before=await history();
  await press('Help me');
  assert.equal(await page.locator('.stepDots .joined').count(),4);
  await press('See step 2');
  assert.equal(await page.locator('.stepDots .taken').count(),5);
  await press('See step 1');
  assert.equal(await history(),before);
  await page.keyboard.press('Escape');
  const clue=await page.evaluate(()=>{
    const G=Arcade.Grade1Words;
    G.nextStory=()=>65;
    Arcade.storyWords({...lesson,plan:{read:true,level:1}});
    return G.clueSentence[1][65]-1;
  });
  await page.setViewportSize({width:320,height:568});
  await press('Find a clue');
  const fits=()=>page.locator('#wordPicnic').evaluate(e=>e.scrollHeight<=e.clientHeight+1);
  assert.ok(await fits());
  const lines=page.locator('#wordPicnic .findClue button');
  await lines.nth(clue?0:1).tap();
  await lines.nth(clue).press('Enter');
  assert.equal(await page.locator('#wordPicnic mark').count(),1);
  assert.ok(await fits());
  assert.equal(await history(),before);
  await press('relieved');
  assert.equal(await page.evaluate(()=>Arcade.Store.active().learn.practice.at(-1).help),true);
  assert.deepEqual(await page.evaluate(()=>{
    const A=Arcade,p=A.Store.blank("Test","mochi");
    p.age=6; A.Store.startByAge(p);
    for(let n=0;n<2;n++)A.PracticeEvidence.record(p,"word","word:story0",n,true,{level:0,sequence:n,help:true,listened:true});
    const saved=JSON.parse(JSON.stringify(p));
    return [saved.learn.practice.at(-1).listened,A.TrailPractice.plan(saved).read];
  }),[true,true]);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#wordPicnic',{state:'detached'});
  await page.evaluate(()=>Arcade.storyWords({...lesson,plan:{sounds:[]}}));
  await press('mat');
  await tap('#wordPicnic .trailNext');
  await press('fin');
  await press('man');
  await tap('#wordPicnic .trailNext');
  // A fresh initial consonant instead of switching to a final consonant.
  await press('net');
  assert.deepEqual(await page.evaluate(()=>Arcade.Store.active().learn.practice.slice(-3)
    .map(x=>[x.skill,x.ok,x.help,x.retry])),[
    ['word:first',false,false,false],['word:first',true,true,true],['word:first',true,false,false]]);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#wordPicnic',{state:'detached'});
  // Two independent middle-letter misses in Hoops should produce a new
  // contrast in Story, without showing the answer or starting with help.
  await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active();
    for(const [word,choice] of [['bed','bid'],['hen','hin']])
      A.PracticeEvidence.record(p,'hoops','spelling',word,false,{level:1,choice});
    A.storyWords({...lesson,plan:{sounds:[]}});
  });
  const mask=await page.locator('#wordPicnic .swapModel span').last().textContent();
  assert.equal(mask[1],'e');
  const options=await page.locator('#wordPicnic section button').allTextContents();
  assert.ok(options.some(w=>w[1]!=='e'));
  assert.ok(!options.includes('bed') && !options.includes('hen'));
  await press(options.find(w=>w[1]!=='e'));
  assert.match(await page.locator('#wordPicnic small').innerText(),/Keep the middle vowel/);
  assert.equal(await page.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).at(-1).sound),'1e');
  assert.deepEqual(errors,[]);
  console.log('Clue coach checks passed');
 }finally{await browser.close();}
})();
