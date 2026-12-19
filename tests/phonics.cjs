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
   await p.click('#bootPlay');
   await p.fill('#nkName','Trial');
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
   for(const [word,target,wrong] of [['sat','mat','sit'],['fan','man','fin'],['fin','fit','fan'],['sit','sat','sip'],['set','net','sit'],['sum','sun','sat']]) {
    assert.equal(await dialog.locator('section').textContent(),word);
    await tap('Blend');
    await p.waitForFunction(()=>document.querySelectorAll('#wordPicnic section .active').length===1);
    await p.waitForFunction(()=>document.querySelector('#wordPicnic section button:nth-child(2).active'));
    await p.waitForFunction(()=>document.querySelectorAll('#wordPicnic section .active').length===2);
    await tap('Try a new word');
    assert.match(await dialog.locator('p').innerText(),/Change the .* letter/);
    assert.ok(!(await dialog.locator('p').innerText()).includes(target));
    assert.ok(await p.evaluate(()=>Arcade.Voice.last.urls.some(url=>url.includes('riddle_'))));
    const snacks=dialog.locator('.ppSnacks img');
    const before=await snacks.count();
    await tap(wrong);
    assert.equal(await snacks.count(),before);
    assert.match(await dialog.locator('p').innerText(),/Check the/);
    await tap(target);
    assert.equal(await snacks.count(),before+1);
    if(target==='net') await tap('Keep playing');
    await tap('Next word');
   }
   assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).map(x=>[x.ok,x.retry])),
     Array(6).fill([[false,false],[true,true]]).flat());
   assert.deepEqual(await p.evaluate(()=>window.lessonEvents),
     ['open',...Array(6).fill(['miss','correct']).flat(),'set-complete']);
   await p.evaluate(()=>{Arcade.Store.settings.voice=false;});
   for(const [target,place] of [
     ['cat','first'],['fin','middle'],['pin','first'],['sip','last'],['vet','first'],['hum','first'],
     ['sad','last'],['pan','first'],['fan','middle'],['kit','first'],['wet','first'],['gum','first'],
     ['bat','first'],['van','first'],['tin','first'],['hit','first'],['sit','middle'],['yum','first']
   ]) {
    await tap('Try a new word');
    const prompt=await dialog.locator('p,small,footer').allTextContents();
    assert.ok(prompt[0].includes(place+' letter'));
    assert.doesNotMatch(prompt.join(' '),new RegExp(target+'|hear|listen','i'));
    await tap(target);
    await tap('Next word');
   }
   // A quick visit after all four decks starts the next rotation.
   await tap('Try a new word');
   await tap('mat');
   await tap('Close');
   await dialog.waitFor({state:'detached'});
   await p.tap('#wordTile');
   assert.equal(await dialog.locator('section').textContent(),'fan');
   await tap('Close');
   await dialog.waitFor({state:'detached'});
   assert.deepEqual(errors,[]);
   console.log(width,'24 word changes passed');
  }
 } finally {await browser.close();}
})();
