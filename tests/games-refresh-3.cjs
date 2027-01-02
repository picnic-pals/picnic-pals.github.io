/* Locked refresh for Chomp Champ (Picnic Plates) and Snack Racers (Orchard Picnic oval). */
const assert=require('node:assert/strict');
const fs=require('fs'),path=require('path'),crypto=require('crypto'),http=require('http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const assets=[];
let checked=0;
for(const game of ['munch','racers']){
 const doc=fs.readFileSync(path.join(__dirname,'fixtures','games-refresh-3',game,'LOCKED.md'),'utf8');
 let listed=0;
 for(const line of doc.split(/\r?\n/)){
  if(!line.startsWith('|'))continue;
  const cols=line.split('|').slice(1,-1).map(c=>c.trim().replace(/\x60/g,''));
  const sha=cols.find(c=>/^[a-f0-9]{64}$/.test(c));
  if(!sha)continue;
  listed++;
  const name=cols[0];
  let file=null;
  if(game==='munch'&&name.startsWith('layers/'))file='games/munch/art/plates/'+name.slice(7);
  if(game==='racers'&&fs.existsSync(path.join(root,'art/racers/v5',name)))file='art/racers/v5/'+name;
  if(!file)continue;
  assert(fs.existsSync(path.join(root,file)),file+' must exist');
  assert.equal(hash(fs.readFileSync(path.join(root,file))),sha,file+' must match LOCKED.md');
  assets.push({game,file,sha});checked++;
 }
 assert.equal(listed,game==='munch'?6:151,game+' locked manifest count');
}
assert.equal(assets.filter(a=>a.game==='munch').length,4);
const requiredRacers=['racers_A_boost','racers_A_crowd','racers_A_ground','racers_A_infield','racers_A_outer_scenery',
 'racers_A_question_panel','racers_A_road','racers_A_rotate','racers_A_start_finish'].map(n=>'art/racers/v5/'+n+'.png');
for(const n of requiredRacers)assert(assets.some(a=>a.file===n),n+' installed');
assert.equal(hash(fs.readFileSync(path.join(root,'games/munch/art/meadow-picnic-day.jpg'))),
 '0986f41e3998586fd1731d3092a61219442f4dd0b16857a81570e6893563de07','existing Chomp Champ play background');

const drivers='apple avocado banana blueberry broccoli carrot cheese cherries cookie corn cupcake donut grapes lemon mochi onigiri pancake peach peapod pear pineapple pizza popcorn potato pretzel pumpkin strawberry sushi taco tomato waffle watermelon'.split(' ');
assert.equal(drivers.length,32);
for(const d of drivers){
 const file='art/racers/v5/drivers/racers_driver_'+d+'_top.png';
 assert(fs.existsSync(path.join(root,file)),file+' must exist');
 assert(assets.some(a=>a.file===file),file+' matches locked art');
}

function startServer(){
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg',
  '.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.wav':'audio/wav','.woff2':'font/woff2'};
 return new Promise(resolve=>{
  const server=http.createServer((req,res)=>{
   let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
   if(file.endsWith(path.sep))file=path.join(file,'index.html');
   if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
   fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);res.end();}
    else{res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);}
   });
  });
  server.listen(0,'127.0.0.1',()=>resolve(server));
 });
}

