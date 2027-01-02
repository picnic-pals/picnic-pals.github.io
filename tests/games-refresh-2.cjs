/* Locked refresh for Food Fight, Pancake Stack Race and Spelling Basketball. */
const assert=require('node:assert/strict');
const fs=require('fs'),path=require('path'),crypto=require('crypto'),http=require('http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const dirs={foodfight:'food-fight',pancake:'pancake',hoops:'hoops'};
const assets=[];
for(const game of Object.keys(dirs)){
 const doc=fs.readFileSync(path.join(__dirname,'fixtures','games-refresh-2',game,'LOCKED.md'),'utf8');
 let count=0;
 for(const line of doc.split(/\r?\n/)){
  const m=line.match(/^\| \x60(layers\/([^\x60]+))\x60 \| [^|]+ \| \x60([a-f0-9]{64})\x60/);
  if(m){
   const file='art/'+dirs[game]+'/'+m[2];
   assert(fs.existsSync(path.join(root,file)),file+' must exist');
   assert.equal(hash(fs.readFileSync(path.join(root,file))),m[3],file+' must match LOCKED.md');
   assets.push({game,file,sha:m[3]});count++;
  }
  const mock=line.match(/^\| \x60([^\x60/]+_option_[^\x60]+)\.png\x60/);
  if(mock){
   const mh=line.match(/[a-f0-9]{64}/)[0];
   for(const name of fs.readdirSync(path.join(root,'art',dirs[game]))){
    const full=path.join(root,'art',dirs[game],name);
    if(fs.statSync(full).isFile())assert.notEqual(hash(fs.readFileSync(full)),mh,'flattened mockup must not be installed: '+name);
   }
  }
 }
 assert.equal(count,({foodfight:5,pancake:2,hoops:5})[game],game+' locked layer count');
}
for(const [file,sha] of [
 ['art/hoops/hoop.webp','c4630ee10dfab1243968fd0f78fe9e6010087732a07d02b5c1f1c16f31691f02'],
 ['art/hoops/banana/front_512.webp','0988562c9e01c07d7072a17e8cab78001301833bf1b09f9a3550d37e2d5a18f7'],
 ['assets/picnic/friends/strawberry/front_512.webp','88907ba4f77bac0cc292abfe6a65490a52ab87a79df41737e647a9eafd759bda']
]){
 assert.equal(hash(fs.readFileSync(path.join(root,file))),sha,file+' must match LOCKED.md');
}

const devices={
 phone:[390,844],ipad:[820,1180],'phone-landscape':[844,390],
 'ipad-landscape':[1180,820],desktop:[1280,800]
};
/* Rendered sizes on develop at a302906. */
const previous={"foodfight-desktop":{"answer":[[455,461.3],[455,461.3]]},"foodfight-ipad":{"answer":[[629.3,245.8],[629.3,245.8]]},"foodfight-phone":{"answer":[[374.4,146.3],[374.4,146.3]]},"foodfight-phone-landscape":{},"foodfight-ipad-landscape":{},"pancake-ipad-build":{"answer":[[101.6,101.6],[154.1,138.5]],"ready":[[472.6,98.3]]},"pancake-desktop-build":{"answer":[[77.5,77.5],[117.5,105.6]],"ready":[[262.5,70]]},"pancake-phone-build":{"answer":[[62,62],[91.7,82.4]],"ready":[[230,60]]},"pancake-ipad-hundreds":{"answer":[[98.3,98.3],[140.9,132],[121.5,112]],"ready":[[472.6,98.3]]},"pancake-desktop-hundreds":{"answer":[[75,75],[107.5,100.6],[92.7,85.4]],"ready":[[250,70]]},"pancake-phone-hundreds":{"answer":[[58.5,58.5],[83.9,78.5],[72.3,66.6]],"ready":[[230,60]]},"pancake-ipad-picture":{"answer":[[102.8,98.3],[98.3,98.3],[136.7,98.3]],"ready":[[472.6,98.3]]},"pancake-desktop-picture":{"answer":[[78.4,75],[75,75],[104.3,75]],"ready":[[250,70]]},"pancake-phone-picture":{"answer":[[61.2,58.5],[58.5,58.5],[81.4,58.5]],"ready":[[230,60]]},"pancake-ipad-landscape-build":{"answer":[[71.4,71.4],[108.3,97.4]],"ready":[[242,64.5]]},"pancake-ipad-count":{"answer":[[134.5,101.6]],"ready":[[472.6,98.3]]},"pancake-desktop-count":{"answer":[[102.6,77.5]],"ready":[[262.5,70]]},"pancake-phone-landscape-build":{"answer":[[62,62],[62,62]],"ready":[[128,60]]},"pancake-phone-count":{"answer":[[80,62]],"ready":[[230,60]]},"pancake-ipad-landscape-hundreds":{"answer":[[69.1,69.1],[99.1,92.8],[85.4,78.8]],"ready":[[230.5,64.5]]},"pancake-phone-landscape-hundreds":{"answer":[[36.6,36.6],[52.4,49.1],[45.2,41.6]],"ready":[[121.9,60]]},"pancake-ipad-landscape-picture":{"answer":[[72.3,69.1],[69.1,69.1],[96.1,69.1]],"ready":[[230.5,64.5]]},"pancake-phone-landscape-picture":{"answer":[[38.2,36.6],[36.6,36.6],[50.8,36.6]],"ready":[[121.9,60]]},"pancake-ipad-landscape-count":{"answer":[[94.5,71.4]],"ready":[[242,64.5]]},"pancake-phone-landscape-count":{"answer":[[62,62]],"ready":[[128,60]]},"hoops-ipad-can":{"slots":[[117.4,117.4],[117.4,117.4],[117.4,117.4]],"tiles":[[159,159],[159,159],[159,159],[159,159],[159,159],[159,159]]},"hoops-desktop-can":{"slots":[[96,96],[96,96],[96,96]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-ipad-hopped":{"slots":[[104,104],[104,104],[104,104],[104,104],[104,104],[104,104]],"tiles":[[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159]]},"hoops-ipad-landscape-can":{"slots":[[96,96],[96,96],[96,96]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-desktop-hopped":{"slots":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-phone-landscape-can":{"slots":[[76,76],[76,76],[76,76]],"tiles":[[93,93],[93,93],[93,93],[93,93],[93,93],[93,93]]},"hoops-phone-can":{"slots":[[64.4,64.4],[64.4,64.4],[64.4,64.4]],"tiles":[[80,80],[80,80],[80,80],[80,80],[80,80],[80,80]]},"hoops-ipad-basketball":{"slots":[[55,55],[55,55],[55,55],[55,55],[55,55],[55,55],[55,55],[55,55],[55,55],[55,55]],"tiles":[[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159],[159,159]]},"hoops-ipad-landscape-hopped":{"slots":[[93,93],[93,93],[93,93],[93,93],[93,93],[93,93]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-phone-landscape-hopped":{"slots":[[66,66],[66,66],[66,66],[66,66],[66,66],[66,66]],"tiles":[[62,62],[62,62],[62,62],[62,62],[62,62],[62,62],[62,62],[62,62],[62,62]]},"hoops-desktop-basketball":{"slots":[[56,56],[56,56],[56,56],[56,56],[56,56],[56,56],[56,56],[56,56],[56,56],[56,56]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-phone-hopped":{"slots":[[52,52],[52,52],[52,52],[52,52],[52,52],[52,52]],"tiles":[[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80]]},"hoops-ipad-landscape-basketball":{"slots":[[50,50],[50,50],[50,50],[50,50],[50,50],[50,50],[50,50],[50,50],[50,50],[50,50]],"tiles":[[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96],[96,96]]},"hoops-phone-landscape-basketball":{"slots":[[39,39],[39,39],[39,39],[39,39],[39,39],[39,39],[39,39],[39,39],[39,39],[39,39]],"tiles":[[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71],[71,71]]},"hoops-phone-basketball":{"slots":[[31,31],[31,31],[31,31],[31,31],[31,31],[31,31],[31,31],[31,31],[31,31],[31,31]],"tiles":[[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80],[80,80]]}};

function startServer() {
  const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png',
    '.jpg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.json':'application/json',
    '.mp3':'audio/mpeg', '.wav':'audio/wav', '.woff2':'font/woff2' };
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (file.endsWith(path.sep)) file = path.join(file, 'index.html');
      if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, (err, data) => {
        if (err) { res.writeHead(404); res.end(); }
        else { res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data); }
      });
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}


async function setWord(p,w,hint=false){
 await p.evaluate(({w,hint})=>{
  const {G,K}=__hoops,o=K.BY[w];
  if(!o)throw new Error('unknown word '+w);
  G.W={w:o.w,o,stage:o.stage,hint};
  const pair=!hint&&o.pair;
  G.W.shortLength=pair&&pair.length!==o.w.length?Math.min(pair.length,o.w.length):0;
  G.letters=K.tiles(o.w,null,o.stage,__hoops.P());
  G.box=Array(Math.max(o.w.length,pair?pair.length:0)).fill(null);
  G.used=G.letters.map(()=>false);G.sel=0;G.busy=false;G.view='spell';
  __hoops.render();
 },{w,hint});
 await p.waitForTimeout(250);
}

async function checkTargets(p,game,key,sels){
 const label=key;
 const data=await p.evaluate(sels=>{
  const out={};
  for(const [k,s] of Object.entries(sels))out[k]=[...document.querySelectorAll(s)].map(e=>{
   const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};
  });
  return out;
 },sels);
 const vp=p.viewportSize();
 for(const [kind,list] of Object.entries(data)){
  // fit-audit: iPad landscape now plays Food Fight (iPad keeps both orientations), but its saved baseline
  // is empty because that screen used to be the rotation card. With no saved sizes, only the viewport and overlap checks run.
  const base=previous[key][kind]||list.map(a=>[a.w,a.h]);
  assert.equal(list.length,base.length,label+' '+kind+' count');
  list.forEach((a,i)=>{
   assert(a.w+0.7>=base[i][0]&&a.h+0.7>=base[i][1],
    label+' '+kind+' '+i+' is '+a.w.toFixed(1)+'x'+a.h.toFixed(1)+', previously '+base[i].join('x'));
   assert(a.x>=-1&&a.y>=-1&&a.right<=vp.width+1&&a.bottom<=vp.height+1,label+' '+kind+' inside viewport');
   for(let j=i+1;j<list.length;j++){
    const b=list[j];
    assert(!(Math.min(a.right,b.right)-Math.max(a.x,b.x)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>1),
      label+' '+kind+' targets overlap');
   }
  });
 }
 return data;
}

(async()=>{
 let server,browser;
 const failures=[];
 try{
  server=await startServer();
  const base='http://127.0.0.1:'+server.address().port+'/';
  for(const a of assets){
   const res=await fetch(new URL(a.file,base));
   assert(res.ok,a.file+' served');
   assert.equal(hash(Buffer.from(await res.arrayBuffer())),a.sha,a.file+' served bytes');
  }
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const queue=[];
  for(const d of Object.keys(devices))for(const game of Object.keys(dirs))queue.push({d,game});
  async function run({d,game}){
   const [width,height]=devices[d],touch=d!=='desktop';
   const ctx=await browser.newContext({viewport:{width,height},screen:{width,height},hasTouch:touch,serviceWorkers:'block'});
   const p=await ctx.newPage(),errors=[],loaded=new Set();
   p.setDefaultTimeout(10000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('response',r=>{
    loaded.add(new URL(r.url()).pathname.slice(1));
    if(r.status()>=400)errors.push(r.status()+' '+r.url());
   });
   await p.addInitScript(({width,height})=>{
    try{if(screen.orientation)Object.defineProperty(screen.orientation,'type',{get:()=>width>height?'landscape-primary':'portrait-primary'});}catch(e){}
   },{width,height});
   const label=game+'-'+d;
   try{
    await p.goto(base);
    await p.evaluate(game=>{
     localStorage.clear();const S=Arcade.Store;
     const p=S.add(game==='foodfight'?'Player 1':'Sunny',game==='pancake'?'strawberry':'apple');
     p.age=6;p.talk='full';p.levels=p.levels||{};p.levels.math='1';
     S.setActive(p.id);S.save();
    },game);
    await p.goto(base+'games/'+game+'/index.html');
    await p.waitForSelector({foodfight:'.ff-table',pancake:'#pcBins',hoops:'.sb-tile'}[game],{state:'attached'});
    await p.waitForTimeout(500);
    await p.evaluate(()=>document.fonts.ready);
    if(game==='foodfight'){
     // fit-audit: iPad keeps both orientations; only phones held sideways see the turn card.
     if(touch&&width>height&&Math.min(width,height)<600){
      assert(await p.locator('#orientTurn').isVisible(),label+' keeps rotation card');
     }else{
      await p.evaluate(()=>{const f=__foodfight;f.G.rule='less';f.forceFlip(15,11,'9 + 6','11');});
      await p.waitForTimeout(300);
      await checkTargets(p,game,label,{answer:'.ff-mat'});
      for(const a of assets.filter(a=>a.game===game))assert(loaded.has(a.file),label+' loads '+a.file);
      const choice=p.locator('.ff-mat.ff-pink');
      if(touch)await choice.tap();else await choice.click();
      await p.waitForTimeout(150);
     }
    }else if(game==='pancake'){
     for(const kind of ['build','hundreds','picture','count']){
      await p.evaluate(kind=>{
       const K=Arcade.Pancake,opt={kind,friend:'strawberry'};
       if(kind==='build')opt.target=31;
       if(kind==='hundreds')opt.target=219;
       if(kind==='picture')opt.n=5;
       if(kind==='count')opt.n=8;
       __pancake.showOrder(K.makeOrder(Arcade.Store.active(),opt));
      },kind);
      await p.waitForTimeout(350);
      await checkTargets(p,game,label+'-'+kind,{answer:'.pc-bin',ready:'#pcReady'});
      const card=await p.evaluate(()=>{
       const c=document.querySelector('#pcCard'),s=getComputedStyle(c);
       return {bg:s.backgroundColor,image:s.backgroundImage};
      });
      assert(card.bg==='rgba(0, 0, 0, 0)'||card.bg==='transparent',label+' removes old white panel');
      if(width>height)assert(await p.locator('.pc-menu-board').isVisible(),label+' menu board visible');
      else assert(card.image.includes('pancake_A_menu_board_wood.png'),label+' portrait menu board visible');
     }
     await p.locator('.pc-bin').first().dispatchEvent('pointerdown');
     await p.waitForTimeout(100);
    }else{
     for(const [w,h] of [['can',false],['hopped',true],['basketball',false],['playground',false]]){
      await setWord(p,w,h);
      await p.waitForTimeout(300);
      const key=label+'-'+(w==='playground'?'basketball':w);
      const data=await checkTargets(p,game,key,{slots:'.sb-box',tiles:'.sb-tile'});
      if(w==='basketball'||w==='playground')assert.equal(data.slots.length,10,label+' ten slots');
      if(d==='desktop')for(const a of [...data.slots,...data.tiles])
       assert(Math.abs(a.w-96)<1&&Math.abs(a.h-96)<1,label+' desktop letters and slots are 96x96');
      const layout=await p.evaluate(()=>{
       const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
       const hoop=document.querySelector('.sb-spelling-hoop');
       return {clue:rect('.sb-pic-wrap'),chip:rect('.sb-ending-chip'),chipText:document.querySelector('.sb-ending-chip')?.textContent,
        speaker:rect('.sb-speak'),hoop:hoop&&{src:hoop.getAttribute('src'),loaded:hoop.complete&&hoop.naturalWidth>0},
        card:getComputedStyle(document.querySelector('#sb .sb-card')).backgroundColor};
      });
      assert(layout.hoop&&layout.hoop.loaded&&layout.hoop.src.includes('art/hoops/'),label+' center hoop loaded');
      assert.equal(layout.card,'rgba(0, 0, 0, 0)',label+' large panel is transparent');
      assert(layout.speaker.y>=layout.clue.bottom-1,label+' speaker is below clue board');
      if(h){
       assert.equal(layout.chipText,'hop + ed',label+' hint chip');
       const c=layout.clue,t=layout.chip;
       assert(t.x>=c.x&&t.y>=c.y&&t.right<=c.right&&t.bottom<=c.bottom,label+' hint chip inside clue board');
      }
     }
     await setWord(p,'can');
     const i=await p.evaluate(()=>__hoops.G.letters.indexOf('c'));
     const tile=p.locator('.sb-tile[data-ti="'+i+'"]');
     if(touch)await tile.tap();else await tile.click();
     assert.equal((await p.locator('.sb-box').first().textContent()).trim(),'c',label+' letter tap fills slot');
    }
    const broken=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&i.getAttribute('src')&&!i.naturalWidth).map(i=>i.getAttribute('src')));
    assert.deepEqual(broken,[],label+' broken images');
    assert.deepEqual(errors,[],label+' page errors');
    console.log(label+': passed');
   }catch(e){
    failures.push(label+': '+e.message);console.error(label+': FAILED '+e.message);
   }finally{await ctx.close();}
  }
  await Promise.all(Array.from({length:3},async()=>{while(queue.length)await run(queue.shift());}));
  assert.deepEqual(failures,[],failures.join('\n'));
  console.log('Games refresh 2: '+assets.length+' locked layers and 15 game/viewport combinations passed');
 }finally{
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
