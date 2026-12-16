// Controlled local calendar and same-origin routes, no student records.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try {
  const page=await browser.newPage({timezoneId:'America/Chicago',viewport:{width:390,height:844}});
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:8063/');
  const results=await page.evaluate(()=>{
    const {Store,Coach,Curriculum:C,Parent,Ladder:L}=Arcade;
    const p=Store.add('Trial','mochi');
    p.age=6; Store.startByAge(p); Store.setActive(p.id);
    let day=0;
    Coach.now=()=>Date.UTC(2026,2,1+day,18);
    function play(d,ok=true,opt={},game='baseball',id='add10'){
      day=d;
      history.replaceState(null,'','/games/'+game+'/index.html');
      C.recordAnswer(p,id,ok,opt);
      return p.skills[id].recall;
    }
    const checks={};
    const r=play(0);
    play(6);
    checks.shortGap=!Object.keys(r.bands).length;
    L.state(p,'math').mast.add10={done:1,due:L.dayN()+60,h:32};
    play(13,false,{},'munch');
    play(13);
    checks.recheck=L.state(p,'math').mast.add10.due===L.dayN()+1;
    checks.retry=r.bands[7].result==='miss' && r.revisit;
    checks.route=r.bands[7].from==='baseball' && r.bands[7].to==='munch';
    play(14);
    checks.laterRecovery=!r.revisit && r.bands[7].result==='miss';
    play(28,true,{guided:true});
    checks.guided=r.bands[14].result==='help' && r.revisit;
    play(58);
    checks.noBaseline=!r.bands[30];
    play(88,true,{review:true},'garden');
    checks.long=r.bands[30].gap===30 && r.bands[30].result==='right';
    play(89,true,{},'baseball','letters');
    const other=play(102,true,{tierHint:true},'baseball','letters');
    checks.reading=other.bands[7].result==='help' && other.bands[7].gap===13;
    play(103,true,{untouched:true});
    checks.untouched=r.day===r.bands[30].day;
    play(117,false);
    checks.upper=r.bands[14].gap===29 && r.bands[14].result==='miss';
    play(116);
    checks.clock=r.day===r.bands[14].day;
    history.replaceState(null,'','/');
    Store.save();
    Parent.open({tab:'progress'});
    return checks;
  });
  assert.deepEqual(Object.keys(results).filter(k=>!results[k]),[]);
  const panel=page.locator('[data-family=math] .famRecall');
  await panel.locator('summary').click();
  assert.match(await panel.innerText(),/Snack Slugger → Chomp Champ/);
  assert.match(await panel.innerText(),/30 days/);
  await page.reload();
  assert.equal(await page.evaluate(()=>Arcade.Store.active().skills.add10.recall.bands[30].gap),30);
  assert.equal(await page.evaluate(()=>{
    const p=Arcade.Store.active();
    Arcade.Curriculum.resetSkill(p,'add10');
    return !!p.skills.add10.recall;
  }),false);
  console.log('Recall intervals, retries, dashboard, reload and reset passed');
 } finally {await browser.close();}
})();
