const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  for(const [width,height] of [[390,844],[1280,800]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true});
   page.setDefaultTimeout(5000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.TEST_URL||'http://127.0.0.1:8070/');
   await page.locator('#bootPlay').evaluate(b=>{if(window.__brandBoot.isVisible()) b.click();});
   await page.fill('#nkName','Trial');
   await page.tap('#nkAge button[aria-label="Age 6"]');
   await page.tap('#nkGo');
   await page.tap('#modeFree');
   await page.tap('#thirdTile');
   const dialog=page.locator('#third');
   const tap=name=>dialog.getByRole('button',{name,exact:typeof name==='string'}).tap();
   const test=await page.evaluate(()=>{
     let items=0;
     const prompts=new Set();
     const {ThirdUnits,Third,Store,Ladder:L,Coach}=Arcade;
     for(const u of ThirdUnits)for(let i=0;i<u.count;i++){
       const q=u.generate(i);items++;
       const key=JSON.stringify([u.id,q.text,q.model]);
       if(prompts.has(key))throw Error('Repeat '+key);
       prompts.add(key);
       if(!q.why || q.choices.length<3 || new Set(q.choices).size!==q.choices.length || !q.choices.includes(q.answer))throw Error(u.id+i);
       if(u.id==='steps'){
         const [a,b,c]=q.text.match(/\d+/g).map(Number);
         const result=i<24?a*b-c:i<48?(b-a)/c:a*(b+c);
         if(result!==Number(q.answer))throw Error(q.text);
       }
       if(u.id==='facts'){
         const [a,b]=q.text.match(/\d+/g).map(Number);
         if(+q.answer!==[a*b,a/b,b/a][i%3])throw Error(q.text);
       }
     }
     const child={},u=ThirdUnits[0],original=Coach.now;
     let now=Date.UTC(2026,0,1,12);
     Coach.now=()=>now;
     for(const i of [0,0,1])Third.score(child,u,i,'right');
     const s=child.third.units.groups;
     if(s.due!=null)throw Error('duplicate');
     Third.score(child,u,2,'help');
     if(s.due!=null)throw Error('help');
     Third.score(child,u,3,'right');
     if(s.due!==L.dayN()+1)throw Error('pending');
     now+=86400000;
     Third.score(child,u,1,'right');
     if(s.checks)throw Error('replayed item');
     Third.score(child,u,4,'miss');
     Third.score(child,u,5,'right');
     if(s.checks)throw Error('retry');
     now+=86400000;
     Third.score(child,u,6,'right');
     if(s.checks!==1)throw Error('delayed');
     const saved=Store.active().third;
     Store.active().third=child.third;
     const ribbon=()=>Arcade.PicnicPal.mastered({activity:'grade3',name:u.name});
     if(!ribbon())throw Error('missing review ribbon');
     s.support=true;s.streak=0;
     if(ribbon())throw Error('stale review ribbon');
     Store.active().third=saved;
     const tiny=ThirdUnits.find(x=>x.id==='compareStories'),reader={};
     for(let i=0;i<tiny.count;i++)Third.score(reader,tiny,i,'right');
     now+=86400000;
     Third.score(reader,tiny,0,'right');
     if(reader.third.units.compareStories.checks!==1)throw Error('small deck stalled');
     const steps=ThirdUnits.find(x=>x.id==='steps'),order=new Set();
     for(let i=0;i<steps.count;i++){
       const p={};
       Third.score(p,steps,i,'miss');
       const follow=JSON.parse(JSON.stringify(p)).third.units.steps.next;
       if(Math.floor(i/24)!==Math.floor(follow/24) || steps.generate(i).answer===steps.generate(follow).answer)throw Error('bad follow-up '+i);
       Third.score(p,steps,follow,'right');
       if(p.third.units.steps.next!==steps.nextIndex(i))throw Error('rotation lost');
     }
     if(!steps.coach(0,12).includes('all the pears') || !steps.coach(48,6).includes('one basket'))throw Error('miss coaching');
     let pos=0;
     for(let i=0;i<72;i++){order.add(pos);pos=steps.nextIndex(pos);}
     if(order.size!==72 || pos!==0)throw Error('two-step rotation');
     Coach.now=original;
     return [items,Arcade.Levels.startFor('math','3').id,Store.active().third===undefined];
   });
   assert.deepEqual(test,[817,'arrays',true]);
   await tap(/1 · Equal groups/);
   if(width===390){
    await page.evaluate(()=>document.fonts.ready);
    for(const size of [{width:320,height:568},{width:667,height:375},{width,height}]){
     await page.setViewportSize(size);
     await page.waitForFunction(()=>{
      const d=document.querySelector('#third');
      return d.scrollHeight<=d.clientHeight+1 && d.scrollWidth<=d.clientWidth+1;
     },null,{timeout:3500});
    }
   }
   await tap('Start practice');
   await tap('Help me');
   await tap('6');
   await tap('Next problem');
   await tap('3');
   await tap('Choose a lesson');
   await tap('Reading');
   await tap('Find my start');
   for(let i=0;i<5;i++)await dialog.locator('.trailGrid button').first().tap();
   await tap('Use this start');
   await tap('Trail map');
   await tap(/1 · Story detectives/);
   await tap('Start practice');
   await dialog.locator('.ppBuddy').tap();
   assert.match(await dialog.innerText(),/count as helped/);
   await tap('To help the kite fly steadily');
   await tap('Choose a lesson');
   await tap('Projects');
   await tap('Opinion letter');
   await dialog.locator('summary').tap();
   assert.match(await dialog.innerText(),/linked reasons/);
   assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await tap('Close');
   await page.reload();
   assert.deepEqual(await page.evaluate(()=>{
     const p=Arcade.Store.active();
     const {groups,story}=p.third.units;
     const samples=Arcade.PracticeEvidence.history(p);
     if(JSON.stringify(samples.map(x=>x.help))!=='[true,false,true]')throw Error(JSON.stringify(samples));
     Arcade.Parent.open({tab:'progress'});
     return [groups.help,groups.right,story.right,story.help,!!p.third.starts.Reading];
   }),[1,1,0,1,true]);
   assert.match(await page.locator('.practiceEvidence').textContent(),/Equal groups.*1 of 1 correct independently · 1 with support/s);
   await page.getByText('Grade 3 · Picnic trails',{exact:true}).waitFor();
   assert.deepEqual(errors,[]);
   console.log(width,'Grade 3 passed');
  }
 }finally{await browser.close();}
})();
