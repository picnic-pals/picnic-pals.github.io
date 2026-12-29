// Run against the local hub using TEST_URL and CHROMIUM, as in tests/check.sh.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true});
    const errors=[];
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
    await page.fill('#nkName','Trial');
    await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.evaluate(()=>{
      const p=Arcade.Store.active();
      p.age=7;
      p.talk='auto';
      Arcade.Store.save();
    });
    await page.tap('#modeFree');
    await page.tap('.tile.football');
    await page.waitForSelector('.fb-ans');
    assert.equal(await page.evaluate(()=>Arcade.Talk.mode()),'tap');
    assert.equal(await page.evaluate(()=>__football.G.q.skill),'digraph');
    const starts=await page.evaluate(()=>{
      const A=Arcade;
      return [6,7,8].map(age=>{
        const p=A.Store.blank('Test','mochi');
        p.age=age;
        A.Store.startByAge(p);
        const ask=seq=>A.Football.nextQuestion(p,{seq,qSeq:seq,track:A.Football.bandOf(p)});
        const reading=ask(0), math=ask(1);
        A.PassPractice.record(p,math,false,false);
        A.PassPractice.record(p,math,true,true);
        const rows=A.PracticeEvidence.history(p);
        return [reading.skill,math.skill,p.learn.rate.math.n,rows[1].retry,rows[1].help];
      });
    });
    assert.deepEqual(starts,[['cvc','make10',1,true,true],['digraph','a_dbl',1,true,true],['longvowel','a_mix',1,true,true]]);
    const evidence=await page.evaluate(()=>{
      const A=Arcade,F=A.Football,E=A.PracticeEvidence;
      const p=A.Store.blank('Trial','mochi');
      p.age=7;A.Store.startByAge(p);
      for(const item of ['quiet','fragile'])E.record(p,'puzzle','trail:vocab',item,false,{level:2});
      const ask=()=>F.nextQuestion(p,{track:'g2',qSeq:2});
      const first=ask();
      A.PassPractice.record(p,first,true,false,first.answer);
      F.recordAnswer(p,true,first);
      const fresh=ask();
      A.PassPractice.record(p,fresh,false,false,(fresh.answer+1)%fresh.choices.length);
      A.PassPractice.record(p,fresh,true,true,fresh.answer);
      return [first.assisted,first.id!==fresh.id,!!fresh.assisted,
        ...E.history(p).slice(-3).map(x=>[x.help,x.retry])];
    });
    assert.deepEqual(evidence,[true,true,false,[true,false],[false,false],[true,true]]);
    await page.tap('#fbSpeak');
    await page.waitForFunction(()=>Arcade.Voice.last?.text===Arcade.Voice.text(__football.G.q.say));
    await page.evaluate(()=>{
      Arcade.Store.active().talk='off';

    });
    await page.tap('#fbSpeak');
    assert.equal(await page.evaluate(()=>Arcade.Voice.log.at(-1).said),false);
    await page.evaluate(()=>{Arcade.Store.active().talk='auto';});

    const idx=await page.evaluate(()=>__football.G.q.answer);
    await page.focus('.fb-ans[data-idx="'+idx+'"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>__football.G.qSeq),1);
    await page.keyboard.press(String(idx+1));
    await page.waitForFunction(()=>__football.G.phase==='aim_angle');
    assert.equal(await page.evaluate(()=>__football.G.qSeq),1);
    await page.tap('#fbFieldWrap');
    assert.equal(await page.evaluate(()=>__football.G.phase),'aim_dist');
    await page.tap('#fbFieldWrap');
    await page.waitForFunction(()=>__football.G.phase!=='flying');
    await page.reload();
    const data=await page.evaluate(()=>Arcade.Store.active().games.football);
    assert.equal(data.throws,1);
    assert.deepEqual(await page.evaluate(()=>{
      const p=Arcade.Store.active(), rows=Arcade.PracticeEvidence.history(p);
      return [rows.length,rows[0].help,p.learn.rate.reading.n,p.learn.rate.reading.independent.digraph||0];
    }),[1,true,1,0]);
    assert.deepEqual(data.recent,[1]);
    assert.deepEqual(errors,[]);
    console.log('Picnic Pass read-aloud, mute, keyboard, single credit, touch and reload passed');
  } finally {await browser.close();}
})();
