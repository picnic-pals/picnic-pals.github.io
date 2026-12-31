const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  for(const [width,height] of [[390,844],[1280,800]]) {
   const p=await browser.newPage({viewport:{width,height},hasTouch:true});
   p.setDefaultTimeout(8000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400 && r.url().includes('voice-tts')) errors.push(r.url());});
   await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8061/');
   await p.locator('#bootPlay').evaluate(button=>{if(window.__brandBoot.isVisible())button.click();});
   await p.fill('#nkName','Trial');
   await p.tap('#nkAge button[aria-label="Age 6"]');
   await p.tap('#nkGo');
   await p.tap('#modeFree');
   await p.evaluate(()=>{
     window.lessonEvents=[];
     document.addEventListener('picnic:lesson',e=>window.lessonEvents.push(e.detail.type));
   });
   await p.tap('#wordTile');
   const dialog=p.locator('#wordPicnic');
   const close=p.locator('#wordPicnic header button').last();
   await close.focus();
   await p.keyboard.press('Shift+Tab');
   assert.ok(await p.locator('#wordPicnic footer button').last().evaluate(b=>b===document.activeElement));
   await p.keyboard.press('Tab');
   assert.ok(await close.evaluate(b=>b===document.activeElement));
   const tap=name=>dialog.getByRole('button',{name,exact:true}).tap();
   async function checkQuestion(target){
    const [base,mask]=await dialog.locator('.swapModel span').allTextContents();
    const choices=await dialog.locator('section button').allTextContents();
    const matches=choices.filter(c=>new RegExp('^'+mask.replace('_','.')+'$').test(c));
    assert.equal(matches.length,2);
    assert.ok(matches.includes(target));
    assert.equal(mask.replace('_',base[mask.indexOf('_')]),base);
    const question=await dialog.locator('p strong').innerText();
    assert.match(question,/\?$/);
    assert.doesNotMatch(await dialog.locator('p').textContent(),/change the/i);
    assert.doesNotMatch(question,new RegExp('\\b'+target+'\\b','i'));
    return question;
   }
   for(const [word,target,wrong] of [['sat','mat','sit'],['fan','man','fin'],['fin','fit','fan'],['sit','sat','sip'],['set','net','sit'],['sum','sun','sat']]) {
    assert.equal(await dialog.locator('.swapModel span').first().textContent(),word);
    const question=await checkQuestion(target);
    await tap('Hear clue');
    assert.ok(await p.evaluate(id=>Arcade.Voice.last.urls.some(url=>url.includes(id)),'swap_'+word+'_'+target));
    if(target==='mat'){
     await tap('Help me');
     await tap('Blend');
     await p.waitForFunction(()=>document.querySelector('#wordPicnic .swapHelp button:first-child.active'));
     await p.waitForFunction(()=>document.querySelector('#wordPicnic .swapHelp button:nth-child(2).active'));
     await p.waitForFunction(()=>document.querySelectorAll('#wordPicnic .swapHelp .active').length===2);
    }
    const snacks=dialog.locator('.ppSnacks img');
    const before=await snacks.count();
    await tap(wrong);
    if(target==="mat")assert.deepEqual(await dialog.locator("u").allTextContents(),["a","i"]);
    assert.equal(await snacks.count(),before);
    assert.match(await dialog.locator('small').innerText(),/Keep/);
    assert.equal(await dialog.locator('p strong').innerText(),question);
    await tap(target);
    assert.equal(await snacks.count(),before+1);
    if(target==='net') await tap('Keep playing');
    if(target==='sun') await p.evaluate(()=>{Arcade.Store.settings.voice=false;});
    await tap('Next word');
   }
   assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).map(x=>[x.ok,x.retry])),
     Array(6).fill([[false,false],[true,true]]).flat());
   assert.deepEqual(await p.evaluate(()=>window.lessonEvents),
     ['open','help-used',...Array(6).fill(['miss','correct']).flat(),'set-complete']);
   for(const [target,place] of [
     ['cat','first'],['fin','middle'],['pin','first'],['sip','last'],['vet','first'],['hum','first'],
     ['sad','last'],['pan','first'],['fan','middle'],['kit','first'],['wet','first'],['gum','first'],
     ['bat','first'],['van','first'],['tin','first'],['hit','first'],['sit','middle'],['yum','first'],
     ["bug", "middle"], ["can", "last"], ["dug", "middle"], ["hid", "last"], ["peg", "last"], ["bus", "last"],
     ["hot", "middle"], ["bad", "last"], ["pen", "first"], ["pot", "middle"], ["leg", "middle"], ["fix", "last"],
     ["cot", "middle"], ["map", "last"], ["top", "middle"], ["cup", "last"], ["run", "last"], ["pit", "last"],
     ["big", "middle"], ["bed", "first"], ["hip", "last"], ["pig", "last"], ["cap", "middle"], ["fox", "last"]
   ]) {
    await checkQuestion(target);
    if(target==='cat'){await tap('Help me');assert.match(await dialog.locator('small').innerText(),/Keep/);}
    const prompt=await dialog.locator('p,small,footer').allTextContents();
    assert.equal((await dialog.locator('.swapModel span').last().textContent()).indexOf('_'),['first','middle','last'].indexOf(place));
    assert.doesNotMatch(prompt.join(' '),new RegExp('\\b'+target+'\\b|hear|listen','i'));
    await tap(target);
    await tap('Next word');
   }
   // Verify all new cards in the live dialog without waiting for 204 tap animations.
   const pairs=await dialog.evaluate(d=>{
     const out=[];
     const expected='dog hen bat log jam web bag box rat ten six cub cut dig fog ham hit hop kit mop mud pup rug tap tub mad vet wet tin bid bit cop tan tip rid rob beg lag not got wit yum lid lip lap lad pad pal pat pet pit bud bun hug jug mug nut hut hen jet jog job nod rod rot dot lot pop pod hop zip rip dip rim rib bib bin win wig fig mix wax tax wag tag rag ram dam ham nap gap gas cab lab dab jam web bat fan cap log pen'.split(' ');
     for(let n=0;n<102;n++){
       const [base,pattern]=[...d.querySelectorAll('.swapModel span')].map(x=>x.textContent);
       const answers=[...d.querySelectorAll('section button')];
       const fits=answers.filter(b=>new RegExp('^'+pattern.replace('_','.')+'$').test(b.textContent));
       const clue=d.querySelector('p strong').textContent;
       const target=fits.find(b=>b.textContent===expected[n]);
       if(!target || fits.length!==2 || !clue.endsWith('?') || clue.toLowerCase().split(/[^a-z]+/).includes(target.textContent))
         throw Error('Clue or mask: '+base+' '+clue);
       const key='swap_'+base+'_'+target.textContent;
       if(!window.ARCADE_TTS_MANIFEST.files[key])throw Error(key);
       out.push(key);
       target.click();
       const next=[...d.querySelectorAll('footer button')].find(b=>b.textContent==='Next word');
       if(!next)throw Error('Incorrect target '+key);
       next.click();
     }
     return out;
   });
   assert.equal(new Set(pairs).size,102);
   // A quick visit after all 25 sets starts the next rotation.
   await tap('cat');
   assert.match(await dialog.locator('small').innerText(),/floor by the door/);
   await tap('mat');
   await tap('Close');
   await dialog.waitFor({state:'detached'});
   await p.tap('#wordTile');
   assert.equal(await dialog.locator('.swapModel span').first().textContent(),'fan');
   await tap('Close');
   await dialog.waitFor({state:'detached'});
   assert.deepEqual(errors,[]);
   console.log(width,'150 word changes passed');
  }
 } finally {await browser.close();}
})();
