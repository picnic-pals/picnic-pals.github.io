// Pin the eligible slot, never the comparison or its numbers.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:1180,height:820},hasTouch:true});
    const base=process.env.TEST_URL;
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);
    const result=await page.evaluate(()=>{
      const {PracticeEvidence:E,Store:S,Curriculum:C,Questions:Q}=Arcade;
      const kid=()=>({age:7,engine:'ladder'});
      const learner=kid();
      const today=Arcade.today();let day=0;
      Arcade.today=()=>day?'2026-12-29':'2026-12-28';
      const record=(p,game,q,ok,opts={})=>{
        E.record(p,game,game==='math'?'math:compare:'+q.missing:'wordprob',q.text,ok,
          {comparison:q.missing,story:q,...opts});
        return E.history(p).at(-1);
      };
      const checks=[];
      for(const missing of ['large','small','difference']){
        for(const level of [0,1]){
          const q=Q.make('wordprob',level,{comparison:missing,choices:4});
          const story=q.comparisonStory;
          checks.push(story.missing===missing && (story.big>10)===!!level &&
            +q.choices[q.answer].label===story.answer && new Set(q.choices.map(c=>c.label)).size===4);
        }
      }
      const story=(n,m,a,b,kind='small')=>C.compareStory(n,m,n-m,a,b,kind,false);
      const repeat=kid();
      for(const [a,b,kind] of [['cups','plates','large'],['spoons','forks','small'],
          ['ducks','frogs','difference'],['apples','pears','large']]){
        record(repeat,'math',story(10,6,a,b,kind),true);
      }
      checks.push(!E.comparisonPlan(repeat).readyForTwoSteps, Arcade.Domains.floor(repeat)===0,
        E.report(repeat,'math:compare:large','math').distinct===1);
      for(const [n,m,kind] of [[9,4,'small'],[8,3,'difference'],[12,5,'large']])
        record(repeat,'math',story(n,m,'cups','plates',kind),true);
      checks.push(E.comparisonPlan(repeat).readyForTwoSteps,Arcade.Domains.floor(repeat)===3);
      const one=story(10,6,'cups','plates');
      const two=story(9,4,'spoons','forks');
      record(learner,'math',one,true);
      checks.push(!record(learner,'baseball',story(10,6,'ducks','frogs'),true).transfer);
      checks.push(!record(learner,'munch',story(8,5,'cups','plates'),true).transfer);
      checks.push(!record(learner,'munch',two,true,{help:true}).transfer);
      checks.push(!record(learner,'baseball',two,true).transfer);
      day++;
      const later=record(learner,'baseball',story(12,7,'apples','pears'),true);
      checks.push(later.transfer && later.retention);
      const p=S.add('Test','bloop');
      p.age=7;p.engine='ladder';S.setActive(p.id);S.settings.sound=false;
      C.ensure(p);
      const missed=record(p,'math',one,false,{choice:'14'});
      record(p,'math',one,true,{retry:true});
      record(p,'math',story(8,3,'spoons','forks','large'),true);
      checks.push(missed.pattern==='operation' && E.comparisonPlan(p).missing==='small');
      checks.push(!E.comparisonReview(kid(),'baseball') && !E.comparisonReview({...p,levels:{math:'off'}},'munch'));
      checks.push(!JSON.stringify(E.history(p)).includes('plates'));
      // Use today's actual date on the subsequent pages.
      for(const r of E.history(p))r.day=today;
      S.save();
      return checks;
    });
    assert(result.every(Boolean),JSON.stringify(result));
    for(const [game,hook,method] of [['baseball','__bb','newQuestion'],['munch','__munch','buildLevel']]){
      await page.route('**/'+game+'.js*',async route=>{
        const res=await route.fetch();
        const body=(await res.text()).replace('window.'+hook+' = {','window.'+hook+' = {testDraw:'+method+',');
        await route.fulfill({response:res,body});
      });
      await page.goto(base+'games/'+game+'/index.html?mode='+(game==='baseball'?'solo':'free'));
      await page.waitForFunction(h=>window[h]?.PL[0]?.round && window[h].testDraw,hook);
      const card=await page.evaluate(h=>{
        const app=window[h],pl=app.PL[0];
        pl.round={skill:Arcade.Curriculum.byId.wordprob,level:0,story:true,boards:1};
        app.G.forceStretch=false;
        if(h==='__bb')return app.testDraw().comparisonStory;
        Arcade.MunchRules.ruleFor=()=>Arcade.Curriculum.wordProblem(0,null,'large');
        app.testDraw(false);
        return pl.rule.wp.story;
      },hook);
      assert.equal(card.missing,'small',game);
      assert(card.big<=10 && card.answer===card.small);
      assert(card.big!==10 || card.small!==6);
      assert.notEqual(card.largeName,'cups');
    }
    assert.deepEqual(errors,[]);
    console.log('Math Picnic to Slugger and Chomp, fresh contexts, profile isolation and later recall passed');
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
