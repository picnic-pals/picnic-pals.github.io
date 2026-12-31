const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try {
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.goto(process.env.TEST_URL || 'http://127.0.0.1:8000/');
    await p.fill('#nkName','Trial');
    await p.tap('text=Bloop');
    await p.tap('#nkAge button[aria-label="Age 6"]');
    await p.tap('#nkGo');
    await p.evaluate(()=>{
      Arcade.Store.active().age=7;
      Arcade.Store.settings.voice=false;
      Arcade.Store.save();
    });
    await p.tap('#modeFree');
    await p.tap('.tile.bubble');
    const ready=()=>p.waitForFunction(()=>window.__bubble?.G.phase==='play');
    const pace=()=>p.evaluate(()=>__bubble.pace());
    await ready();
    const median=await p.evaluate(()=>{
      const f=__bubble.paceMedian;
      return [f([]),f([4000]),f([5000,1000,2000]),f([5000,2000,6000,1000])];
    });
    assert.deepEqual(median,[null,4000,2000,3500]);

    // Count any additional voice subscriptions made on later clues.
    await p.evaluate(()=>{
      const on=Arcade.on;
      window.extraStarts=0;
      Arcade.on=function(event,fn){
        if(event==='voice:start')window.extraStarts++;
        return on(event,fn);
      };
      const b=__bubble;
      b.G.t.need=b.G.t.got+1;
      b.popGood();
    });
    await p.waitForFunction(()=>!__bubble.G.busy && __bubble.pace().gateAt>0);
    assert.equal(await p.evaluate(()=>window.extraStarts),0);
    await p.evaluate(()=>__bubble.paceSet(3,0));
    await p.reload();
    await ready();
    assert.equal((await pace()).speed,1.2);
    assert.equal((await pace()).extra,1);
    const profile=()=>p.evaluate(()=>JSON.stringify(__bubble.P()));
    const before=await profile();
    await p.keyboard.press('r');
    assert.equal((await pace()).hints,1);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForFunction(()=>__bubble.pace().off);
    assert.equal((await pace()).speed,1);
    assert.equal((await pace()).extra,0);
    assert.equal(await profile(),before);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.waitForFunction(()=>__bubble.pace().speed===1.2);
    await p.evaluate(()=>__bubble.G.storm.on=true);
    assert.equal((await pace()).speed,1);
    assert.equal((await pace()).max,10);
    await p.evaluate(()=>{Arcade.Store.active().age=2;Arcade.Store.save();});
    await p.reload();
    await ready();
    assert.equal((await pace()).speed,1);
    assert.equal((await pace()).off,true);
    assert.deepEqual(errors,[]);
    console.log('Bubble pace, live motion preference, voice subscription and save checks passed');
  } finally { await browser.close(); }
})();
