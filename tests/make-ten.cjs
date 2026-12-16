const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  for(const [width,height] of [[390,844],[1280,800]]) {
   const p=await browser.newPage({viewport:{width,height},hasTouch:true});
   p.setDefaultTimeout(10000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8042/');
   await p.click('#bootPlay');
   await p.fill('#nkName','Test');
   await p.click('#nkGo');
   await p.click('#modeFree');
   await p.tap('#tenTile');
   const tap=name=>p.getByRole('button',{name,exact:true}).tap();
   await tap('Make Ten');
   for(let i=0;i<3;i++) await tap('Move one');
   assert.equal(await p.locator('.frame .orange').count(),3);
   await tap('11');
   await tap('12');
   await tap('Try on my own');
   await tap('Help me');
   await tap('Show me');
   await tap('11');
   await tap('Try on my own');
   await tap('12');
   await tap('Play again');
   await tap('Show me');
   if(width===390) await tap('Close'); else await p.keyboard.press('Escape');
   await p.waitForTimeout(1500);
   await p.tap('#tenTile');
   for(const [name,verb,count,answer,solo] of [
     ['Counting','Count one',4,4,6],
     ['Number bonds','Fill one',3,3,4],
     ['Subtraction','Take one',3,5,4],
     ['Doubles','Match one',4,8,10],
     ['Place value','Add one',4,14,16]
   ]) {
     await tap(name);
     for(let i=0;i<count;i++) await tap(verb);
     assert.equal(await p.locator('#makeTen i.green,#makeTen i.orange').count(),name==='Number bonds'?10:answer);
     await tap(String(answer-1));
     await tap(String(answer));
     await tap('Try on my own');
     await tap(String(solo));
     await tap('Play again');
     await tap('Lessons');
     console.log(width,name,'passed');
   }
   await tap('Close');
   await p.waitForSelector('#makeTen',{state:'detached'});
   assert.equal(await p.locator('#makeTen').count(),0);
   assert.deepEqual(errors,[]);
   console.log(width,'passed');
  }
 }finally{await browser.close()}
})();
