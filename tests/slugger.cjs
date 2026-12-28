const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  const p=await browser.newPage({viewport:{width:1280,height:800}});
  p.setDefaultTimeout(10000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message); console.log(e.message)});
  const url=process.env.TEST_URL || 'http://127.0.0.1:8058/';
  await p.goto(url);
  await p.click('#bootPlay');
  await p.fill('#nkName','Trial');
  await p.click('#nkAge button[aria-label="Age 6"]');
  await p.click('#nkGo');
  await p.waitForSelector('#modeFree');
  await p.goto(url+'games/baseball/index.html?mode=solo');
  await p.waitForFunction(()=>window.__bb?.ready());
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const facts=await p.evaluate(()=>{
    const match=(text,label)=>Arcade.picnicFact({text,answer:0,choices:[{label}]});
    return [match('8 − 8',0),match('10 + 10',20),match('4 + 2',9),
      match('12 − 2',10),match('3 + 2 + 1',6),match('7 + ? = 10',3)];
  });
  assert.deepEqual(facts.map(f=>f?.total??null),[0,20,null,null,null,null]);
  await p.evaluate(()=>Arcade.picnicRetry({x:3,y:3,total:0,plus:false},()=>{}));
  await click('Show me');
  for(let i=0;i<3;i++) await click('Take one');
  assert.equal(await p.innerText('#makeTen .sum'),'3 − 3 = 0');
  await click('Back to the pitch');
  await p.waitForSelector('#makeTen',{state:'detached'});
  await p.evaluate(()=>{
    const B=window.__bb,C=Arcade.Curriculum,original=C.recordAnswer;
    window.events=[];
    C.recordAnswer=function(player,id,ok,opt){
      window.events.push([id,ok,!!opt.hint]);
      return original.apply(this,arguments);
    };
    B.speed=10;
    B.G.forceWalk=false;
    const q=B.G.q={text:'What’s 7 + 5?',skill:'add20',answer:1,choices:[11,12,13].map(value=>({label:String(value),value,say:[value]})),say:[7,'w_plus',5],fact:[7,'w_plus',5,'w_is',12]};
    B.renderQuestion(q);
    B.G.qShown=0;
    B.answer(0);
  });
  assert.match(await p.innerText('#makeTen p'),/after 11/);
  await click('Show me');
  assert.equal(await p.evaluate(()=>__bb.ready()),false);
  for(let i=0;i<3;i++) await click('Move one');
  assert.equal(await p.innerText('#makeTen .sum'),'7 + 5 = 12');
  assert.equal(await p.locator('#makeTen .pool i').count(),2);
  await click('Back to the pitch');
  await p.waitForFunction(()=>__bb.ready());
  await p.evaluate(()=>{__bb.G.qShown=0;__bb.answer(__bb.right());});
  assert.deepEqual(await p.evaluate(()=>window.events),[['add20',false,false],['add20',true,true]]);
  assert.deepEqual(await p.evaluate(()=>Arcade.PracticeEvidence.history(Arcade.Store.active()).slice(-2).map(x=>[x.ok,x.retry,x.help])),[[false,false,false],[true,true,true]]);
  assert.deepEqual(await p.evaluate(()=>[__bb.G.missLast,__bb.G.recentAt.slice(-1)]),[true,[false]]);
  assert.deepEqual(errors,[]);
  console.log('Slugger guided retry passed');
 } finally {await browser.close();}
})();
