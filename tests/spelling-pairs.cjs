const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL || 'http://127.0.0.1:8000/';

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(base);
    await page.evaluate(()=>{
      const S=Arcade.Store, p=S.add('CoachTest','bloop');
      p.age=8;
      S.settings.sound=false;
      S.setActive(p.id);
      S.save();
    });
    // Pin just the draw. Use the normal tiles, controls, scoring and evidence path.
    await page.route('**/hoops-core.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        const target=new URLSearchParams(location.search).get('testWord');
        Arcade.Hoops.nextWord=()=>({w:target,o:Arcade.Hoops.BY[target],stage:13,hint:false});
      `});
    });
    for(const [w,answer,width,height] of [
      ['night','night',390,844],['knight','night',844,390],
      ['night','knight',1024,768],['knight','knight',768,1024],
      ['eight','ate',390,844],['no','no',844,390]
    ]){
      await page.setViewportSize({width,height});
      await page.goto(base+'games/hoops/index.html?fast=1&testWord='+w);
      await page.waitForFunction(()=>window.__hoops?.G.view==='spell' && !__hoops.G.busy);
      const finish=page.locator('[data-k=finish]');
      await finish.waitFor({timeout:4000});
      const rect=await finish.boundingBox();
      assert(rect.x>=0 && rect.y>=0 && rect.x+rect.width<=width+1 && rect.y+rect.height<=height+1);
      assert(await finish.isDisabled());
      for(const letter of answer){
        if(width===390){
          const i=await page.evaluate(l=>__hoops.G.letters.findIndex((v,i)=>v===l && !__hoops.G.used[i]),letter);
          await page.locator('[data-ti="'+i+'"]').tap();
        }else await page.keyboard.press(letter);
      }
      if(answer.length<await page.locator('[data-k=box]').count()){
        assert(await finish.isEnabled());
        if(width===390)await finish.tap();
        else await page.keyboard.press('Enter');
      }
      await page.waitForFunction(()=>__hoops.G.log.some(e=>e.ev==='check'),null,{timeout:4000});
      const result=await page.evaluate(()=>{
        const row=Arcade.PracticeEvidence.history(__hoops.P()).at(-1);
        return [row.level,row.ok,row.help,row.retry,__hoops.G.log.find(e=>e.ev==='check').got];
      });
      assert.deepEqual(result,[13,w===answer,false,false,answer]);
    }
    assert.deepEqual(errors,[]);
    console.log('Homophone touch, keyboard, exact spelling and evidence passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
