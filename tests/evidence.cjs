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
  await p.goto(url+'games/hoops/index.html');
  await p.waitForFunction(()=>window.__hoops?.G.W && !__hoops.G.busy);
  await p.keyboard.type(await p.evaluate(()=>__hoops.G.W.w));
  await p.waitForFunction(()=>Arcade.PracticeEvidence.history(__hoops.P()).length>0);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).map(x=>[x.game,x.ok,x.ms])),[['hoops',true,null]]);
  assert.deepEqual(errors,[]);
  console.log('Shadow recommendations, bounded history and Hoops save passed');
 } finally {await browser.close();}
})();
