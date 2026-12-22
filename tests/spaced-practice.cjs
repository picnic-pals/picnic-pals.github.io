// Calendar simulation with fictional profiles, independent of the host time zone.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage();
    await page.goto(process.env.TEST_URL);
    const problems=await page.evaluate(()=>{
      const A=Arcade, E=A.PracticeEvidence, G=A.Grade1Words, original=A.today;
      const errors=[];
      const check=(ok,label)=>{if(!ok)errors.push(label);};
      const kid=()=>({age:7,engine:'ladder',skills:{},stars:5});
      let day=0;
      A.today=()=>new Date(Date.UTC(2026,2,7+day)).toISOString().slice(0,10);
      const math=(p,id,ok,opts={})=>E.record(p,'math','math:compare:small',id,ok,opts);
      const read=(p,id,ok,opts={})=>E.record(p,'word','word:story0',id,ok,{sequence:id,...opts});
      const due=p=>E.comparisonPlan(p).overdue;
      const place=p=>G.readingReview(p,0);
      try{
        let p=kid();
        math(p,'a',false);
        math(p,'a',true,{retry:true});
        math(p,'b',true);
        read(p,8,false);
        read(p,8,true,{retry:true,help:true});
        read(p,12,true);
        check(!due(p)&&!place(p),'same-day recovery');
        for(day=1;day<=8;day++){
          p=JSON.parse(JSON.stringify(p));
          const scheduled=[1,3,7].includes(day);
          check(due(p)===scheduled && !!place(p)===scheduled,'schedule '+day);
          if(!scheduled)continue;
          check(E.comparisonReview(p,'baseball')==='small','math transfer '+day);
          check(!G.readingReview(p,1),'reading level '+day);
          const id=G.nextStory(p,0);
          check(G.readingSkill(0,id)==='place'&&id!==place(p).sequence,'new location '+day);
          E.record(p,'baseball','wordprob','new'+day,true,{comparison:'small'});
          E.record(p,'baseball','comprehension','rc_0_'+id,true,{level:'0/4/0',sequence:id});
          check(!due(p)&&!place(p),'single slot '+day);
        }
        check(p.stars===5&&!Object.keys(p.skills).length,'no reward or mastery');
        day=0;p=kid();
        math(p,'a',false);
        read(p,8,false);
        day=1;
        math(p,'a',true);
        read(p,8,true);
        check(!due(p)&&!place(p),'no extra prompt on same day');
        day=2;
        check(due(p)&&place(p),'same item did not advance');
        math(p,'c',true,{help:true});
        read(p,12,true,{help:true});
        day=3;
        check(due(p)&&place(p),'help did not advance');
        math(p,'d',true);
        read(p,20,true);
        day=4;
        check(!due(p)&&!place(p),'late visits spaced');
        day=5;
        check(due(p)&&place(p),'late second check');
        math(p,'e',false);
        read(p,27,false);
        math(p,'f',true);
        read(p,36,true);
        day=6;
        check(due(p)&&place(p),'miss restarts');
        for(const opt of [{guest:true},{levels:{math:'off',reading:'off'}},{engine:'classic'}]){
          const q={...p,...opt};
          check(!due(q)&&!place(q),'disabled '+JSON.stringify(opt));
        }
        E.reset(p,'math:compare:small');
        E.reset(p,'word:story0');
        check(!due(p)&&!place(p),'reset');
        day=0;p=kid();
        read(p,9,false);
        read(p,63,true);
        read(p,64,true);
        day=1;
        check(G.nextStory(p,0)===63,'rotate older quantity example');
        day=15;
        check(!place(p),'expired evidence');
      }finally{A.today=original;}
      return errors;
    });
    assert.deepEqual(problems,[]);
    console.log('Day 1, 3 and 7 reviews, transfer, help and reload passed');
  }finally{await browser.close();}
})();
