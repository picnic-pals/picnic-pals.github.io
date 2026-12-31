// Exercise the real question generators, controllers and lesson UI with fictional players.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:820,height:1180}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
    await page.locator('#bootPlay').evaluate(button=>{if(window.__brandBoot.isVisible())button.click();});
    await page.fill('#nkName','Trial');
    await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.tap('#modeFree');
    for(const url of ['/games/munch/trail-practice.js','/games/hoops/hoops-core.js',
      '/games/football/football-core.js','/games/football/practice.js'])await page.addScriptTag({url});
    const checks=await page.evaluate(()=>{
      const A=Arcade,{PracticeEvidence:E,Store,Ladder:L,Questions:Q,Bubble:B,Stand:S,Hoops:H}=A;
      const checks={};
      function learner(p=Store.blank('Trial','mochi')){
        p.age=6;
        Store.startByAge(p);
        return p;
      }
      {
        const kid=learner(), topic='Place value';
        const attempt=(game,sum,n,ok=false,extra={})=>E.record(kid,game,'a_ten',sum,ok,
          {choice:n,link:E.fact(sum),...extra});
        attempt('baseball','10+4',4);
        attempt('football','4+10',4);
        attempt('math','10+5',5,false,{help:true});
        attempt('football','10+6',6,false,{retry:true});
        checks.distinct=!E.mathFocus(kid,topic);
        attempt('football','10+6',6);
        attempt('math','10+5',15,true,{help:true});
        attempt('math','10+6',16,true);
        attempt('math','10+5',15,true);
        const restored=JSON.parse(JSON.stringify(kid));
        checks.pattern=E.mathFocus(restored,topic)==='ones' && !E.mathFocus(learner(),topic) &&
          !E.history(restored).some(r=>'choice' in r);
        const course=E.planner(restored,'math','math');
        checks.fresh=course.rank(E.fact('10+7'))>course.rank(E.fact('10+4'));
        E.history(restored).forEach(r=>r.day='2000-01-01');
        checks.expired=!E.mathFocus(restored,topic);
        attempt('math','10+7',17,true);
        checks.transferClears=!E.mathFocus(kid,topic);
        checks.cues=[['7+?=10',7,'start'],['8-3',3,'removed'],['6+6',6,'row'],['8+5',10,'ten'],
          ['7+4',12,'over'],['8-2',5,'short']].every(([sum,n,key])=>E.arithmeticCue(E.fact(sum),n)?.pattern===key)
          && !E.arithmeticCue(E.match('7+5'),11) && !E.arithmeticCue(E.fact('8-4'),4);
      }
      const practice=learner();
      const compare=(game,key,ok,extra={})=>E.record(practice,game,'wordprob',key,ok,{comparison:key,...extra});
      compare('math','small',false);
      compare('math','small',true,{retry:true});
      checks.transfer=E.comparisonReview(practice,'munch')==='small' &&
        E.comparisonReview(practice,'baseball')==='small' && !E.comparisonReview(practice,'math');
      compare('munch','small',true,{help:true});
      checks.transferHelp=E.comparisonReview(practice,'baseball')==='small';
      compare('baseball','small',true);
      checks.transferClear=!E.comparisonReview(practice,'munch');
      compare('math','difference',false);
      E.history(practice).at(-1).day='2000-01-01';
      checks.transferExpire=!E.comparisonReview(practice,'munch');
      const kid=learner(), history=()=>E.history(kid);
      const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return A.today(d);};
      const record=(p,game,text,ok,extra={})=>E.record(p,game,'add10',text,ok,{link:E.fact(text),...extra});
      const rank=()=>E.planner(kid,'football','math').rank(E.fact('5 + 7'));
      function recall(days,speed,age){
        const p=learner();
        for(let i=0;i<15;i++){
          const last=i===14;
          record(p,'baseball',last||(i===0 && days>1)?'5+7':(i+1)+'+3',true,{clock:()=>i<10?4000:speed});
          E.history(p).at(-1).day=ago(age+(days>1&&!last?1:0));
        }
        return E.planner(p,'football','math').rank(E.fact('5+7'));
      }
      checks.spaced=recall(1,4000,2)===0 && recall(1,4000,3)===0.5;
      checks.frequency=recall(2,4000,3)===0 && recall(2,4000,4)===0.5;
      checks.speed=recall(2,1800,4)===0 && recall(2,1800,5)===0.5;
      const repeated=learner();
      for(const x of ['7+5','5+7','1+3','2+4','4+3'])record(repeated,'baseball',x,true);
      checks.rotate=E.planner(repeated,'football','math').rank(E.fact('5+7'))===-1;
      const before=JSON.stringify(kid.skills);
      record(kid,'baseball','7 + 5',false);
      checks.spacing=rank()===-1;
      record(kid,'baseball','7 + 5',true,{retry:true});
      for(const text of ['2+3','3+4','2+4'])record(kid,'baseball',text,true);
      checks.revisit=rank()===1;
      record(kid,'bubble','5+7',true,{help:true});
      history().forEach(r=>r.day=ago(1));
      checks.assistance=rank()===2;
      record(kid,'bubble','5+7',true);
      history().at(-1).day=ago(1);
      checks.solved=rank()===0 && before===JSON.stringify(kid.skills);
      history().forEach(r=>r.day=ago(15));
      checks.expires=E.planner(kid,'football','math')===null;
      checks.separate=E.fact('7 − 5').key!=='5+7' && !E.fact('5-7') &&
        E.fact('7 + ? = 10').key!==E.fact('7 + 3').key &&
        !E.question({text:'7 + 5',pic:'dots',choices:[{label:'12'}],answer:0});
      checks.generated=['sub10','make10','cvc'].every(id=>!!E.question(Q.make(id,1,{choices:3})));
      const match=learner();
      record(match,'baseball','5+3',false);
      E.record(match,'munch','add10','3 + 5',true,{link:E.match('3 + 5')});
      E.history(match).forEach(r=>r.day=ago(1));
      const pending=E.planner(match,'football','math');
      checks.equations=pending.rank(E.fact('3+5'))===2 && pending.rank(E.match('3+5'))===0;
      const strong=learner();
      for(const n of [2,3,4])record(strong,'baseball',n+'+'+n,true);
      checks.independence=!!E.familiar(strong,'Doubles')&&!E.familiar(strong,'Subtraction');
      for(const [tag,opts] of [['guided',{help:true}],['miss',{}],['repeat',{}]]){
        const copy=JSON.parse(JSON.stringify(strong));
        record(copy,'football',tag==='repeat'?'4+4':'5+5',tag!=='miss',opts);
        checks['block_'+tag]=!E.familiar(copy,'Doubles');
      }
      record(strong,'math','5+5',true);
      checks.continueIndependent=E.familiar(strong,'Doubles');
      checks.controls=[{guest:true},{age:3},{age:6,engine:'classic'},{age:6,levels:{math:'off'}}].every(p=>
        !E.planner({...strong,...p},'football','math'));
      const reader=learner(), rs=L.state(reader,'reading'),start=rs.side||0;
      const R={step:'e_spell',why:'learn'}, t=B.makeTarget(reader,R);
      const pop=(target,ok)=>B.record(reader,target,{ok},R);
      pop(t,true);
      checks.partial=!E.history(reader).length && (rs.side||0)===start;
      pop(t,false);
      while(t.got<t.need)pop(t,true);
      checks.oneMiss=E.history(reader).length===1 && !E.history(reader)[0].ok && rs.side===start+1;
      const helped=B.makeTarget(reader,R);
      helped.practiceHelp=true;
      while(helped.got<helped.need)pop(helped,true);
      checks.replay=E.history(reader).at(-1).help && rs.side===start+1;
      const clean=B.makeTarget(reader,R);
      while(clean.got<clean.need)pop(clean,true);
      checks.complete=E.history(reader).length===3 && E.history(reader).at(-1).ok && rs.side===start+2;
      const longRun={n:90,ok:54,days:Object.fromEntries(Array.from({length:7},(_,i)=>[i,1]))};
      const recentWins=n=>Array.from({length:20},(_,i)=>Number(i>=20-n));
      checks.persistenceOnly=!B.ready('e_add',{...longRun,win:recentWins(12)});
      checks.recovered=B.ready('e_add',{...longRun,win:recentWins(17)});
      checks.newDifficulty=!B.ready('e_add',{...longRun,ok:80,win:recentWins(14)});
      const multi=learner(), rating=L.state(multi,'math'), initial=rating.th;
      const pops={step:'e_evenodd',sub:0,need:3,got:0,miss:0,why:'learn'};
      const tap=ok=>B.record(multi,pops,{ok},{});
      tap(true);
      checks.partialSet=rating.th===initial && !rating.side;
      tap(false);
      const afterMiss=rating.th, stats=B.state(multi,pops.step);
      checks.setMiss=afterMiss<initial && stats.n===1 && !stats.ok;
      tap(false);tap(true);tap(true);
      checks.setRetry=rating.th===afterMiss && rating.side===1 && stats.n===1 && !stats.ok;
      const spelling=B.state(reader,'e_spell');
      checks.wordCredit=spelling.n===2 && spelling.ok===1 && spelling.fast===0;
      const paused=B.makeTarget(reader,R);
      pop(paused,true);
      checks.noPartialCredit=spelling.n===2;
      const quick=learner(), step=B.state(quick,'e_missing');
      quick.age=7; quick.levels={math:'1'};
      B.track(quick).learn=['e_missing'];
      Object.assign(step,{status:'open',sub:2,n:9,ok:9,fast:9,days:{'2020-01-01':1}});
      const easy=B.makeTarget(quick,{step:'e_missing',why:'learn'});
      const event=B.record(quick,easy,{ok:true,ms:100},{});
      checks.noSpeedMastery=!event.mastered && step.status==='open';
      for(let i=0;i<18;i++)B.record(quick,{...easy,got:0},{ok:true,ms:100},{});
      checks.noRepeatMastery=step.status==='open';
      for(const text of ['duck','fish','ship','jump']){
        B.record(quick,{...easy,got:0,say:['bp_missing',{text}]},{ok:true,ms:3000},{});
      }
      checks.variedMastery=step.status==='mastered';
      for(const game of ['baseball','bubble','football','munch']){
        const child=learner();
        for(const text of ['5+7','3+4','3+6','4+4']){
          const link=game==='munch'?E.match(text):E.fact(text);
          E.record(child,game,'add10',text,true,{link});
        }
        const plan=E.planner(JSON.parse(JSON.stringify(child)),game,'math');
        const identify=game==='munch'?E.match:E.fact;
        checks[game+'Rotation']=plan.best(['7+5','3+4','6+5'],identify).join()==='6+5';
      }
      checks.gaps=E.fact('3 + ? = 8')?.key==='gap:3:8' && !E.fact('9 + ? = 3');
      // Seed only the generator audit. Restore randomness for the UI.
      const random=Math.random;
      let seed=490;
      const rng=()=> (seed= (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
      try{
        Math.random=rng;
        B.setRng(rng);
        const totals=new Set(),boards=new Set(),popTotals=new Set(),facts=new Set();
        let valid=true;
        for(let i=0;i<700;i++){
          for(const id of ['add20','sub20']){
            const q=Q.make(id,1,{choices:4});
            if(q.variant)continue;
            const [a,b]=q.text.match(/\d+/g).map(Number);
            const result=id==='add20'?a+b:a-b;
            valid &&= result>=0 && result<=20 && +q.choices[q.answer].label===result &&
              new Set(q.choices.map(c=>c.label)).size===4;
            if(id==='add20'){totals.add(result);facts.add(E.question(q).key);}
          }
          const board=A.Curriculum.byId.add20.gen(1);
          const goal=board.say[1];
          boards.add(goal);
          for(const good of [true,false]){
            const label=(good?board.good():board.bad()).label;
            const [x,y]=label.match(/\d+/g).map(Number);
            const value=y==null?x:label.includes('+')?x+y:x-y;
            valid &&= (value===goal)===good;
          }
          const t=B.STEPS.e_add.gen({sub:2});
          const [x,y]=t.show.text.match(/\d+/g).map(Number);
          const sum=t.show.text.includes('+')?x+y:x-y;
          popTotals.add(sum);
          valid &&= sum===t.good[0].v && sum<=20 && sum>0 && t.bad.every(c=>c.v!==sum);
        }
        checks.arithmetic=valid;
        for(const [id,count] of [['a_mix',190],['s_mix',154]]){
          const skill=A.Curriculum.byId[id], bank=skill.facts();
          checks[id+'Size']=new Set(bank.map(f=>f.label)).size===count;
          let teen=false, correct=true;
          for(let j=0;j<250;j++){
            const q=Q.make(id,0,{choices:4}), f=q.f;
            if(!q.variant)correct &&= +q.choices[q.answer].label===f.v;
            if(id==='a_mix' && Math.max(f.a,f.b)>10){
              teen=true;
              correct &&= q.hint.includes('Keep the ten') && !q.hint.includes('Move -');
            }
            const board=skill.gen(0);
            correct &&= board.good().f.v===board.target && board.bad().f.v!==board.target;
          }
          checks[id+'Teaching']=correct && (id==='s_mix'||teen);
        }
        checks.coverage=[totals,boards,popTotals].every(set=>set.has(19)&&set.has(20)) && facts.size>=45;
      }finally{Math.random=random;B.setRng(null);}
      const speller=learner(), round=H.newRound(speller);
      const w=H.STAGES[H.data(speller).stage].words[0].w;
      E.record(speller,'word','word:first',w,false);
      E.history(speller)[0].day=ago(1);
      checks.hoops=H.nextWord(speller,round).w===w;
      E.record(speller,'hoops','spelling',w,false);
      E.record(speller,'word','word:first',w,true);
      E.history(speller).forEach(r=>r.day=ago(1));
      const words=E.planner(speller,'bubble','reading');
      checks.recognition=words.rank(E.word(w,true))===2 && words.rank(E.word(w))===0;
      checks.private=E.history(speller).every(r=>r.item!==w && r.link!==w);
      {
        const child=learner();
        const read=(target,choice,extra={})=>E.record(child,'word','word:first',target,target===choice,
          {choice,contrast:1,...extra});
        const spell=(target,choice,extra={})=>E.record(child,'hoops','spelling',target,target===choice,
          {choice,level:1,...extra});
        read('mat','cat'); // Fits _at. Only the meaning is wrong.
        spell('cat','act');
        spell('hat','hot',{help:true});
        spell('hat','hot',{retry:true});
        checks.noGuess=E.history(child).every(r=>!r.sound);
        read('mat','sit');
        read('mat','sit');
        checks.oneExample=!E.soundFocus(child,'Spell');
        read('man','fin');
        const saved=JSON.parse(JSON.stringify(child));
        const f=E.soundFocus(saved,'Spell');
        checks.letterFocus=f?.index===1 && f.letter==='a' && !f.matches('mat') &&
          !E.soundFocus(learner(),'Spell') && !E.history(saved).some(r=>'choice' in r);
        const fresh=H.nextWord(saved,H.newRound(saved));
        checks.freshHoops=fresh.stage===1 && f?.matches(fresh.w);
        // Use a separate player without an overdue 'cat' review, which
        // has priority over fresh examples in the normal rotation.
        const bubbles=learner();
        for(const [w,choice] of [['mat','sit'],['man','fin']])
          E.record(bubbles,'word','word:first',w,false,{choice,contrast:1});
        const pattern=E.soundFocus(bubbles,'Letter');
        const round={step:'e_missing',why:'learn'};
        const gap=B.makeTarget(bubbles,round);
        checks.freshBubble=round.soundCheck && gap.show.text[1]==='_' &&
          pattern.matches(gap.say[1].text) && !!gap.say[1].id;
        B.record(bubbles,gap,{ok:true},round);
        checks.letterOnly=!E.soundFocus(bubbles,'Letter') && !!E.soundFocus(bubbles,'Spell');
        const toSpell=B.makeTarget(bubbles,{step:'e_spell',why:'learn'});
        checks.newSpelling=pattern.matches(toSpell.word) && toSpell.word!==gap.say[1].text;
        const back=learner();
        for(const item of ['cat','map']){
          const q={step:'e_missing',sub:0,why:'learn',miss:0,got:0,need:1,
            say:['bp_missing',{text:item}],show:{text:item[0]+'_'+item[2]}};
          B.record(back,q,{ok:false,letter:'i'},{});
        }
        checks.bubbleToWord=E.soundFocus(back,'Read')?.letter==='a' &&
          E.history(back).every(r=>!('choice' in r));
        read('pan','pan');
        checks.readOnly=!E.soundFocus(child,'Read') && !!E.soundFocus(child,'Spell');
        spell('rat','rat',{help:true});
        spell('rat','rat');
        checks.modelExcluded=!!E.soundFocus(child,'Spell');
        spell('bat','bat');
        checks.spellTransfer=!E.soundFocus(child,'Spell');
        E.history(saved).forEach(r=>r.day=ago(15));
        checks.soundExpiry=!E.soundFocus(saved,'Read');
      }
      for(const [stage,first,a,second,b,key,cue,due] of [
        [2,'plant','plank','tent','tens','nt','Blend N + T','frog'],
        [3,'wish','wist','ship','chip','sh','SH as in wish','duck'],
        [4,'cake','caks','gate','gite','a_e','Silent E, long A','kite'],
        [5,'boat','boot','goat','goet','oa','OA as in boat','tree']
      ]){
        const kid=learner();
        H.data(kid).stage=stage;
        const spell=(w,choice,extra={})=>E.record(kid,'hoops','spelling',w,w===choice,{choice,level:stage,...extra});
        spell(first,a);
        spell(first,a);
        spell(second,b,{help:true});
        spell(second,b,{retry:true});
        checks['distinct'+stage]=!H.chunkFocus(kid,stage);
        spell(second,b);
        const copy=JSON.parse(JSON.stringify(kid));
        const focus=H.chunkFocus(copy,stage);
        checks['cue'+stage]=focus?.key===key && H.chunkCue(second,b,stage,focus)===cue &&
          !H.chunkFocus(learner(),stage) && !H.chunkFocus(copy,stage+1);
        const next=H.nextWord(copy,H.newRound(copy));
        checks['transfer'+stage]=next.stage===stage && focus?.matches(next.w) && !next.hint;
        H.data(kid).revisit[due]={due:0,recalled:false};
        checks['due'+stage]=H.nextWord(kid,H.newRound(kid)).w===due;
        spell(first,first);
        spell(next.w,next.w,{help:true});
        spell(next.w,next.w);
        checks['repeat'+stage]=!!H.chunkFocus(kid,stage);
        E.record(copy,'hoops','spelling',next.w,true,{level:stage});
        checks['clear'+stage]=!H.chunkFocus(copy,stage);
        E.history(kid).forEach(r=>r.day=ago(15));
        checks['expire'+stage]=!H.chunkFocus(kid,stage);
      }
      const vendor=learner();
      vendor.skills.add10={status:'mastered'};
      const money=S.track(vendor,'money');
      money.cur='m_add';money.probe=null;
      S.state(vendor,'m_add').status='open';
      const order=S.makeOrder(vendor,'money',{});
      S.record(vendor,order,{ok:true,first:false});
      const row=E.history(vendor)[0];
      if(!row)throw Error('No evidence for '+order.step);
      checks.money=row?.game==='stand' && !row.ok && row.link===E.fingerprint(E.fact(order.prices.join('+')).key);
      const passKid=learner();
      const play={skill:'add20',item:'10+6',link:E.fact('10+6'),choices:[{label:'6'},{label:'16'}]};
      A.PassPractice.record(passKid,play,false,false,0);
      checks.passHint=play.hint.includes('full ten') && E.history(passKid).at(-1).pattern==='ones';
      const p=learner(Store.active());
      p.talk='tap';
      const miss=n=>{
        const q={skill:'make10',text:n+' + <b>?</b> = 10',choices:[{label:String(10-n)}],answer:0};
        return {skill:q.skill,item:Q.practiceKey(q),level:0,link:E.question(q),choices:q.choices};
      };
      const a=miss(4),b=miss(6);
      E.record(p,'baseball',a.skill,a.item,false,{link:a.link});
      checks.oneMissNoModel=!A.TrailPractice.plan(p).guide;
      A.PassPractice.record(p,b,false,false);
      A.PassPractice.record(p,b,true,true);
      const plan=A.TrailPractice.plan(p);
      checks.sharedModel=plan.guide && plan.topic==='Number bonds';
      E.history(p).forEach(r=>r.day=ago(1));
      Store.save();
      return checks;
    });
    assert.deepEqual(Object.keys(checks).filter(name=>!checks[name]),[]);
    await page.reload();
    await page.addScriptTag({url:'/games/munch/lesson-flow.js'});
    await page.addScriptTag({url:'/games/munch/trail-practice.js'});
    await page.evaluate(()=>{
      const A=Arcade,p=A.Store.active();
      const map=document.createElement('div');
      map.id='s2map';document.body.append(map);
      A.storyMath({count:2,plan:A.TrailPractice.plan(p),answer(){},close(){}});
    });
    const lesson=page.locator('#makeTen');
    assert.equal(await lesson.locator('.sum').textContent(),'6 + ? = 10');
    for(let i=0;i<4;i++)await lesson.getByRole('button',{name:'Fill one'}).tap();
    await lesson.getByRole('button',{name:'4',exact:true}).press('Enter');
    await lesson.getByRole('button',{name:'Next',exact:true}).tap();
    await lesson.getByRole('button',{name:'Help me'}).waitFor();
    assert.equal(await lesson.locator('.sum').textContent(),'8 + ? = 10');
    assert.equal(await page.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).at(-1).help),true);
    assert.deepEqual(errors,[]);
    console.log(Object.keys(checks).length+' cross-game checks plus reload, model and independent turn passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
