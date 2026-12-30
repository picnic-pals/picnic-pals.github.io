// Fictional histories, with controlled response times. Check the contract
// between the real evidence store, the level planner and spelling rounds.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage();
    await page.goto(process.env.TEST_URL);
    for(const url of ['/js/core/story-pace.js','/games/munch/trail-practice.js','/games/hoops/hoops-core.js'])
      await page.addScriptTag({url});
    const results=await page.evaluate(()=>{
      const {Store,PracticeEvidence:E,StoryPace:S,TrailPractice:T,Hoops:K}=Arcade;
      const trial=Store.blank('Trial','mochi');
      const pace=S.lesson(trial,'math',{topic:'Compare groups'});
      for(let i=0;i<3;i++)E.record(trial,'math','math:Number bonds',i,true);
      if(S.finish(trial,'math',pace,4))throw Error('Unrelated topic unlocked a challenge');
      for(let i=0;i<3;i++)E.record(trial,'math','math:compare:small','q'+i,true);
      if(!S.finish(trial,'math',pace,4))throw Error('Fresh checks did not unlock challenge');
      E.history(trial).at(-3).day='2001-01-01';
      if(S.finish(trial,'math',pace,4))throw Error('Stale answer unlocked a challenge');
      const histories=[
        ['kindergarten',5,'0010'],['first',6,'1111'],['fluent first',6,'1'.repeat(13)],
        ['second',7,'111011'],['third',8,'11111111'],['careful reader',7,'11111111']
      ];
      return histories.map(([name,age,attempts])=>{
        const p=Store.blank('Trial','mochi');
        p.age=age;
        Store.startByAge(p);
        const prior=JSON.stringify(p.skills);
        Array.from(attempts).forEach((bit,i)=>{
          const ms=name==='careful reader'?18000:name==='fluent first'&&i>=8?2200:5500;
          for(const [game,skill] of [['math','math:Two steps'],['word','word:story0'],['hoops','spelling'],['munch','make10']]){
            E.record(p,game,skill,'item'+i,bit==='1',{clock:()=>ms});
            if(['third','careful reader'].includes(name)&&i<4)E.history(p).at(-1).day=Arcade.today(new Date(Date.now()-86400000));
            if(bit==='0')E.record(p,game,skill,'item'+i,true,{retry:true,help:true});
          }
        });
        const restored=JSON.parse(JSON.stringify(p));
        const before=JSON.stringify(restored);
        const math=S.lesson(restored,'math',{topic:'Two steps'});
        const words=S.lesson(restored,'word',{read:true,level:0});
        const boards=S.plan(restored,'munch','make10').count;
        if(JSON.stringify(restored)!==before||JSON.stringify(p.skills)!==prior)throw Error('Planner changed progress');
        const stale=structuredClone(restored);
        E.history(stale).forEach(x=>x.day='2001-01-01');
        if(S.plan(stale,'math','math:Two steps').count!==6)throw Error('Stale practice affected duration');
        const round=K.newRound(restored,true);
        if(K.newRound(p).goal!==8)throw Error('Free Play changed');
        const used=new Set();
        while(!K.roundOver(round)){
          const w=K.nextWord(restored,round);
          if(used.has(w.w))throw Error('Unnecessary repeat '+w.w);
          used.add(w.w);
          if(K.wordDone(restored,round,w,true).shot)round.shots.push(false);
          if(round.idx>12)throw Error('Round never finished');
        }
        if(round.correct!==used.size || !K.bonusEarned(round))throw Error('Missed shots changed spelling');
        E.record(p,'math','math:Two steps','new',true,{help:true});
        if(S.finish(p,'math',math,math.count-1))throw Error('Assisted answer triggered challenge');
        p.readStories=true;
        for(const i of [1,2])E.record(p,'word','word:story0','read'+i,true,{help:true});
        if(!T.plan(p).read)throw Error('Narrated success treated as failure');
        return [name,math.count,words.count,boards,round.goal,round.shots.length,math.secure];
      });
    });
    assert.deepEqual(results,[
      ['kindergarten',5,6,2,8,4,false],['first',6,6,2,9,3,false],
      ['fluent first',5,6,2,9,3,true],['second',7,7,3,12,4,false],
      ['third',5,6,2,9,3,true],['careful reader',5,6,2,9,3,true]
    ]);
    console.log('Six Story pacing profiles, retry isolation, save round trips and shooting independence passed');
  }finally{await browser.close();}
})();
