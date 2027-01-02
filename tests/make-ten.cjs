const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  for(const [width,height] of [[390,844],[1280,800]]) {
   const p=await browser.newPage({viewport:{width,height},hasTouch:true});
   p.setDefaultTimeout(10000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8042/');
   await p.locator('#bootPlay').evaluate(b=>{if(window.__brandBoot.isVisible()) b.click();});
   await p.fill('#nkName','Test');
   await p.click('#nkAge button[aria-label="Age 6"]');
   await p.click('#nkGo');
   await p.click('#modeFree');
   await p.evaluate(()=>document.fonts.ready);
   assert.deepEqual(await p.locator('#tiles .tn').evaluateAll(labels=>labels.filter(n=>
     n.getBoundingClientRect().bottom>n.closest('button').getBoundingClientRect().bottom+1 ||
     n.scrollWidth>n.clientWidth+1).map(n=>n.textContent)),[]);
   await p.tap('#tenTile');
   const close=p.locator('#makeTen header button').last();
   await close.focus();
   await p.keyboard.press('Shift+Tab');
   assert.ok(await p.locator('#makeTen footer button').last().evaluate(b=>b===document.activeElement));
   await p.keyboard.press('Tab');
   assert.ok(await close.evaluate(b=>b===document.activeElement));
   const tap=name=>p.getByRole('button',{name,exact:true}).tap();
   await p.evaluate(()=>{Arcade.Store.active().talk='tap';});
   await tap('Compare groups');
   assert.match(await p.innerText('.compareStory'),/7 more spoons than forks.*5 forks/);
   await tap('7');
   assert.match(await p.innerText('#makeTen p'),/extra/);
   assert.equal(await p.locator('.pairedBars b').count(),2);
   assert.deepEqual(await p.locator('.pairLine').evaluateAll(rows=>rows.map(r=>r.querySelectorAll('img').length)),[12,5]);
   assert.match(await p.innerText('.pairedBars'),/spoons \(\?\)/);
   assert.equal(await p.innerText('.compareStory strong'),'How many spoons are there?');
   await tap('Read the question aloud');
   await p.waitForFunction(()=>Arcade.Voice.last?.tier==='tts' &&
     Arcade.Voice.last.urls.length===3 && Arcade.Voice.last.text.endsWith('How many spoons are there?'));
   assert.equal(await p.locator('.pairedBars b').count(),2);
   await p.evaluate(()=>{Arcade.Store.active().talk='auto';});
   await tap('12');
   assert.match(await p.innerText('.pairedBars'),/spoons \(12\)/);
   assert.equal(await p.innerText('#makeTen .sum'),'5 + 7 = 12');
   await tap('Next story');
   // After choosing the extra amount, try the same relationship with a smaller total.
   assert.match(await p.innerText('.compareStory'),/6 more cups than plates/);
   await tap('11');
   assert.equal(await p.innerText('#makeTen .sum'),'4 + 6 = ?');
   await tap('10');
   await tap('Next story');
   assert.equal(await p.locator('.pairedBars').count(),1);
   await tap('9');
   await tap('Next story');
   assert.equal(await p.locator('.pairedBars').count(),0);
   await tap('10');
   assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active())
     .filter(x=>!x.retry).map(x=>[x.pattern||null,x.help,x.ok])),
     [['given',false,false],['near',false,false],[null,true,true],[null,false,true]]);
   await tap('Close');
   await p.waitForSelector('#makeTen',{state:'detached'});
   await p.tap('#tenTile');
   await tap('Make Ten');
   for(let i=0;i<3;i++) await tap('Move one');
   assert.equal(await p.locator('.frame .orange').count(),3);
   await tap('11');
   const snacks=p.locator('#makeTen .ppSnacks img');
   assert.equal(await snacks.count(),0);
   await tap('12');
   assert.equal(await snacks.count(),1);
   assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).slice(-2).map(x=>[x.ok,x.help,x.retry])),
     [[false,true,false],[true,true,true]]);
   await tap('Try on my own');
   await tap('Help me');
   await tap('Show me');
   await tap('11');
   await tap('Try on my own');
   assert.equal(await p.locator('#makeTen .sum').textContent(),'8 + 4 = ?');
   await tap('12');
   await tap('Play again');
   await tap('Show me');
   if(width===390) await tap('Close'); else await p.keyboard.press('Escape');
   await p.waitForTimeout(1500);
   await p.tap('#tenTile');
   for(const [name,verb,count,answer,solo] of [
     ['Counting','Count one',4,4,6],
     ['Number bonds','Fill one',3,3,4],
     ['Subtraction','Take one',3,5,4],
     ['Doubles','Match one',4,8,10],
     ['Place value','Add one',4,14,16]
   ]) {
     await tap(name);
     for(let i=0;i<count;i++) await tap(verb);
     assert.equal(await p.locator('#makeTen i.green,#makeTen i.orange').count(),name==='Number bonds'?10:answer);
     await tap(String(answer-1));
     await tap(String(answer));
     await tap('Try on my own');
     if(name==='Place value'){
       await tap('6');
       assert.match(await p.innerText('#makeTen p'),/full ten/);
       assert.equal(await p.locator('#makeTen .frame i.green').count(),10);
     }
     if(name==='Place value'){
       await tap('Help me');
       for(let j=0;j<6;j++) await tap(verb);
       await tap(String(solo));
       const row=await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).at(-1));
       assert.ok(row.retry && row.help && row.ok);
       await tap('Try on my own');
     }else{
       await tap(String(solo));
       await tap('Play again');
     }
     await tap('Lessons');
     console.log(width,name,'passed');
   }
   await p.evaluate(()=>{
     const p=Arcade.Store.active();
     for(let i=0;i<12;i++)Arcade.PracticeEvidence.record(p,'math','math:Subtraction',i,true);
   });
   // Reopening an already played lesson after three new cross-game wins.
   await p.evaluate(()=>{
     const E=Arcade.PracticeEvidence, kid=Arcade.Store.active();
     for(const n of [2,3,6]){
       const item=n+'+'+n;
       E.record(kid,n===3?'football':'baseball','add20',item,true,{link:E.fact(item)});
     }
   });
   await tap('Doubles');
   await p.getByRole('button',{name:'Help me',exact:true}).waitFor();
   assert.doesNotMatch(await p.innerText('#makeTen .sum'),/^(2|3|6) /);
   await tap('Help me');
   await p.getByRole('button',{name:'Match one',exact:true}).waitFor();
   await tap('Lessons');
   // The earlier 10+6 miss and a new arcade miss call for a fresh model.
   await p.evaluate(()=>{
     const E=Arcade.PracticeEvidence;
     E.record(Arcade.Store.active(),'baseball','add20','10+8',false,{link:E.fact('10+8'),choice:8});
   });
   await tap('Place value');
   assert.match(await p.innerText('#makeTen p'),/Start at ten/);
   const ones=async()=>Number((await p.innerText('#makeTen .sum')).match(/(\d+) ones/)[1]);
   const model=await ones();
   assert.ok(![6,8].includes(model));
   for(let i=0;i<model;i++)await tap('Add one');
   await tap(String(10+model));
   await tap('Try on my own');
   const independent=await ones();
   assert.ok(![6,8,model].includes(independent));
   await tap(String(10+independent));
   assert.equal(await p.evaluate(()=>Arcade.PracticeEvidence.mathFocus(Arcade.Store.active(),'Place value')),undefined);
   await tap('Lessons');
   await tap('Subtraction');
   await p.getByRole('button',{name:'Help me',exact:true}).waitFor();
   await tap('Help me');
   await p.getByRole('button',{name:'Take one',exact:true}).waitFor();
   await tap('Lessons');
   for(const [name,steps,n,meaning,wrong] of [
    ['Multiply',3,'12','Apples in all','Number of baskets'],
    ['Share equally',4,'4','Apples in each basket','Number of baskets'],
    ['Make groups',3,'3','Number of baskets','Apples in each basket']
   ]) {
     await tap(name);
     if(name!=='Multiply') assert.equal(await p.innerText('.basketCaption'),'12 apples left to '+(name==='Share equally'?'share':'pack'));
     if(name==='Share equally'){
       await p.locator('button.appleBasket').last().tap();
       assert.equal(await p.locator('.appleBasket:disabled').count(),1);
       assert.equal(await p.innerText('.basketCaption'),'11 apples left to share');
       await p.locator('button.appleBasket').first().focus();
       await p.keyboard.press('Enter');
       await p.locator('button.appleBasket:enabled').first().tap();
       assert.equal(await p.innerText('.basketCaption'),'9 apples left to share');

     }
     for(let i=name==='Share equally'?1:0;i<steps;i++) await tap(name==='Share equally'?'Give one to each':'Fill one basket');
     assert.equal(await p.locator('.appleBasket').count(),3);
     assert.equal(await p.locator('.appleBasket i').count(),12);
     if(name==='Multiply') await tap('7');
     await tap(n);
     await tap(wrong);
     await tap(meaning);
     await tap('Try on my own');
     assert.equal(await p.locator('.appleBasket').count(),0);
     if(name!=='Multiply') assert.equal(await p.innerText('#makeTen .sum'),'20 ÷ 5 = ?');
     await tap(name==='Multiply'?'20':'4');
     await tap(meaning);
     assert.ok((await p.innerText('#makeTen .sum')).endsWith(name==='Multiply'?'= 20':'= 4'));
     await tap('Lessons');
     console.log(width,name,'passed');
   }
   await tap('Close');
   await p.waitForSelector('#makeTen',{state:'detached'});
   assert.equal(await p.locator('#makeTen').count(),0);
   assert.deepEqual(errors,[]);
   console.log(width,'passed');
  }
 }finally{await browser.close()}
})();
