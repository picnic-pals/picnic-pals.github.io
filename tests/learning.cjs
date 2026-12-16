// Serve the repo on port 8031, then run node tests/learning.cjs with Playwright installed.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');

async function run() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    const page = await browser.newPage({timezoneId:'UTC'});
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:8031/');
    const results = await page.evaluate(() => {
      const {Ladder:L, Store, Curriculum:C, Coach} = window.Arcade;
      const checks = {};
      let day = 0;
      Coach.now = () => Date.UTC(2026,0,1+day,12);
      function learner() {
        const p = Store.blank('Test', 'mochi');
        p.age = 6;
        Store.startByAge(p);
        if (!L.on(p)) throw Error('Expected adaptive learning');
        return p;
      }
      function simulate(pattern, ms=3000, subject='math') {
        const p = learner(), state = L.state(p,subject), start = state.th;
        let guided = 0;
        for (let i=0;i<80;i++) {
          const q = L.pick(p,subject,{mc:true});
          if (q.guided) guided++;
          C.recordAnswer(p,q.skill,pattern(i),{ms,choices:q.choices || 4,hint:q.hint,guided:q.guided});
        }
        if (!Number.isFinite(state.th) || !state.n) throw Error('Missing learning events');
        return {gain:state.th-start,guided,pending:Object.values(state.mast).filter(m=>!m.done).length};
      }
      const strong = simulate(()=>true), slow = simulate(()=>true,30000);
      checks.advanced = strong.gain > 0 && strong.pending > 0;
      checks.slowAccurate = slow.gain === strong.gain;
      checks.struggling = simulate(()=>false).guided > 0;
      checks.inconsistent = simulate(i=>i%2===0).gain < strong.gain;
      let seed = 7;
      checks.guessing = simulate(()=> (seed=seed*16807%2147483647) < 536870912).pending === 0;
      const mixed = learner(), math = L.state(mixed,'math'), reading = L.state(mixed,'reading');
      const before = reading.th;
      const initial = math.th;
      L.pick(mixed,"math",{mc:true});
      checks.noResponse = math.th === initial && math.n === 0;
      for(let i=0;i<12;i++) C.recordAnswer(mixed,'add10',true);
      checks.separateSubjects = reading.th === before && math.n === 12;
      const sid='add10';
      function practice(options, correct=true) {
        const p=learner(), s=L.state(p,'math');
        // A high subject rating should never suffice on its own for a new skill.
        s.th=L.topRung('math',sid).d+3;
        delete s.mast[sid];
        p.skills[sid].status='open';
        for(let i=0;i<L.CFG.mastMin;i++) C.recordAnswer(p,sid,correct,options);
        return p;
      }
      const pending=p=>L.state(p,'math').mast[sid];
      checks.hintsOnly = !pending(practice({hint:true}));
      checks.guidedOnly = !pending(practice({guided:true}));
      checks.errorsOnly = !pending(practice({},false));
      const supported = practice({hint:true});
      for(let i=1;i<L.CFG.mastMin;i++) C.recordAnswer(supported,sid,true);
      checks.partialEvidence = !pending(supported);
      C.recordAnswer(supported,sid,true);
      checks.independentRecovery = !!pending(supported);
      const legacy = practice({hint:true});
      delete L.state(legacy,'math').independent;
      C.recordAnswer(legacy,sid,true);
      checks.oldCounts = !pending(legacy);
      const saved=JSON.stringify(practice({}));
      const restore=()=>JSON.parse(saved);
      checks.saveRoundTrip = pending(restore())?.due === L.dayN()+1;
      function review(ok, hint=false) {
        const p=restore();
        C.recordAnswer(p,sid,ok,{review:true,hint});
        return pending(p);
      }
      checks.sameDay = !review(true).done;
      day++;
      const placed = restore();
      placed.skills[sid].status='mastered';
      placed.skills[sid].placed=true;
      C.recordAnswer(placed,sid,true,{guided:true,review:true});
      checks.placedWithHelp = placed.skills[sid].placed;
      checks.returning = !!review(true).done;
      checks.assistedReview = !review(true,true).done && review(true,true).due===L.dayN()+1;
      checks.forgotten = !review(false).done && review(false).due===L.dayN()+1;
      return checks;
    });
    console.table(results);
    assert.deepEqual(Object.keys(results).filter(k=>!results[k]),[]);
  } finally { await browser.close(); }
}
run().catch(err=>{console.error(err);process.exitCode=1;});
