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
  const audit=await page.evaluate(()=>{
    const {Store,Coach,Domains:D,PracticeEvidence:E,Story:S,Story2:T,Ladder:L,Curriculum:C}=Arcade;
    let day=0;
    Coach.now=()=>Date.UTC(2026,4,1+day,18);
    const totals={profiles:0,repeatCredit:0,freshCredit:0,assistedCredit:0,stalePromotion:0,falseStretch:0,entry:0,early:0,shape:0};
    for(let grade=1;grade<=3;grade++)for(let run=0;run<144;run++){
      day=0;
      const p=Store.blank('Trial','mochi');
      p.age=grade+5; Store.startByAge(p);T.migrate(p);
      const skill='add10',s=L.state(p,'math');
      s.th=L.topRung('math',skill).d+1;
      Object.assign(p.skills[skill],{status:'open',placed:false});
      delete s.mast[skill];
      const key=i=>'item'+(run+i);
      for(let i=0;i<10;i++)C.recordAnswer(p,skill,true,{key:key(i),level:L.topRung('math',skill).level});
      if(s.mast[skill]?.done)totals.early++;
      day=1+run%7;
      const review=(id,help=false)=>{
        const copy=JSON.parse(JSON.stringify(p));
        C.recordAnswer(copy,skill,true,{key:key(id),review:true,hint:help,level:L.topRung('math',skill).level});
        return Number(!!L.state(copy,'math').mast[skill]?.done);
      };
      totals.profiles++;
      totals.repeatCredit+=review(7+run%2);
      totals.freshCredit+=review(10);
      totals.assistedCredit+=review(10,true);
      const u=Store.blank('Test','mochi');u.age=grade+5;Store.startByAge(u);T.migrate(u);
      const rows=[];
      for(let i=0;i<6;i++){
        E.record(u,'puzzle','trail:reason',key(i),true,{level:grade,sequence:i,clock:()=>run%2?12000:900});
        rows.push({...E.history(u).at(-1),day:i===5?Arcade.today():Arcade.today(new Date(Date.now()-2*86400000)),help:i===0});
      }
      if(D.entry(u,'math')?.skill==='missing')totals.entry++;
      const cautious=JSON.parse(JSON.stringify(u));
      for(const [i,x] of E.history(cautious).entries()){
        if(run%3===0)x.help=true;
        if(run%3===1)x.ok=i%2===0;
        if(run%3===2)x.item=rows[0].item;
        x.ms=300;
      }
      if(D.entry(cautious,'math')?.skill==='missing')totals.falseStretch++;
      rows[5].item=rows[0].item;
      if(D.profile(rows).retained)totals.stalePromotion++;
      for(const world of T.LEVELS){
        const i=world[run%(world.length-1)];
        const c=S.gameOf(u,i)==='slugger'?S.sluggerConfig(u,i):S.config(u,i);
        if(['colors','shapes'].includes(c.skill))totals.shape++;
      }
    }
    return totals;
  });
  console.log(audit);
  assert.deepEqual(audit,{profiles:432,repeatCredit:0,freshCredit:432,assistedCredit:0,stalePromotion:0,falseStretch:0,entry:432,early:0,shape:0});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
