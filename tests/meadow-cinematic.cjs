const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const tap=s=>page.locator(s).first().tap();
  await page.goto(process.env.TEST_URL);
  await tap('#bootPlay');
  await page.fill('#nkName','Trial');
  await tap('text=Bloop');
  await tap('#nkAge button[aria-label="Age 5"]');
  await tap('#nkGo');
  assert.notEqual(await page.evaluate(()=>Arcade.Store.settings.placement),false);
  await tap('#modeStory');
  await page.waitForURL('**/games/munch/**');
  await page.waitForSelector('#sbkSkip',{state:'attached'});
  await tap('#sbkSkip');
  await page.waitForSelector('.s2-place');
  // Exercise the real first encounter without marking earlier levels complete.
  const encounter=()=>page.evaluate(()=>{
    const A=Arcade;
    A.StoryMap2.encounter(A.Store.active(),A.Story2.LEVELS[0].at(-1));
  });
  const hidden=value=>page.evaluate(value=>{
    Object.defineProperty(document,'hidden',{configurable:true,value});
    document.dispatchEvent(new Event('visibilitychange'));
  },value);
  const phase=()=>page.getAttribute('.mc-stage','data-beat');
  const plays=()=>page.evaluate(()=>window.rescueCalls);
  await page.evaluate(()=>{
    const A=Arcade;
    A.StoryMap2.close();
    A.Store.active().talk='full';
    window.rescueCalls=0;
    const say=A.Voice.say;
    A.Voice.say=function(parts,opts){
      if(parts[0]?.id==='meadow_rescue') window.rescueCalls++;
      return say.call(this,parts,opts);
    };
  });
  await encounter();
  await page.waitForSelector('[data-beat="scatter"]');
  await hidden(true);
  const beat=await phase();
  await page.waitForTimeout(4200);
  assert.equal(await phase(),beat);
  assert.equal(await plays(),0);
  await hidden(false);
  await page.waitForSelector('[data-beat="ready"]');
  assert.equal(await plays(),1);
  await hidden(true);
  await page.waitForTimeout(150);
  await hidden(false);
  assert.equal(await plays(),2);
  const anchors=require('../art/story/worlds/meadow/faceoff_meadow_anchors.json');
  for(const [width,height] of [[1180,820],[820,1180],[390,844],[320,568],[844,390],[667,375],[1440,900]]){
    await page.setViewportSize({width,height});
    const orientation=width>height?'landscape':'portrait';
    await page.waitForFunction(o=>{
      const board=document.querySelector('.mc-stage .s2-faceoff');
      const expected=o==='portrait' ? Math.min(innerWidth/400,innerHeight/720) : Math.min(innerWidth/1024,innerHeight/640);
      const scale=Number(document.documentElement.style.getPropertyValue('--stage-scale'));
      return Math.abs(scale-expected)<.001 && board?.dataset.orient===o && board.querySelector('.s2-faceoff-bg').naturalWidth;
    },orientation);
    const layout=await page.evaluate(()=>{
      const board=document.querySelector('.mc-stage .s2-faceoff');
      const hero=board.querySelector('.s2-faceoff-hero');
      const bg=board.querySelector('.s2-faceoff-bg');
      return {
        file:bg.src.split('/').pop(),size:[bg.naturalWidth,bg.naturalHeight],
        pose:hero.src, height:parseFloat(hero.style.height), feet:parseFloat(hero.style.top),
        buttons:[...document.querySelectorAll('.mc-cinematic button')].map(b=>{
          const r=b.getBoundingClientRect();
          return r.height>=44 && r.top>=0 && r.bottom<=innerHeight+1 && r.left>=0 && r.right<=innerWidth+1;
        })
      };
    });
    const a=anchors[orientation];
    assert.equal(layout.file,a.file);
    assert.deepEqual(layout.size,a.size);
    assert.match(layout.pose,/oops/);
    assert.equal(Math.round(layout.height*a.size[1]/100),a.hero.recommended_height);
    assert.equal(Math.round(layout.feet*a.size[1]/100),a.hero.ground_y);
    assert.deepEqual(layout.buttons,[true,true,true],width+'×'+height);
  }
  await tap('.mc-cinematic .s2-go');
  await page.waitForSelector('.mc-cinematic',{state:'detached'});
  await encounter();
  await page.keyboard.press('Escape');
  await page.waitForSelector('.mc-cinematic',{state:'detached'});
  assert.equal(await plays(),2);
  assert.deepEqual(errors,[]);
  console.log('Bramble normal motion, background resume, rotation, controls and skip passed');
 }finally{await browser.close()}
})();
