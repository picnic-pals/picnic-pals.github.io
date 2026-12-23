const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  const p=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const url=process.env.TEST_URL||'http://127.0.0.1:8000/';
  await p.goto(url);
  await p.click('#bootPlay');
  await p.fill('#nkName','Trial');
  await p.click('#nkAge button[aria-label="Age 6"]');
  await p.click('#nkGo');
  await p.waitForSelector('#modeFree');
  const results=await p.evaluate(()=>{
    const E=Arcade.PracticeEvidence;
    function simulate(n,right,ms,opts={}){
      const kid={age:8};
      for(let i=0;i<n;i++) E.record(kid,'baseball','add10',i,i>=n-right,{clock:()=>i<n-5?3000:ms,...opts});
      return E.report(kid,'add10','baseball').next;
    }
    const guest={guest:true},kid={age:8};
    E.record(guest,'math','add10',1,true);
    const time=E.clock();
    E.interrupt();
    for(let i=0;i<425;i++)E.record(kid,'math','add10',i,true,{clock:time});
    const count=E.history(kid).length;
    const noTime=E.history(kid).every(x=>x.ms===null);
    for(let i=0;i<20;i++)E.record(kid,'math','add20',1,true);
    const repeated=E.report(kid,'add20','math').next;
    E.reset(kid,'add10');
    return [simulate(15,15,1400),simulate(15,15,12000),simulate(10,5,3000),simulate(10,7,3000),
      simulate(10,10,1000,{help:true}),simulate(10,10,1000,{retry:true}),simulate(3,3,300),
      E.history(guest).length,count,noTime,E.history(kid).length,repeated];
  });
  assert.deepEqual(results,['stretch','probe','check prerequisite','model','try unaided','observe','observe',0,400,true,20,'practice']);
  const plans=await p.evaluate(()=>{
    const E=Arcade.PracticeEvidence;
    function strong(ms){
      const u={age:7};
      for(let i=0;i<15;i++) E.record(u,'math','math:compare:large',i,true,{clock:()=>i<10?4000:ms});
      E.record(u,'math','math:compare:difference','next',true);
      return E.comparisonPlan(u);
    }
    const u={age:7};
    E.record(u,'baseball','wordprob','pitch',false,{comparison:'difference'});
    E.record(u,'baseball','wordprob','pitch',true,{comparison:'difference',retry:true,help:true});
    const a=E.comparisonPlan(JSON.parse(JSON.stringify(u)));
    E.record(u,'munch','wordprob','board',false,{comparison:'difference'});
    const b=E.comparisonPlan(u);
    E.record(u,'math','math:compare:difference','model',true,{help:true});
    const c=E.comparisonPlan(u);
    return [a.missing,a.easier,a.model,b.model,c.missing,c.model,strong(10000).harder,strong(1500).fewer];
  });
  assert.deepEqual(plans,['difference',true,false,true,'difference',false,true,true]);
  assert.deepEqual(await p.evaluate(()=>{
    const E=Arcade.PracticeEvidence, u={age:7};
    for(const [i,k] of ['small','small','small','difference'].entries()){
      E.record(u,'baseball','wordprob',i,i>=2,{comparison:k});
      E.history(u).at(-1).day=Arcade.today(new Date(Date.now()-86400000));
    }
    const first=E.comparisonPlan(u);
    E.record(u,'math','math:compare:small','fresh',true);
    const next=E.comparisonPlan(u);
    return [first.overdue,first.missing,first.harder,next.overdue,next.missing];
  }),[true,'small',false,false,'difference']);
  await p.goto(url+'games/hoops/index.html');
  await p.waitForFunction(()=>window.__hoops?.G.W && !__hoops.G.busy);
  await p.keyboard.type(await p.evaluate(()=>__hoops.G.W.w));
  await p.waitForFunction(()=>Arcade.PracticeEvidence.history(__hoops.P()).length>0);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).map(x=>[x.game,x.ok,x.ms])),[['hoops',true,null]]);
  assert.deepEqual(errors,[]);
  console.log('Adaptive comparisons, bounded history and Hoops save passed');
 } finally {await browser.close();}
})();
