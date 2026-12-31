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
  const problems=await page.evaluate(()=>{
    const A=Arcade,D=A.Domains,E=A.PracticeEvidence,T=A.Story2,S=A.Story;
    const issues=[];
    for(const grade of [1,2,3]){
      for(const topic of ['geometry','vocab','measure','reason']){
        const deck=A.TrailCards[topic+grade],C=A.TrailCoach;
        const kinds=new Set(deck.map(C.strategy));
        for(const kind of kinds){
          const child=A.Store.blank('Audit','mochi');child.age=5+grade;A.Store.startByAge(child);
          const key='trail:'+topic, group=key+':'+grade;
          const miss=deck.find(q=>C.strategy(q)===kind);
          const other=deck.find(q=>C.strategy(q)!==kind);
          const answer=(q,ok,options={})=>E.record(child,'puzzle',key,q.id,ok,{level:grade,sequence:q.index,...options});
          answer(miss,false);
          const row=E.history(child).at(-1);
          row.day=A.today(new Date(Date.now()-86400000));
          if(other)answer(other,true);
          const state=()=>E.skillChecks(child,group);
          if(!state().due || state().waiting.size!==1)issues.push([group,kind,'wrong skill cleared review']);
          const next=C.nextCard(deck,E.history(child),state().due);
          if(C.strategy(next)!==kind || next.answer===miss.answer || next===miss)issues.push([group,kind,'targeting']);
          answer(next,true,{help:true});
          answer(next,true);
          if(!state().waiting.size)issues.push([group,kind,'replay']);
          const fresh=deck.find(q=>C.strategy(q)===kind && q!==next && q!==miss);
          answer(fresh,true);
          if(state().waiting.size || !state().confirmed.size)issues.push([group,kind,'independent']);
        }
      }
    }
    const applied=A.TrailCoach.nextCard(A.TrailCards.geometry2,[],null,true);
    if(applied.answer!==2 || !applied.text.includes('fewer sides'))issues.push('applied geometry');
    const mixed=A.Store.blank('Audit','mochi');mixed.age=6;A.Store.startByAge(mixed);
    T.migrate(mixed);
    for(const i of T.LEVELS[0])S.data(mixed).stops[S.path(mixed)+':'+i]={passed:true,stars:1};
    mixed.meadowPaths={reason:true,vocab:true};
    const r=A.TrailCards.reason1[0];
    E.record(mixed,'puzzle','trail:reason',r.id,false,{level:1,sequence:0});
    E.history(mixed).at(-1).day=A.today(new Date(Date.now()-86400000));
    const alt=A.TrailCards.reason1.find(q=>A.TrailCoach.strategy(q)==='difference');
    E.record(mixed,'puzzle','trail:reason',alt.id,true,{level:1,sequence:alt.index});
    if(A.TrailPractice.paths(mixed)[0]?.id!=='reason' ||
       A.TrailPractice.rescue(mixed).at(-1).puzzle?.topic!=='reason')issues.push('side trail and boss priority');

    // Same 40/48, one miss in each possible position. Neither the last
    // nor penultimate miss should keep an otherwise ready child stuck.
    for(const game of ['munch','baseball']){
      const gains=[];
      for(let miss=0;miss<6;miss++){
        const p=A.Store.blank('Trial','mochi');p.age=7;A.Store.startByAge(p);T.migrate(p);
        const L=A.Ladder,s=L.state(p,'math'),initial=s.cur;
        for(let round=0;round<8;round++){
          const cfg=game==='munch'?S.config(p,20):S.sluggerConfig(p,21);
          L.beginStory(p,cfg,game);
          for(let j=0;j<6;j++){
            const key=round*6+j,ok=j!==miss;
            E.record(p,game,cfg.skill,key,ok,{level:cfg.level});
            A.Curriculum.recordAnswer(p,cfg.skill,ok,{level:cfg.level,key,choices:4});
          }
          L.finishStory(p,cfg);
        }
        gains.push(s.cur-initial);
      }
      if(Math.min(...gains)<1 || Math.max(...gains)-Math.min(...gains)>1)issues.push([game,gains]);
    }
    const reader=A.Store.blank('Trial','mochi');
    reader.age=6;A.Store.startByAge(reader);T.migrate(reader);
    const ago=days=>A.today(new Date(Date.now()-days*86400000));
    for(let i=0;i<5;i++){
      E.record(reader,'puzzle','trail:vocab',i,true,{level:1,sequence:i});
      E.history(reader).at(-1).day=ago(2);
    }
    if(D.plan(reader,4).review?.topic!=='vocab')issues.push('missed vocabulary review');
    reader.levels={reading:'off'};
    if(D.plan(reader,4).review)issues.push('disabled review');
    reader.levels={};
    E.record(reader,'puzzle','trail:vocab',5,true,{level:1,sequence:5});
    for(let i=0;i<850;i++)E.record(reader,'hoops','spelling',i,true,{level:1});
    const restored=JSON.parse(JSON.stringify(reader));
    if(D.plan(restored,3).level!==2 || E.history(restored).length!==400 ||
       restored.learn.trailPast.length>18)issues.push('lost vocabulary or oversized history');
    E.reset(restored,'trail:vocab');
    if(D.plan(restored,3).level!==1 || D.plan(reader,3).level!==2)issues.push('reset isolation');
    for(let i=0;i<5;i++){
      E.record(reader,'math','math:compare:'+['small','large','difference'][i%3],i,true);
      E.history(reader).at(-1).day=ago(90);
    }
    E.record(reader,'math','math:Counting','5',true);
    if(D.floor(reader)===3 || A.TrailPractice.plan(reader).topic==='Two steps' ||
       E.comparisonPlan(reader).readyForTwoSteps)issues.push('stale comparison');
    if(D.grade('longvowel','1/4/0')!==4)issues.push('pitch level');
    for(const game of ['munch','baseball'])for(const kind of ['clean','assisted','repeated','retry']){
      const p=A.Store.blank('Trial','mochi');p.age=7;A.Store.startByAge(p);T.migrate(p);
      const L=A.Ladder,s=L.state(p,'math'),initial=s.cur;
      const cfg=game==='munch'?S.config(p,20):S.sluggerConfig(p,21);
      L.beginStory(p,cfg,game);
      for(let j=0;j<8;j++){
        const key=kind==='repeated'?'same':'example'+j;
        const help=kind==='assisted',retry=kind==='retry';
        E.record(p,game,cfg.skill,key,true,{level:cfg.level,help,retry});
        A.Curriculum.recordAnswer(p,cfg.skill,true,{level:cfg.level,key,hint:help,retry,choices:4});
      }
      if(s.cur!==initial)issues.push('mid-round');
      L.finishStory(p,cfg);
      L.finishStory(p,cfg);
      if(s.cur!==initial+(kind==='clean'?1:0))issues.push([game,kind,initial,s.cur]);
    }
    for(const id of Object.keys(A.Curriculum.byId))if(!D.domain(id)||D.grade(id)==null)issues.push(id);
    for(const grade of [1,2]){
      const deck=A.TrailCards['reason'+grade],seen=new Set();
      let index=0;
      const count=grade===1?48:72;
      for(let i=0;i<count;i++){
        const q=deck[index];
        seen.add(q.text);
        if(i && q.lessonVoice){
          const [delta,n]=q.text.match(/\d+/g).map(Number);
          const expected=grade===1 && index>=32?delta-n:grade===1?n+(q.text.includes(' fewer ')?-delta:delta):
            A.PicnicProblems.twoStepCard(index-8).answer;
          if(expected!==q.answer)issues.push(q.id);
        }
        index=q.nextIndex;
      }
      if(seen.size!==count || index!==0)issues.push('reason rotation '+grade);
    }
    const cards=Object.values(A.TrailCards).flat();
    if(cards.length!==516)issues.push(cards.length);
    for(const q of cards){
      const parts=q.lessonVoice?A.Voice.lessonParts(q.text):[q];
      if(!parts.every(part=>part.id&&A.Voice.ttsFor(part.id))||new Set([q.answer,...q.wrong]).size!==3||!q.standard)issues.push(q.id);
    }
    for(const age of [6,7,8])for(const slip of [false,true]){
      const p=A.Store.blank('Trial','mochi');p.age=age;A.Store.startByAge(p);T.migrate(p);
      if(slip){
        for(let i=0;i<3;i++)E.record(p,'math','math:compare:large',i,true);
        E.record(p,'baseball','wordprob','new',true,{comparison:'small'});
        E.record(p,'math','math:compare:large','slip',false);
      }else for(let i=0;i<5;i++)E.record(p,'math','math:compare:large',i,true);
      if(D.floor(p)!==3)issues.push('floor '+age);
      for(const world of T.LEVELS)for(const i of world){
        const cfg=S.gameOf(p,i)==='slugger'?S.sluggerConfig(p,i):S.config(p,i);
        if(['colors','shapes','count10','pk_count10'].includes(cfg.skill))issues.push([age,i,cfg.skill]);
        S.record(p,i,{finished:true,correct:6,wrong:0,stars:1});
      }
      if(!slip)E.record(p,'math','math:compare:large','slip',false);
      E.record(p,'math','math:compare:large','another slip',false);
      if(D.floor(p)!==0)issues.push('support '+age);
      if(D.plan(p,2)?.level!==age-5)issues.push('start '+age);
      p.levels={math:'off',reading:'1'};
      if(D.plan(p,2)||D.plan(p,3)?.level!==1)issues.push('override');
    }
    const p=A.Store.blank('Trial','mochi');p.age=6;A.Store.startByAge(p);
    const skill='trail:geometry', add=(item,opts={})=>E.record(p,'puzzle',skill,item,true,{level:1,...opts});
    for(let i=0;i<6;i++)add('same');
    if(D.profile(E.history(p)).ready)issues.push('repeat');
    E.reset(p,skill);
    for(let i=0;i<5;i++)add(i);
    if(D.plan(p,2).level!==1)issues.push('same day');
    for(const x of E.history(p))x.day=A.today(new Date(Date.now()-2*86400000));
    if(D.plan(p,4).review?.topic!=='geometry')issues.push('due');
    add(5,{help:true});add(5,{retry:true});
    if(D.plan(p,2).level!==1)issues.push('help');
    add(6);add(7);
    if(D.plan(p,2).level!==2 || D.plan(p,3).level!==1)issues.push('transfer');
    E.record(p,'football','add20','fact1',false);
    E.record(p,'baseball','add20','fact2',false);
    if(D.target(p,'a_dbl',0,.86)<=.86||D.target(p,'digraph',0,.86)!==.86)issues.push('support');
    const child=A.Store.active();child.age=7;
    A.Store.settings.muteAll=true;
    for(const i of T.LEVELS.flat().slice(0,26)) S.data(child).stops[S.path(child)+':'+i]={passed:true,stars:1};
    A.Store.save();
    A.StoryMap2.openPlace(4,true);
    return issues;
  });
  assert.deepEqual(problems,[]);
  await tap('[data-i="10"]');
  await page.waitForSelector('#makeTen.puzzle');
  const answers=()=>page.evaluate(()=>{
    const q=Object.values(Arcade.TrailCards).flat().find(q=>document.querySelector('.compareStory').textContent.endsWith(q.text));
    return [q.answer,q.wrong[0]].map(v=>[...document.querySelectorAll('#makeTen button.choice')].findIndex(el=>el.textContent===String(v)));
  });
  const pick=async n=>page.locator('#makeTen button.choice').nth((await answers())[n]).tap();
  await pick(1);
  await pick(0);
  await tap('.trailNext');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#makeTen',{state:'detached'});
  assert.equal(await page.evaluate(()=>Arcade.Story2.passed(Arcade.Store.active(),10)),false);
  await tap('[data-i="10"]');
  for(const [width,height] of [[390,844],[844,390],[667,375],[820,1180],[1180,820]]){
    await page.setViewportSize({width,height});
    await page.waitForSelector('#makeTen .choice');
    assert.ok(await page.evaluate(()=>{
      const d=document.querySelector('#makeTen');
      const ruler=d.querySelector('.ruler'),ticks=[...ruler.querySelectorAll('b')];
      const tiles=[...ruler.querySelectorAll('span')];
      if(ticks.length!==tiles.length+1 || !ticks.every((tick,i)=>{
        const r=tick.getBoundingClientRect();
        const edge=i===0 ? tiles[0].getBoundingClientRect().left : tiles[i-1].getBoundingClientRect().right;
        return Math.abs(r.x+r.width/2-edge)<1 && r.top>=ruler.getBoundingClientRect().bottom-1;
      }))return false;
      return d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('.choice')].every(b=>{
        const r=b.getBoundingClientRect();
        return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;
      });
    }),width+'x'+height);
    await pick(0);
    await tap('.trailNext');
  }
  await page.waitForSelector('#makeTen',{state:'detached'});
  await page.reload();
  await page.waitForFunction(()=>window.Arcade?.Store?.active?.()?.learn);
  assert.deepEqual(await page.evaluate(()=>{
    const A=Arcade,p=A.Store.active(),rows=A.PracticeEvidence.history(p).filter(x=>x.game==='puzzle');
    return [A.Story2.passed(p,10),rows.length,rows[1].retry,rows[1].help];
  }),[true,7,true,true]);
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
  await page.locator('#bootPlay').evaluate(b=>b.click());
  await page.locator('#playBtn:visible,#modeFree:visible').first().waitFor();
  if(await page.isVisible('#playBtn'))await tap('#playBtn');
  await tap('#modeFree');
  await page.evaluate(()=>Arcade.Parent.open({tab:'progress'}));
  await tap('.domainSummary summary');
  assert.match(await page.innerText('.domainSummary'),/Measurement/);
  assert.deepEqual(errors,[]);
  console.log('Story domains, seven worlds, 516 voiced cards, review, rotation and save passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
