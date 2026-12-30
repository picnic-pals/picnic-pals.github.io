// Verify the delivered art on the same page before and after a rotation.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
    page.setDefaultTimeout(12000);
    await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000/');
    await page.fill('#nkName','Trial');
    await page.tap('#nkAge button[aria-label="Age 6"]');
    await page.tap('#nkGo');
    await page.tap('#modeStory');
    await page.tap('#sbkSkip');
    await page.waitForSelector('.s2-place');
    const worlds=await page.evaluate(()=>{
      const A=Arcade;
      A.Store.settings.muteAll=true;
      A.StoryMap2.close();
      return A.Story2.PLACES.map(pl=>({id:pl.id,boss:pl.boss,anchors:A.StoryArt.anchors[pl.id]}));
    });
    assert.deepEqual(worlds.map(w=>w.id),['meadow','lagoon','hills','woods','peaks','bay','caves']);
    for(const [index,{id,boss,anchors}] of worlds.entries()){
      const ref=require('../art/story/worlds/'+id+'/faceoff_'+id+'_anchors.json');
      assert.deepEqual(anchors,ref,id);
      assert.deepEqual(ref.landscape.size,[2048,1152]);
      assert.deepEqual(ref.portrait.size,[800,1440]);
      const images=await page.evaluate(async i=>{
        const A=Arcade,pl=A.Story2.PLACES[i];
        return Promise.all(['map','portrait'].map(async kind=>{
          const pic=new Image();pic.src=A.Story2.artURL(pl,kind);
          await pic.decode();
          return [pic.naturalWidth,pic.naturalHeight];
        }));
      },index);
      assert.deepEqual(images,[[1600,1000],[1024,1024]]);
      for(const hero of ['strawberry','blueberry']){
        await page.evaluate(({index,hero})=>{
          const A=Arcade,p=A.Store.active();
          p.blob=hero;
          A.StoryMap2.encounter(p,A.Story2.LEVELS[index].at(-1));
        },{index,hero});
        const overlay=page.locator('.enter-'+id);
        await overlay.locator('.s2-faceoff').waitFor();
        if(index)assert.equal(await overlay.locator('h2').innerText(),boss);
        for(const [width,height] of [[1024,768],[390,844],[844,390],[820,1180],[1440,900]]){
          await page.setViewportSize({width,height});
          const orientation=width>height?'landscape':'portrait';
          await page.waitForFunction(o=>{
            const frame=document.querySelector('.boss-entry .s2-faceoff');
            return frame?.dataset.orient===o && [...frame.querySelectorAll('img')].every(img=>img.naturalWidth);
          },orientation);
          const view=await overlay.evaluate(async el=>{
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            const scene=el.querySelector('.s2-faceoff'),bg=scene.querySelector('.s2-faceoff-bg');
            const h=scene.querySelector('.s2-faceoff-hero'),r=bg.getBoundingClientRect();
            const box=h.getBoundingClientRect(),frame=el.querySelector('.s2-reveal-frame');
            return {
              file:bg.src.split('/').pop(),size:[bg.naturalWidth,bg.naturalHeight],
              pose:h.src,fit:frame.hasAttribute('data-lagoon-fit'),
              ratio:r.width/r.height,fill:r.width/frame.getBoundingClientRect().width,
              anchor:[(box.left+box.width/2-r.left)*bg.naturalWidth/r.width,
                (box.bottom-r.top)*bg.naturalHeight/r.height,box.height*bg.naturalHeight/r.height].map(Math.round),
              focused:el.contains(document.activeElement),
              controls:[...el.querySelectorAll('button')].every(b=>{
                const x=b.getBoundingClientRect();
                return x.left>=-1 && x.top>=-1 && x.right<=innerWidth+1 && x.bottom<=innerHeight+1 && x.height>=44;
              })
            };
          });
          const a=ref[orientation],label=[id,hero,width,height].join(' ');
          assert.equal(view.file,a.file,label);
          assert.deepEqual(view.size,a.size,label);
          assert.ok(view.pose.includes('/'+hero+'/'+(hero==='strawberry'?'brave':'oops')+'_'),label);
          assert.deepEqual(view.anchor,[a.hero.anchor[0],a.hero.ground_y,a.hero.recommended_height],label);
          assert.ok(Math.abs(view.ratio-a.size[0]/a.size[1])<.012,label);
          assert.ok(view.focused && view.controls,label+' focus and controls '+JSON.stringify(view));
          if(index){
            assert.equal(view.fit,orientation==='landscape',label);
            if(view.fit)assert.ok(view.fill>.99,label);
          }
        }
        if(hero==='strawberry')await page.keyboard.press('Escape');
        else await overlay.locator('.s2-go').tap();
        await overlay.waitFor({state:'detached'});
      }
    }
    for(const [index,{id}] of worlds.entries()){
      await page.evaluate(index=>{
        const A=Arcade,p=A.Store.active(),levels=A.Story2.LEVELS[index];
        p.age=7;
        for(const i of levels.slice(0,-1))A.Story.record(p,i,{finished:true,correct:5,wrong:0,stars:2});
        A.StoryMap2.open(p,{to:levels.at(-1)});
      },index);
      for(const [width,height] of [[1024,768],[844,390]]){
        await page.setViewportSize({width,height});
        const clipped=await page.evaluate(async index=>{
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const levels=Arcade.Story2.LEVELS[index];
          const stage=document.querySelector('.s2-art-stage'),bounds=stage.getBoundingClientRect();
          const labels=[...stage.querySelectorAll('.s2-stop-label,.s2-art-hero')];
          const bad=labels.filter(el=>{
            const r=el.getBoundingClientRect();
            return r.top<bounds.top-1 || r.bottom>bounds.bottom+1;
          }).map(el=>el.innerText||el.alt);
          if(labels.length!==levels.length+1)bad.push('missing markers');
          return bad;
        },index);
        assert.deepEqual(clipped,[],id+' map at '+width);
      }
      await page.evaluate(index=>{
        const A=Arcade,p=A.Store.active(),levels=A.Story2.LEVELS[index];
        A.StoryMap2.close();
        A.Story.record(p,levels.at(-1),{finished:true,correct:5,wrong:0,stars:2});
      },index);
    }
    // Reuse the completed trail to exercise each rescue and the final reunion.
    for(const [i,world] of worlds.entries()){
      const next=worlds[i+1];
      await page.setViewportSize(i%2?{width:844,height:390}:{width:390,height:844});
      await page.evaluate(i=>{
        const A=Arcade,p=A.Store.active(),boss=A.Story2.LEVELS[i].at(-1);
        for(const id of A.Story2.met(p))A.Story2.meta(p).asked[id]=1;
        window.endScene=A.StoryMap2.victory(p,boss,{first:true,fresh:false});
      },i);
      await page.tap('.s2-win [data-action="next"]');
      const panel=page.locator('.s2-reunion');
      await panel.waitFor();
      const result=await panel.evaluate(async (el,id)=>{
        await Promise.all([...el.querySelectorAll('img')].map(img=>img.decode()));
        const r=el.querySelector('.s2-story-actions').getBoundingClientRect();
        return [!!Arcade.Voice.ttsFor('trail_'+id),r.bottom<=innerHeight+1,
          el.contains(document.activeElement)];
      },world.id);
      assert.deepEqual(result,[true,true,true],world.id+' invitation');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(()=>window.endScene),next?'next':'map');
      if(next){
        await page.evaluate(i=>{
          const A=Arcade,boss=A.Story2.LEVELS[i].at(-1);
          A.StoryMap2.open(A.Store.active(),{from:boss,to:boss});
        },i);
        await page.waitForSelector('#s2map[data-place="'+next.id+'"] .s2-art-lv.cur');
        await page.evaluate(()=>Arcade.StoryMap2.close());
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Seven maps, portraits, anchors and 70 boss layouts passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
