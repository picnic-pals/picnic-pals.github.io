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
  // Exercise the real Story unlock and planning code with scripted results.
  // A completed round can include a correction. It is not evidence of mastery.
  const journeys=await page.evaluate(()=>{
    const A=Arcade,{Story:S,Story2:T,PracticeEvidence:E,TrailPractice:R}=A;
    const today=A.today,results=[];
    try{
      for(const grade of [1,2,3])for(const rate of [2,4,6]){
        let p=A.Store.blank('Trial','mochi'),turns=0,bosses=0,stops=0;
        p.age=grade+5;
        A.Store.startByAge(p);
        T.migrate(p);
        function puzzle({topic,level,guide}){
          const key='trail:'+topic,deck=A.TrailCards[topic+level];
          const past=E.trailHistory(p).filter(x=>x.skill===key&&x.level===level);
          const q=topic==='context'?A.WordTrails.next(p,level):
            A.TrailCoach.nextCard(deck,past,E.skillChecks(p,key+':'+level).due);
          const ok=(turns++*5)%6<rate;
          const opts={level,sequence:q.index,help:guide,link:topic==='context'?E.word(q.answer):null};
          E.record(p,'puzzle',key,q.id,ok,opts);
          if(!ok)E.record(p,'puzzle',key,q.id,true,{...opts,help:true,retry:true});
        }
        for(let k=0;k<7;k++){
          A.today=()=>today(new Date(Date.now()-(6-k)*86400000));
          if(!T.reached(p,k))throw Error('Unreachable world '+k);
          for(const i of T.levels(p,k)){
            if(!T.playable(p,i))throw Error('Blocked stop '+i);
            if(T.current(p,k)!==i)throw Error('Wrong resume point '+i);
            if(rate===2 && T.isBoss(i)){
              S.record(p,i,{finished:false,gaveUp:true,correct:1,wrong:3,stars:0});
              p=JSON.parse(JSON.stringify(p));
              if(T.current(p,k)!==i || !T.playable(p,i) || T.done(p,k) ||
                 (k<6 && T.reached(p,k+1)))throw Error('Boss exit changed route '+k);
            }
            const game=S.gameOf(p,i);
            if(T.isBoss(i)){
              const rounds=R.rescue(p,k);
              if(!rounds.length)throw Error('Empty boss '+k);
              for(const round of rounds)if(round.puzzle)
                for(let j=0;j<round.count;j++)puzzle(round.puzzle);
              bosses++;
            }
            if(game==='munch'||game==='slugger'){
              const cfg=game==='slugger'?S.sluggerConfig(p,i):S.config(p,i);
              const name=game==='slugger'?'baseball':'munch';
              A.Ladder.beginStory(p,cfg,name);
              for(let j=0;j<6;j++){
                const key='sample-'+i+'-'+j,ok=j<rate;
                E.record(p,name,cfg.skill,key,ok,{level:cfg.level});
                A.Curriculum.recordAnswer(p,cfg.skill,ok,{level:cfg.level,key,choices:4});
              }
              A.Ladder.finishStory(p,cfg);
            }
            S.record(p,i,{finished:true,correct:6,wrong:6-rate,stars:1});
            stops++;
            for(const path of R.paths(p,k).filter(x=>!x.done)){
              for(let j=0;j<4;j++)puzzle(path.puzzle);
              (p.meadowPaths||={})[path.id]=true;
            }
          }
          p=JSON.parse(JSON.stringify(p));
          if(!T.done(p,k))throw Error('Lost progress '+k);
        }
        if(!T.finished(p)||bosses!==7||!turns)throw Error('Incomplete journey');
        results.push({grade,rate,stops,bosses,turns});
      }
    }finally{A.today=today;}
    return results;
  });
  assert.equal(journeys.length,9);
  for(const {stops,bosses,turns} of journeys){
    assert.equal(stops,42);
    assert.equal(bosses,7);
    assert.ok(turns>=56);
  }
  console.log('Scripted Story paths',journeys);
  // Pin a single card to check its actual UI and evidence across viewports.
  for(const [topic,level,index,width,height] of [
    ['geometry',1,36,320,568],['geometry',1,39,844,390],
    ['geometry',1,44,820,1180],['reason',2,48,390,844],['reason',2,52,844,390]
  ]){
    await page.setViewportSize({width,height});
    const answer=await page.evaluate(({topic,level,index})=>{
      const A=Arcade,deck=A.TrailCards[topic+level],q=deck[index];
      A.Store.settings.voice=false;
      const old=A.TrailCoach.nextCard;
      A.TrailCoach.nextCard=()=>q;
      try{A.storyMath({puzzle:{topic,level},count:1,answer(){},close(){}});}
      finally{A.TrailCoach.nextCard=old;}
      return String(q.answer);
    },{topic,level,index});
    await page.waitForTimeout(200);
    if(topic==='geometry'){
      const figure=page.locator('.shareStrip');
      assert.ok(await figure.getAttribute('aria-label'));
      if(index===44)assert.ok(await figure.evaluate(e=>e.firstChild.offsetWidth>2*e.lastChild.offsetWidth));
    }
    const choice=page.locator('#makeTen').getByRole('button',{name:answer,exact:true});
    assert.ok(await page.locator('#makeTen').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    if(index===36){
      await page.locator('#makeTen').getByRole('button',{name:'Help me',exact:true}).tap();
      assert.equal(await page.locator('.shareStrip.comparePieces').count(),1);
    }
    const bounds=await choice.boundingBox();
    assert.ok(bounds.y>=0 && bounds.y+bounds.height<=height+1,'Answer fits '+width+'x'+height);
    await choice.tap();
    await tap('.trailNext');
    await page.waitForSelector('#makeTen',{state:'detached'});
    const r=await page.evaluate(()=>Arcade.Store.active().learn.practice.at(-1));
    assert.ok(r.ok && r.sequence===index && r.trailSkill);
    assert.equal(r.help,index===36);
  }
  assert.deepEqual(errors,[]);
  console.log('Share diagrams and comparison prompts passed');
 }finally{await browser.close();}
})();
