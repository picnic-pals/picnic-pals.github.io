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
  // A difficulty can need review before it has ever been mastered.
  const follow=await page.evaluate(()=>{
    const {Store,Coach,Curriculum:C,Ladder:L}=Arcade;
    const child=Store.blank('Second','mochi');
    child.age=6;
    Store.startByAge(child);
    let day=0;
    Coach.now=()=>Date.UTC(2026,2,1+day,18);
    const state=L.state(child,'math'), id='add10', k=child.skills[id];
    k.status='open'; k.placed=false; k.level=0;
    delete state.mast[id];
    const attempt=(ok,opt={})=>C.recordAnswer(child,id,ok,opt);
    const schedule=()=>k.recall?.follow;
    const checks={};
    attempt(false);
    attempt(false,{retry:true});
    checks.noSingle=!schedule();
    attempt(false);
    const today=L.dayN();
    checks.nextDay=schedule()?.due===today+1 && !state.mast[id];
    attempt(true);
    checks.sameDay=schedule()?.passed===0;
    day=1;
    state.q=L.CFG.reviewEvery-1;
    state.th=L.rungOf('math',id,0).d+.2;
    state.cur=L.rungOf('math','make10',0).i;
    const picked=L.pick(child,'math',{mc:true});
    checks.selected=picked.review && picked.skill===id && picked.level===0;
    attempt(true,{review:true,hint:true});
    checks.help=schedule()?.due===today+2 && !state.mast[id];
    for(const [date,gap] of [[2,3],[5,7],[12,14]]){
      day=date;
      attempt(true,{review:true});
      checks['gap'+gap]=schedule()?.due===L.dayN()+gap;
    }
    day=26;
    attempt(true,{review:true});
    checks.complete=!schedule() && !state.mast[id] && k.status!=='mastered';
    const reading=()=>C.recordAnswer(child,'cvc',true,{guided:true});
    reading();reading();reading();
    checks.separate=child.skills.cvc.recall.follow?.reason==='help'&&!schedule();
    C.resetSkill(child,'cvc');
    checks.reset=!child.skills.cvc.recall;
    day=34;
    history.replaceState(null,'','/games/football/index.html');
    attempt(false);
    checks.forgotten=schedule()?.reason==='recall' && k.recall.bands[7].to==='football';
    history.replaceState(null,'','/');
    return checks;
  });
  assert.deepEqual(Object.keys(follow).filter(k=>!follow[k]),[]);
  assert.match(await page.locator('[data-family=math]').innerText(),/Personalized review/);
  const panel=page.locator('[data-family=math] .famRecall');
  await panel.locator('summary').click();
  assert.match(await panel.innerText(),/Snack Slugger → Chomp Champ/);
  assert.match(await panel.innerText(),/30 days/);
  await page.reload();
  assert.equal(await page.evaluate(()=>Arcade.Store.active().skills.add10.recall.follow.reason),"recall");
  assert.equal(await page.evaluate(()=>Arcade.Store.active().skills.add10.recall.bands[30].gap),30);
  assert.equal(await page.evaluate(()=>{
    const p=Arcade.Store.active();
    Arcade.Curriculum.resetSkill(p,'add10');
    return !!p.skills.add10.recall;
  }),false);
  console.log('Recall intervals, retries, dashboard, reload and reset passed');
 } finally {await browser.close();}
})();