(async()=>{
 let server,browser;
 const failures=[];
 try{
  let base=process.env.TEST_URL;
  if(!base){server=await startServer();base='http://127.0.0.1:'+server.address().port+'/';}
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});

  async function open(opts={}){
   const width=opts.w||1280,height=opts.h||800;
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:!!opts.touch,isMobile:!!opts.touch,
    reducedMotion:opts.reduced?'reduce':'no-preference',serviceWorkers:'block'});
   const p=await ctx.newPage();p.errors=[];p.setDefaultTimeout(12000);
   p.on('pageerror',e=>p.errors.push(e.message));
   p.on('response',r=>{if(r.status()>=400)p.errors.push(r.status()+' '+r.url());});
   await p.addInitScript(()=>{
    window.__cuts=[];
    const original=window.setTimeout;
    window.setTimeout=function(fn,ms,...args){
     if(typeof fn==='function'&&fn.name==='v4EndCut')window.__cutDelay=ms;
     return original.call(this,fn,ms,...args);
    };
    let present=null;
    new MutationObserver(()=>{
     const cut=document.querySelector('.sr-v4-cut');
     if(cut&&!present){
      present={start:performance.now(),kind:cut.className};
     }else if(!cut&&present){
      present.end=performance.now();window.__cuts.push(present);present=null;
     }
    }).observe(document,{childList:true,subtree:true});
   });
   await p.goto(base+'index.html');
   await p.evaluate(()=>{
    localStorage.clear();const S=Arcade.Store,p=S.add('Tester','blueberry');
    p.age=7;p.timerPace='relaxed';Arcade.Curriculum.ensure(p);Arcade.Curriculum.place(p,'add20');
    S.setActive(p.id);S.settings.muteAll=true;S.settings.sound=false;S.save();
   });
   return p;
  }
  async function run(label,fn,opts){
   let p;
   try{p=await open(opts);await fn(p);assert.deepEqual(p.errors,[],label+' page errors');console.log(label+': passed');}
   catch(e){failures.push(label+': '+e.stack);console.error(label+': FAILED',e);}
   finally{if(p)await p.context().close();}
  }
  const bg=(p,sel)=>p.locator(sel).first().evaluate(e=>getComputedStyle(e).backgroundImage);
  const decode=p=>p.evaluate(async()=>{
   const imgs=[...document.querySelectorAll('.sr-oval img')];
   await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));
   return imgs.filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'));
  });

  async function munch(){
   const p=arguments[0];
   await p.goto(base+'games/munch/index.html');
   await p.waitForSelector('#menu.on');
   for(const sel of ['body','.stage-frame'])assert((await bg(p,sel)).includes('munch_A_menu_sunny_picnic.jpg'),sel+' menu background');
   assert.equal(await bg(p,'#menu'),'none');
   await p.goto(base+'games/munch/index.html?mode=free');
   await p.waitForFunction(()=>window.__munch&&__munch.G.active&&document.querySelector('#board .cell'));
   await p.waitForFunction(()=>[...document.querySelectorAll('.m2-bg.on')].some(e=>getComputedStyle(e).backgroundImage.includes('meadow-picnic')));
   const cells=await p.evaluate(()=>[...document.querySelectorAll('#board>.cell')].map((c,i)=>{
    const s=getComputedStyle(c);return {i,here:c.classList.contains('here'),bg:s.backgroundImage,size:s.backgroundSize};
   }));
   for(const c of cells){
    const want=c.here?'yellow_selected':c.i%2===0?'blue':'pink';
    assert(c.bg.includes('munch_A_plate_'+want+'.png'),'cell '+c.i+' '+want+': '+c.bg);
    assert.equal(c.size,'100% 100%');
   }
   const vp=p.viewportSize();
   const play=await bg(p,'.m2-bg.on');
   assert(play.includes(vp.width>vp.height?'meadow-picnic-day.jpg':'meadow-picnic-day-portrait.jpg'),play);
   assert(!(await bg(p,'.stage-frame')).includes('munch_A_menu_sunny_picnic.jpg'),'menu background does not remain in play');

   const states=await p.evaluate(async()=>{
    const m=__munch;m.noBonus=true;m.B.cell=-1;m.B.used=true;m.B.shown=true;
    const out={};
    for(const ok of [true,false]){
     const idx=m.G.cells.findIndex(c=>!c.eaten&&!!c.ok===ok&&!c.tried&&!c.neutral);
     assertIndex(idx);m.goTo(0,idx);m.munch(0);
     await new Promise(r=>setTimeout(r,700));
     const c=document.querySelectorAll('#board>.cell')[idx],s=getComputedStyle(c);
     out[ok?'correct':'wrong']={cls:c.className,bg:s.background,border:s.borderStyle};
    }
    function assertIndex(i){if(i<0)throw new Error('no matching tile');}
    return out;
   });
   assert(states.correct.cls.includes('eaten'),JSON.stringify(states));
   assert(states.wrong.cls.includes('tried'),JSON.stringify(states));
   assert.notEqual(states.correct.bg,states.wrong.bg,'correct and wrong tiles remain distinct');

   documentNight: {
    await p.locator('#m2Toggle').click();
    await p.waitForFunction(()=>document.body.classList.contains('m2-night'));
    assert((await p.locator('#board>.cell:not(.here):not(.own):not(.tried):not(.eaten)').first().evaluate(e=>getComputedStyle(e).backgroundImage)).includes('munch_A_plate_'),'night uses plates');
   }

   await p.evaluate(()=>{
    const A=Arcade,pl=A.Store.active();
    A.StoryMap2.encounter(pl,A.Story2.LEVELS[0].at(-1));
   });
   const face=p.locator('.s2-faceoff');
   await face.waitFor();
   await p.waitForFunction(()=>[...document.querySelectorAll('.s2-faceoff img')].every(i=>i.complete&&i.naturalWidth>0));
   assert(await face.isVisible(),'Story boss faceoff remains visible');
  }

  async function startRacers(p,query=''){
   await p.goto(base+'games/racers/index.html'+query);
   await p.waitForFunction(()=>window.__racers&&__racers.G&&document.querySelector('#srTrack'));
  }
  async function answer(p,ok){
   await p.waitForFunction(()=>__racers.G.phase==='question'&&document.querySelector('.sr-choice'));
   const idx=await p.evaluate(ok=>{
    const q=Arcade.Racers.current(__racers.G);
    return ok?q.answer:q.choices.findIndex((c,i)=>i!==q.answer);
   },ok);
   await p.locator('.sr-choice').nth(idx).click();
  }

  const jobs=[];
  jobs.push(()=>run('Chomp Champ desktop',munch));
  jobs.push(()=>run('Chomp Champ phone portrait',munch,{w:390,h:844,touch:true}));

  for(const reduced of [false,true])jobs.push(()=>run('Snack Racers '+(reduced?'reduced motion':'default oval'),async p=>{
   await startRacers(p);
   assert.equal(await p.locator('.sr-oval').count(),1,'oval is default without query flag');
   assert.equal(await p.locator('#srV5Rotate').count(),0);
   assert((await p.locator('.sr-ov-player .sr-ov-driver').getAttribute('src')).includes('art/racers/v5/drivers/racers_driver_blueberry_top.png'));
   assert.deepEqual(await decode(p),[]);

   let prev=await p.locator('.sr-ov-player').getAttribute('data-progress');
   for(const ok of [true,false]){
    await p.evaluate(()=>{window.__cuts=[];});
    await answer(p,ok);
    await p.waitForSelector('.sr-v4-cut');
    const expected=reduced?1200:2100;
    assert.equal(await p.evaluate(()=>window.__cutDelay),expected,'cutaway timer');
    const kind=await p.locator('.sr-v4-cut').getAttribute('class');
    assert(kind.includes(ok?'sr-v4-cut-player':'sr-v4-cut-computer'),kind);
    assert.equal(await p.locator('.sr-v4-cut button').count(),0,'no skip button');
    await p.mouse.click(640,250);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.sr-v4-cut').count(),1,'click and Escape do not skip cutaway');
    await p.waitForSelector('.sr-v4-cut',{state:'detached'});
    const cuts=await p.evaluate(()=>window.__cuts);
    assert.equal(cuts.length,1);
    const elapsed=cuts[0].end-cuts[0].start;
    assert(elapsed>=expected-250&&elapsed<=expected+1500,'cutaway lasted '+Math.round(elapsed)+' ms, expected '+expected);
    await p.waitForFunction(()=>__racers.G.phase==='question');
    await p.waitForTimeout(750);
   }
   const positions=await p.evaluate(()=>{
    const K=Arcade.Racers,G=__racers.G;
    return [...document.querySelectorAll('.sr-ov-kart')].map(e=>({
     lane:e.dataset.lane,progress:+e.dataset.progress,
     expected:(e.dataset.lane==='me'?G.playerDist:G.oppDist)/K.TRACK_LEN,
     angle:e.style.getPropertyValue('--ov-angle')
    }));
   });
   for(const pos of positions){
    assert(Math.abs(pos.progress-pos.expected)<.001,JSON.stringify(pos));
    assert(pos.progress>0&&pos.angle.includes('deg'));
   }
   assert(+prev===0,'race starts at the beginning of the oval');

   if(!reduced){
    // Every friend can drive; unknown garage parts use the documented fallbacks without saving them.
    const friends=await p.evaluate(async drivers=>{
     const bad=[];
     for(const d of drivers){
      __racers.G.friend=d;__racers.renderRace();
      const img=document.querySelector('.sr-ov-opponent .sr-ov-driver');
      try{await img.decode();}catch(e){bad.push(d+' decode');}
      if(!img.src.includes('/drivers/racers_driver_'+d+'_top.png'))bad.push(d+' source');
     }
     return bad;
    },drivers);
    assert.deepEqual(friends,[]);

    await p.evaluate(()=>{
     const K=Arcade.Racers,f=__racers.family,g=K.garageOf(f);
     const chosen={body:'cupcake_v1',wheels:'orange_v1',spoiler:'broccoli_v1',paint:'berry',sticker:'star'};
     for(const [kind,id] of Object.entries(chosen)){
      if(!g.owned[kind])g.owned[kind]=[];
      if(!g.owned[kind].includes(id))g.owned[kind].push(id);
      g.car[kind]=id;
     }
     Arcade.Store.save();
    });
    await p.reload();
    await p.waitForSelector('.sr-ov-player');
    const saved=await p.evaluate(()=>({
     car:Arcade.Racers.garageOf(__racers.family).car,
     imgs:[...document.querySelectorAll('.sr-ov-player .sr-ov-body img')].map(i=>i.getAttribute('src').split('/').pop())
    }));
    assert.deepEqual(saved.imgs,['wheels_orange_v1.png','body_cupcake_v1.png','spoiler_broccoli_v1.png']);
    assert.equal(saved.car.paint,'berry');assert.equal(saved.car.sticker,'star');

    const fallback=await p.evaluate(()=>{
     const g=Arcade.Racers.garageOf(__racers.family),car=g.car;
     const old=Object.assign({},car);
     // Render unknown ids directly; garageOf leaves unknown ids unchanged.
     car.body='unknown_body';car.wheels='unknown_wheels';car.spoiler='unknown_spoiler';
     __racers.renderRace();
     const me=[...document.querySelectorAll('.sr-ov-player .sr-ov-body img')].map(i=>i.getAttribute('src').split('/').pop());
     Object.assign(car,old);
     __racers.G.mode='boss';
     const opp=__racers.G.mode;
     __racers.renderRace();
     __racers.G.mode='friend';__racers.renderRace();
     return {me,opp};
    });
    assert.deepEqual(fallback.me,['wheels_donut_v1.png','body_banana_v1.png','spoiler_pretzel_v1.png']);

    for(const q of ['?v4=A','?v4=off','?v3=B']){
     await startRacers(p,q);
     assert.equal(await p.locator('.sr-oval').count(),1,'legacy flag harmless '+q);
     assert((await p.locator('.sr-ov-ground').getAttribute('src')).includes('art/racers/v5/'));
    }
   }
  },{reduced}));

  // KG-95: Snack Racers is sideways-only on phones; iPad and desktop play upright too.
  jobs.push(()=>run('Snack Racers rotation phone',async p=>{
   const [w,h]=[390,844];
   async function resumeRace(){
    await p.setViewportSize({width:h,height:w});
    // The oval stays mounted while paused. Wait for the actual unblock on this turn.
    await p.waitForFunction(()=>innerWidth>innerHeight && !Arcade.Orient.blocked() && !document.getElementById('srV5Rotate'),null,{timeout:1500});
    await p.waitForSelector('.sr-oval');
   }
   await startRacers(p);
   await p.locator('#srV5Rotate').waitFor({state:'visible'});
   await p.waitForFunction(()=>{const i=document.querySelector('#srV5Rotate img');return i&&i.complete&&i.naturalWidth>0;});
   const overlay=await p.locator('#srV5Rotate').evaluate(e=>{
    const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,text:e.textContent,src:e.querySelector('img').src};
   });
   assert.deepEqual([overlay.x,overlay.y,overlay.w,overlay.h],[0,0,w,h]);
   assert.equal(overlay.text,'');assert(overlay.src.includes('racers_A_rotate.png'));
   assert(!(await p.locator('#orientTurn').count())||!(await p.locator('#orientTurn').isVisible()));
   assert.equal(await p.evaluate(()=>Arcade.Orient.blocked()),true,'phone upright is blocked');
   await p.evaluate(()=>__racers.pickChoice(Arcade.Racers.current(__racers.G).answer));
   assert.equal(await p.evaluate(()=>__racers.G.answers.length),0,'upright screen does not record answers');

   await resumeRace();
   assert.equal(await p.locator('#srV5Rotate').count(),0,'rotate screen hides in landscape');
   await p.locator('.sr-choice').first().waitFor({state:'visible'});
   await p.setViewportSize({width:w,height:h});
   await p.locator('#srV5Rotate').waitFor({state:'visible'});
   await resumeRace();
   assert.equal(await p.evaluate(()=>__racers.G.answers.length),0);
   await answer(p,true);
   await p.waitForFunction(()=>__racers.G.answers.length===1,null,{timeout:1500});
  },{w:390,h:844,touch:true}));

  for(const [name,w,h,touch] of [['iPad',820,1180,true],['iPad mini',768,1024,true],['iPad Pro',1024,1366,true],['desktop',800,1280,false]])
  jobs.push(()=>run('Snack Racers upright plays on '+name,async p=>{
   await startRacers(p);
   await p.waitForTimeout(400);
   assert.equal(await p.locator('#srV5Rotate').count(),0,name+' portrait has no rotate screen');
   assert(!(await p.locator('#orientTurn').count())||!(await p.locator('#orientTurn').isVisible()),name+' portrait has no shared turn screen');
   assert.equal(await p.evaluate(()=>Arcade.Orient.blocked()),false);
   await p.locator('.sr-choice').first().waitFor({state:'visible'});
   const idx=await p.evaluate(()=>Arcade.Racers.current(__racers.G).answer);
   const c=p.locator('.sr-choice').nth(idx);
   if(touch)await c.tap();else await c.click();
   await p.waitForFunction(()=>__racers.G.answers.length===1,null,{timeout:3000});
   assert.equal(await p.evaluate(()=>__racers.G.answers[0].correct),true,name+' portrait answer counts');
   await p.setViewportSize({width:h,height:w});
   await p.waitForTimeout(400);
   assert.equal(await p.locator('#srV5Rotate').count(),0);
   assert.equal(await p.evaluate(()=>Arcade.Orient.blocked()),false);
  },{w,h,touch}));

  // KG-95: turning an upright phone fully pauses the race (1P and 2P, touch and keyboard).
  async function turnUpright(p,w,h){await p.setViewportSize({width:w,height:h});await p.locator('#srV5Rotate').waitFor({state:'visible'});await p.waitForFunction(()=>Arcade.Orient.blocked());}
  async function turnSideways(p,w,h){await p.setViewportSize({width:h,height:w});await p.waitForFunction(()=>!Arcade.Orient.blocked());await p.waitForFunction(()=>!document.querySelector('#srV5Rotate'));}
  async function twoAnswers(p){return p.evaluate(()=>__racers.G.sides.map(s=>s.answers.length));}

  for(const mode of ['1P','2P']){
   jobs.push(()=>run('Snack Racers pause mid-question '+mode,async p=>{
    const [w,h]=[390,844];
    if(mode==='1P'){await p.goto(base+'games/racers/index.html');}
    else{
     await p.goto(base+'games/racers/index.html?mode=two');
     await p.locator('[data-p2="guest-medium"]').click();
     await p.waitForTimeout(200);
     if(!(await p.evaluate(()=>__racers.G&&__racers.G.mode==='two'))){const picnic=p.locator('[data-track="picnic"]');if(await picnic.count())await picnic.first().click();}
     await p.waitForFunction(()=>__racers.G&&__racers.G.mode==='two');
    }
    await p.setViewportSize({width:h,height:w});
    await p.waitForFunction(()=>!Arcade.Orient.blocked());
    const sel=who=>mode==='1P'?'.sr-choice':'.sr-choice[data-who="'+who+'"]';
    await p.locator(sel(0)).first().waitFor({state:'visible'});
    await p.waitForTimeout(600);
    const snap=()=>p.evaluate(()=>{const G=__racers.G;return JSON.stringify(G.mode==='two'?G.sides.map(s=>[s.i,s.phase,s.answers.length,s.dist]):[G.i,G.phase,G.answers.length,G.playerDist,G.oppDist]);});
    const before=await snap();
    await turnUpright(p,w,h);
    await p.waitForTimeout(3500);
    assert.equal(await snap(),before,'nothing advances while the phone is upright');
    assert.equal(await p.evaluate(()=>document.documentElement.classList.contains('orient-hold')),true,'animations held');
    // touch and keyboard on the answers underneath are ignored
    const players=mode==='1P'?[0]:[0,1];
    for(const who of players){
     const idx=await p.evaluate(who=>Arcade.Racers.current(__racers.G,who).answer,who);
     const c=p.locator(sel(who)).nth(idx);
     await c.dispatchEvent('pointerdown',{pointerType:'touch'});
     await c.dispatchEvent('click');
     await c.evaluate(e=>e.focus());
     await p.keyboard.press('Enter');
     await p.keyboard.press('Space');
     await p.evaluate(({s,i})=>{const el=document.querySelectorAll(s)[i];el&&el.click();},{s:sel(who),i:idx});
    }
    if(mode==='1P')await p.evaluate(()=>{const q=Arcade.Racers.current(__racers.G);__racers.pickChoice(q.answer);});
    else for(const who of [0,1])await p.evaluate(who=>__racers.pickTwoChoice(who,Arcade.Racers.current(__racers.G,who).answer),who);
    await p.waitForTimeout(300);
    assert.equal(await snap(),before,'touch and keyboard answers are ignored while upright');
    await turnSideways(p,w,h);
    await p.waitForTimeout(300);
    assert.equal(await snap(),before,'resume keeps the same question');
    // answer after resume: counts once, and the time spent upright is not answer time
    for(const who of players){
     const idx=await p.evaluate(who=>Arcade.Racers.current(__racers.G,who).answer,who);
     const c=p.locator(sel(who)).nth(idx);
     // answer once, then touch the same spot again right away (in the page, no waiting): must not count twice
     await p.evaluate(({s,i,touch})=>{const el=document.querySelectorAll(s)[i];if(touch)el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));else el.click();},{s:sel(who),i:idx,touch:mode==='2P'});
     await p.evaluate(({s,i})=>{const el=document.querySelectorAll(s)[i];if(el){el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));el.click();}},{s:sel(who),i:idx});
    }
    await p.waitForTimeout(250);
    if(mode==='1P'){
     const a=await p.evaluate(()=>__racers.G.answers.map(x=>({correct:x.correct,ms:x.ms})));
     assert.equal(a.length,1,'one answer recorded');assert.equal(a[0].correct,true);
     assert(a[0].ms<3500,'rotated time not counted as answer time: '+a[0].ms);
    }else{
     const a=await p.evaluate(()=>__racers.G.sides.map(s=>s.answers.map(x=>({correct:x.correct,ms:x.ms}))));
     for(const s of a){assert.equal(s.length,1,'one answer per player');assert.equal(s[0].correct,true);assert(s[0].ms<3500,'rotated time not counted: '+s[0].ms);}
    }
   },{w:844,h:390,touch:true}));

   if(mode==='1P')jobs.push(()=>run('Snack Racers pause mid-cutaway 1P',async p=>{
    const [w,h]=[390,844];
    await p.goto(base+'games/racers/index.html');
    await p.setViewportSize({width:h,height:w});
    await p.waitForFunction(()=>!Arcade.Orient.blocked());
    await p.waitForFunction(()=>__racers.G.phase==='question'&&document.querySelector('.sr-choice'));
    const i0=await p.evaluate(()=>__racers.G.i);
    let idx=await p.evaluate(()=>Arcade.Racers.current(__racers.G).answer);
    await p.locator('.sr-choice').nth(idx).tap();
    await p.waitForSelector('.sr-v4-cut');
    await p.waitForTimeout(500);
    await turnUpright(p,w,h);
    const prog=()=>p.evaluate(()=>[...document.querySelectorAll('.sr-ov-kart')].map(e=>e.getAttribute('data-progress')+'@'+getComputedStyle(e).left).join('|'));
    const anim=()=>p.evaluate(()=>{const c=document.querySelector('.sr-v4-cut');if(!c)return 'missing';const a=c.getAnimations({subtree:true}).filter(x=>x.animationName!=='sr-v4-cut-in');return a.length?a.map(x=>x.playState+':'+Math.round(x.currentTime)).join(','):'none';});
    const cutAnimBefore=await anim();
    assert(cutAnimBefore!=='missing'&&cutAnimBefore.split(',').every(x=>x.startsWith('paused')),'cutaway animation paused: '+cutAnimBefore);
    const cutBefore=await prog();
    await p.waitForTimeout(4000);
    assert.equal(await p.locator('.sr-v4-cut').count(),1,'cutaway still showing after 4 s upright');
    assert.equal(await p.evaluate(()=>__racers.G.i),i0+1);
    assert.equal(await p.evaluate(()=>__racers.G.answers.length),1);
    assert.equal(await prog(),cutBefore,'karts do not move while upright');
    idx=await p.evaluate(()=>{const q=Arcade.Racers.current(__racers.G);return q?q.answer:0;});
    await p.evaluate(i=>__racers.pickChoice(i),idx);
    assert.equal(await p.evaluate(()=>__racers.G.answers.length),1,'no answer during cutaway while upright');
    await turnSideways(p,w,h);
    const cutAnimAfter=await anim();
    const t0=cutAnimBefore.split(',').map(x=>+x.split(':')[1]),t1=cutAnimAfter.split(',').map(x=>+x.split(':')[1]);
    assert(t1.every((t,i)=>Math.abs(t-t0[i])<400),'cutaway resumes where it stopped: '+cutAnimBefore+' -> '+cutAnimAfter);
    await p.waitForSelector('.sr-v4-cut',{state:'detached',timeout:4000});
    await p.waitForFunction(i=>__racers.G.phase==='question'&&__racers.G.i===i,i0+1,{timeout:6000});
    await p.waitForTimeout(500);
    assert.equal(await p.evaluate(()=>__racers.G.answers.length),1,'no double credit after resume');
    idx=await p.evaluate(()=>Arcade.Racers.current(__racers.G).answer);
    await p.locator('.sr-choice').nth(idx).tap();
    await p.waitForFunction(()=>__racers.G.answers.length===2);
   },{w:844,h:390,touch:true}));

   if(mode==='2P')jobs.push(()=>run('Snack Racers pause mid-drive 2P',async p=>{
    const [w,h]=[390,844];
    await p.goto(base+'games/racers/index.html?mode=two');
    await p.locator('[data-p2="guest-medium"]').click();
    await p.waitForTimeout(200);
    if(!(await p.evaluate(()=>__racers.G&&__racers.G.mode==='two'))){const picnic=p.locator('[data-track="picnic"]');if(await picnic.count())await picnic.first().click();}
    await p.waitForFunction(()=>__racers.G&&__racers.G.mode==='two');
    await p.setViewportSize({width:h,height:w});
    await p.waitForFunction(()=>!Arcade.Orient.blocked());
    await p.locator('.sr-choice[data-who="0"]').first().waitFor({state:'visible'});
    let idx=await p.evaluate(()=>Arcade.Racers.current(__racers.G,0).answer);
    await p.locator('.sr-choice[data-who="0"]').nth(idx).tap();
    await p.waitForFunction(()=>__racers.G.sides[0].answers.length===1);
    await turnUpright(p,w,h);
    await p.waitForTimeout(3000);
    const ph=await p.evaluate(()=>__racers.G.sides.map(s=>[s.phase,s.i,s.answers.length]));
    assert.deepEqual(await twoAnswers(p),[1,0]);
    assert.equal(ph[0][0],'drive','player 1 stays in the drive phase while upright: '+JSON.stringify(ph));
    await turnSideways(p,w,h);
    await p.waitForFunction(()=>__racers.G.sides[0].phase==='question',null,{timeout:3000});
    assert.deepEqual(await twoAnswers(p),[1,0]);
    idx=await p.evaluate(()=>Arcade.Racers.current(__racers.G,0).answer);
    await p.locator('.sr-choice[data-who="0"]').nth(idx).tap();
    await p.waitForFunction(()=>__racers.G.sides[0].answers.length===2);
   },{w:844,h:390,touch:true}));
  }

  // KG-95: one-player portrait on iPad and desktop shows the whole question picture (dice, ten-frames, double ten-frames).
  async function picClip(p){return p.evaluate(()=>{
   const pics=document.querySelector('.sr-race .sr-qcard .sr-pics');if(!pics)return null;
   const pr=pics.getBoundingClientRect();let top=1e9,bot=-1e9,left=1e9,right=-1e9,n=0;
   pics.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return;n++;top=Math.min(top,r.top);bot=Math.max(bot,r.bottom);left=Math.min(left,r.left);right=Math.max(right,r.right);});
   const cs=getComputedStyle(pics);
   const card=pics.closest('.sr-qcard').getBoundingClientRect();
   const ch=[...document.querySelectorAll('.sr-race .sr-qcard .sr-choice')].map(e=>e.getBoundingClientRect());
   const sp=document.querySelector('#srCardSpeak');const sr=sp&&sp.getBoundingClientRect();
   const frames=[...pics.querySelectorAll('.cv-set')].map(s=>(s.querySelector('.cv-dice')?'dice':'frame')+(s.dataset.frames||'')).join('+');
   return {n,frames,text:(Arcade.Racers.current(__racers.G)||{}).text||'',
    top:+(pr.top-top).toFixed(1),bot:+(bot-pr.bottom).toFixed(1),left:+(pr.left-left).toFixed(1),right:+(right-pr.right).toFixed(1),
    scrollClip:pics.scrollHeight>pics.clientHeight+1&&cs.overflowY!=='visible',
    answersFit:ch.length>0&&ch.every(r=>r.top>=card.top-1&&r.bottom<=card.bottom+1&&r.bottom<=innerHeight+1&&r.height>=44),
    speakerFit:!!sr&&sr.width>0&&sr.top>=0&&sr.bottom<=innerHeight&&sr.right<=innerWidth};
  });}
  for(const [name,w,h,touch] of [['iPad',820,1180,true],['iPad mini',768,1024,true],['iPad Pro',1024,1366,true],['desktop',800,1280,false]])
  jobs.push(()=>run('Snack Racers portrait 1P pictures fully shown on '+name,async p=>{
   await startRacers(p);
   const kinds=new Set();let checked=0;
   // Exercise each picture size on every device, independent of the random race deck.
   await p.waitForFunction(()=>__racers.G.phase==='question'&&document.querySelector('.sr-choice'));
   for(const [a,b] of [[3,2],[9,4],[10,8],[14,5],[19,10]]){
    await p.evaluate(([a,b])=>{
     const g=__racers.G;
     g.items[g.i]={kind:'sub',a,b,text:a+' − '+b+' = ?',answer:1,
      choices:[a-b-1,a-b,a-b+1].map(n=>({label:String(n),value:n}))};
     __racers.renderRace();
    },[a,b]);
    await p.waitForTimeout(250);
    const m=await picClip(p);
    if(m&&m.n){
     checked++;kinds.add(m.frames);
     assert(m.top<=1&&m.bot<=1&&m.left<=1&&m.right<=1,name+' '+m.text+' ('+m.frames+'): picture clipped by its box '+JSON.stringify([m.top,m.bot,m.left,m.right]));
     assert(!m.scrollClip,name+' '+m.text+': picture box scrolls/crops its content');
     assert(m.answersFit,name+' '+m.text+': answers fit inside the card and screen');
     assert(m.speakerFit,name+' '+m.text+': speaker fits on screen');
    }
   }
   assert.equal(checked,5,name+' rendered all picture sizes');
   assert([...kinds].some(x=>x.includes('frame2')),name+' saw a double ten-frame');
   assert([...kinds].some(x=>x.includes('dice')),name+' saw a dice picture: '+[...kinds].join(' '));
   console.log('  '+name+' portrait pictures checked '+checked+' questions: '+[...kinds].join(' '));
  },{w,h,touch}));

  jobs.push(()=>run('Snack Racers two-player fallback',async p=>{
   await p.goto(base+'games/racers/index.html?mode=two');
   await p.locator('[data-p2="guest-medium"]').click();
   await p.waitForTimeout(200);
   if(!(await p.evaluate(()=>__racers.G&&__racers.G.mode==='two'))){
    const picnic=p.locator('[data-track="picnic"]');
    if(await picnic.count())await picnic.first().click();
   }
   await p.waitForFunction(()=>__racers.G&&__racers.G.mode==='two');
   await p.waitForSelector('.sr-two #srTrack');
   assert.equal(await p.locator('.sr-oval').count(),0);
   assert.equal(await p.locator('.sr-two .sr-lane').count(),2,'two-player uses the previous race view');
   for(const who of [0,1]){
    const idx=await p.evaluate(who=>Arcade.Racers.current(__racers.G,who).answer,who);
    await p.locator('.sr-choice[data-who="'+who+'"][data-i="'+idx+'"]').click();
   }
   await p.waitForFunction(()=>__racers.G.sides.every(s=>s.answers.length===1));
   assert.equal(await p.locator('.sr-v4-cut').count(),0);
  }));

  const queue=jobs.slice();
  await Promise.all(Array.from({length:3},async()=>{while(queue.length)await queue.shift()();}));
  assert.deepEqual(failures,[],failures.join('\n'));
  console.log('Games refresh 3: '+checked+' locked files and all game checks passed');
 }finally{
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
